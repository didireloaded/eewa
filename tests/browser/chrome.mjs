/** A small driver for Google Chrome: one hidden browser, one phone-sized page for each call to open(). */
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const APP = process.env.CHROME ?? (process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : 'google-chrome');
const FLAGS = [
  '--headless=new', '--remote-debugging-port=0', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio',
  '--hide-scrollbars', '--force-color-profile=srgb', '--autoplay-policy=no-user-gesture-required',
  // Without these Chrome stops drawing pages that lie behind another one, and they never answer a tap.
  '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling',
];
/** Without this a page on a Mac that says it can be touched looks like an iPad. */
const PHONES = {
  android: { platform: 'Linux armv8l', userAgent: 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36' },
  iphone: { platform: 'iPhone', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' },
};
const CONTROLS = 'button,a,input,textarea,[role=button],[role=link],[role=switch],[role=radio]';

export const nap = (ms) => new Promise((done) => setTimeout(done, ms));

export async function launch() {
  const profile = mkdtempSync(path.join(tmpdir(), 'eewa-chrome-'));
  const child = spawn(APP, [`--user-data-dir=${profile}`, ...FLAGS, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const address = await new Promise((done, fail) => {
    let text = '';
    const late = setTimeout(() => fail(new Error(`Chrome did not start: ${text.slice(-400)}`)), 20_000);
    child.stderr.on('data', (part) => {
      text += part;
      const found = text.match(/ws:\/\/\S+/);
      if (!found) return;
      clearTimeout(late);
      done(found[0]);
    });
  });

  const socket = new WebSocket(address);
  await new Promise((done, fail) => Object.assign(socket, { onopen: done, onerror: fail }));
  const waiting = new Map();
  const listeners = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return listeners.get(message.sessionId)?.(message.method, message.params);
    const call = waiting.get(message.id);
    waiting.delete(message.id);
    clearTimeout(call?.late);
    if (message.error) call?.fail(new Error(`${call.method}: ${message.error.message}`));
    else call?.done(message.result);
  };
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      const mine = ++id;
      const late = setTimeout(() => {
        waiting.delete(mine);
        fail(new Error(`${method}: no answer in 30 seconds`));
      }, 30_000);
      waiting.set(mine, { done, fail, method, late });
      socket.send(JSON.stringify({ id: mine, method, params, sessionId }));
    });

  async function close() {
    await send('Browser.close').catch(() => undefined);
    socket.close();
    child.kill();
    // A helper of Chrome can outlive it and hold this pipe, and then the script would never end.
    child.stderr.destroy();
    await nap(200);
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  }

  /** `storage` is what the phone has saved already, `early` is a script that runs before the app does. */
  async function open({ width = 390, height = 844, touch = true, phone = 'android', reduced = false, storage = {}, early = '' } = {}) {
    const { browserContextId } = await send('Target.createBrowserContext');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const page = { call, errors: [], logs: [], requests: [] };
    listeners.set(sessionId, (method, p) => {
      if (method === 'Runtime.exceptionThrown') page.errors.push(p.exceptionDetails.exception?.description ?? p.exceptionDetails.text);
      if (method === 'Runtime.consoleAPICalled') page.logs.push(`${p.type}: ${p.args.map((a) => a.value ?? a.description).join(' ')}`);
      if (method === 'Log.entryAdded') page.logs.push(`${p.entry.level}: ${p.entry.text}`);
      if (method === 'Network.requestWillBeSent') page.requests.push(p.request.url);
    });
    await Promise.all(['Page', 'Runtime', 'Log', 'Network'].map((part) => call(`${part}.enable`)));
    await call('Emulation.setFocusEmulationEnabled', { enabled: true });

    page.size = async (w, h) => {
      await call('Emulation.setDeviceMetricsOverride', {
        width: w, height: h, deviceScaleFactor: 1, mobile: touch,
        screenOrientation: w > h ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 },
      });
      await call('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: touch ? 5 : 1 });
    };
    await page.size(width, height);
    if (touch) await call('Emulation.setUserAgentOverride', PHONES[phone]);
    if (reduced) await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    const seed = `if(!sessionStorage.seeded){sessionStorage.seeded=1;for(const [k,v] of Object.entries(${JSON.stringify(storage)}))localStorage.setItem(k,JSON.stringify(v));}`;
    await call('Page.addScriptToEvaluateOnNewDocument', { source: `${seed}\n${early}` });

    /** Runs a function in the page. It is sent as text, so it only sees the arguments. An element comes back as true. */
    page.run = async (fn, ...args) => {
      const expression = `(async()=>{const v=await(${fn})(...${JSON.stringify(args)});return v instanceof Node?true:v})()`;
      const r = await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    };
    page.until = async (fn, ...args) => {
      for (const start = Date.now(); ; ) {
        const value = await page.run(fn, ...args).catch(() => undefined);
        if (value) return value;
        if (Date.now() - start > 9000) throw new Error(`Waited too long for ${String(fn).slice(0, 120)} ${JSON.stringify(args)}`);
        await nap(50);
      }
    };
    page.go = async (url) => {
      await call('Page.navigate', { url });
      await page.until(() => document.querySelector('#root')?.childElementCount > 0);
      await nap(500);
    };
    page.shot = async (file) => writeFileSync(file, Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));

    page.tap = async (x, y) => {
      if (touch) {
        await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await nap(30);
        await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        for (const type of ['mousePressed', 'mouseReleased']) await call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
      }
      await nap(60);
    };
    /** Where a control is, by the start of its label. Only what can be seen and touched counts. */
    page.find = (label) =>
      page.run(
        (want, controls) => {
          const name = (e) => (e.getAttribute('aria-label') || e.innerText || e.placeholder || '').replace(/\s+/g, ' ').trim();
          const seen = [...document.querySelectorAll(controls)].filter((e) => name(e).startsWith(want) && !e.matches('[aria-disabled=true],:disabled') && e.checkVisibility({ visibilityProperty: true }));
          for (const e of seen.reverse()) {
            e.scrollIntoView({ block: 'center' });
            const r = e.getBoundingClientRect();
            const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
            const top = document.elementFromPoint(x, y);
            if (r.width && top && (e.contains(top) || top.contains(e))) return { x, y, name: name(e), checked: e.getAttribute('aria-checked') ?? e.getAttribute('aria-pressed') };
          }
          return null;
        },
        label,
        CONTROLS,
      );
    /** Waits for a control, and for it to stand still. */
    page.seek = async (label) => {
      for (const start = Date.now(); ; ) {
        const spot = await page.find(label);
        if (spot) {
          await nap(60);
          return (await page.find(label)) ?? spot;
        }
        if (Date.now() - start > 6000) throw new Error(`No control called "${label}"`);
        await nap(80);
      }
    };
    page.press = async (label) => {
      const spot = await page.seek(label);
      await page.tap(spot.x, spot.y);
      return spot;
    };
    page.key = async (key, code = key, windowsVirtualKeyCode = 0) => {
      for (const type of ['keyDown', 'keyUp']) await call('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode, ...(type === 'keyDown' && key.length === 1 && { text: key }), ...(type === 'keyDown' && key === 'Enter' && { text: '\r' }) });
      await nap(60);
    };
    page.type = (text) => call('Input.insertText', { text });
    page.at = () => page.run(() => location.pathname);
    page.text = () => page.run(() => document.querySelector('#root').innerText.replace(/\s+/g, ' '));
    page.saved = (name) => page.run((key) => JSON.parse(localStorage.getItem(key) ?? 'null'), `eewa/1/${name}`);
    page.close = () => send('Target.disposeBrowserContext', { browserContextId });
    return page;
  }

  return { open, close };
}

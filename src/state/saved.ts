import AsyncStorage from '@react-native-async-storage/async-storage';

import { createStore, type Store } from './store.ts';

const PREFIX = 'eewa/1/';
const loaders: (() => Promise<void>)[] = [];

/** True while something on this phone could not be saved or read. */
export const saveTrouble = createStore(false);

const failing = new Set<string>();

/** Each list answers for itself: one that does get saved says nothing about the others. */
function report(name: string, fine: boolean) {
  if (fine) failing.delete(name);
  else failing.add(name);
  saveTrouble.set(failing.size > 0);
}

/**
 * A store that is written to the phone on every change. `read` turns whatever was
 * saved, by this version or an older one, into something the app can trust.
 */
export function saved<T>(name: string, initial: T, read: (raw: unknown) => T): Store<T> {
  const store = createStore(initial);
  const key = PREFIX + name;
  let ready = false;
  /** Whether what was saved is in the app or set aside. Until then nothing may be written over it. */
  let safe = false;
  let queue = Promise.resolve();

  store.subscribe(() => {
    if (!ready) return;
    const text = JSON.stringify(store.get());
    queue = queue
      .then(async () => {
        if (!safe && (await open())) throw new Error('Readable after all, so it stays for the next start');
        await AsyncStorage.setItem(key, text);
      })
      .then(() => report(name, true))
      .catch(() => report(name, false));
  });

  /** What was saved, if there is any that makes sense. What does not is set aside. Throws when the phone refuses. */
  async function open(): Promise<{ found: T } | null> {
    const text = await AsyncStorage.getItem(key);
    if (text !== null) {
      try {
        return { found: read(JSON.parse(text)) };
      } catch {
        await AsyncStorage.setItem(`${key}.bad`, text);
        report(name, false);
      }
    }
    safe = true;
    return null;
  }

  loaders.push(async () => {
    ready = false;
    safe = false;
    try {
      const saved = await open().catch(open);
      if (saved) store.set(saved.found);
      safe = true;
      if (saved) report(name, true);
    } catch {
      report(name, false);
    }
    ready = true;
  });

  return store;
}

export async function loadSaved(): Promise<void> {
  await Promise.all(loaders.map((load) => load()));
}

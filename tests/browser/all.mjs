/** Runs the browser checks side by side and tells how each one ended. node tests/browser/all.mjs <folder with the browser version> */
import { spawn } from 'node:child_process';
import path from 'node:path';

import { CATEGORIES } from '../../src/data/categories.ts';
import { NIGHT_STOPS } from '../../src/data/night-stops.ts';
import { STOPS } from '../../src/data/stops.ts';

const [folder = 'dist'] = process.argv.slice(2);
const NIGHT = NIGHT_STOPS.map((s) => ({ ...s, id: `night/${s.id}` }));
/** The cards take longest, so each size is played in two halves of about the same length. */
const halves = [[], []];
[...STOPS, ...CATEGORIES, ...NIGHT].sort((a, b) => b.words.length - a.words.length).forEach((list, i) => halves[[0, 1, 1, 0][i % 4]].push(list.id));
const PARTS = [['screens.mjs', folder], ...['844x390', '568x320'].flatMap((size) => halves.map((ids) => ['cards.mjs', folder, size, ...ids]))];

const run = ([script, ...rest]) =>
  new Promise((done) => {
    let text = '';
    const child = spawn(process.execPath, ['--no-warnings', path.join(import.meta.dirname, script), ...rest]);
    child.stdout.on('data', (part) => (text += part));
    child.stderr.on('data', (part) => (text += part));
    child.on('close', (code) => {
      const lines = text.trim().split('\n');
      // Everything when it broke off, otherwise only what went wrong and the count.
      const failed = lines.filter((l) => /^\s*FAIL/.test(l));
      console.log((code !== 0 && failed.length === 0 ? lines.slice(-30) : [...failed, lines.at(-1)]).join('\n'));
      done(code === 0);
    });
  });

const fine = await Promise.all(PARTS.map(run));
process.exitCode = fine.every(Boolean) ? 0 : 1;

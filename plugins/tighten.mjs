/** Takes the permission out of the finished browser version that only live reload needs. node plugins/tighten.mjs <folder> */
import { readFileSync, writeFileSync } from 'node:fs';

const file = `${process.argv[2]}/index.html`;
const page = readFileSync(file, 'utf8');
const strict = page.replace("script-src 'self' 'unsafe-eval'", "script-src 'self'");
if (strict === page) throw new Error(`${file} has no 'unsafe-eval' to take out`);
writeFileSync(file, strict);

import { ADVANCE, CAP_HEIGHT } from '../theme/anton-metrics.ts';

export type Fitted = { lines: string[]; size: number };

const FALLBACK = 0.52;
/** Baseline to baseline, in em. Capitals only, so lines can sit close. */
export const LINE_STEP = 1.02;

export function widthOf(line: string): number {
  let w = 0;
  for (const ch of line) w += ADVANCE[ch] ?? FALLBACK;
  return w;
}

/** The largest size, up to `max`, at which lines that are already broken stay inside a width. */
export function sizeFor(lines: readonly string[], width: number, max: number): number {
  return Math.min(max, Math.floor(width / Math.max(...lines.map((line) => widthOf(line.toUpperCase())))));
}

function* splits(parts: readonly string[], lines: number): Generator<string[]> {
  if (lines === 1) {
    yield [parts.join(' ')];
    return;
  }
  for (let i = 1; i <= parts.length - lines + 1; i++) {
    const head = parts.slice(0, i).join(' ');
    for (const rest of splits(parts.slice(i), lines - 1)) yield [head, ...rest];
  }
}

/** Drawn letters can come out a hair wider than the typeface says. Without this a word that just fits breaks in two. */
const SLACK = 0.985;

/** Finds the line breaks that let a word be shown as large as the space allows. */
export function fitWord(text: string, width: number, height: number, max = 400, maxLines = 3): Fitted {
  const parts = text.toUpperCase().split(/\s+/).filter(Boolean);
  let best: Fitted = { lines: [parts.join(' ')], size: 0 };
  for (let n = 1; n <= Math.min(maxLines, parts.length); n++) {
    for (const lines of splits(parts, n)) {
      const widest = Math.max(...lines.map(widthOf));
      const tall = CAP_HEIGHT + (n - 1) * LINE_STEP;
      const size = Math.min(max, (width * SLACK) / widest, height / tall);
      if (size > best.size + 0.5) best = { lines, size };
    }
  }
  return { lines: best.lines, size: Math.floor(best.size) };
}

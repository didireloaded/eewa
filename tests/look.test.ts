import assert from 'node:assert/strict';
import { test } from 'node:test';

import { day, HUES, night, type Palette } from '../src/theme/tokens.ts';

const light = (hex: string) => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low = 0, high = 0] = [light(a), light(b)].sort((x, y) => x - y);
  return (high + 0.05) / (low + 0.05);
};

test('text can be read by day and by night', () => {
  const looks: Record<string, Palette> = { day, night };
  for (const [name, c] of Object.entries(looks)) {
    const pairs: [string, string, string][] = [
      ['ink on paper', c.ink, c.paper], ['soft ink on paper', c.inkSoft, c.paper], ['ink on mist', c.ink, c.mist], ['a pass', c.onPass, c.pass], ['alarm button', c.onPass, c.alarm],
      ['the tab you are on', c.ink, c.here], ['right', c.ink, c.go], ['time up', c.ink, c.halt],
      ...HUES.flatMap((h): [string, string, string][] => [[`ink on ${h}`, c.ink, c[h]], [`ink on the end of ${h}`, c.ink, c.tint[h]]]),
    ];
    for (const [what, a, b] of pairs) assert.ok(contrast(a, b) >= 4.5, `${name}, ${what}: ${contrast(a, b).toFixed(2)}`);
    assert.ok(contrast(c.mute, c.paper) >= 3, `${name}, off switch`);
  }
});

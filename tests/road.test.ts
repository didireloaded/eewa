import assert from 'node:assert/strict';
import test from 'node:test';

import { layRoad, linger, parkingSpots, placeAt, scrollFor, trackOf } from '../src/screens/road/geometry.ts';

const COUNT = 17;
const windows = [
  { name: 'small phone', width: 320, height: 568, start: 440 },
  { name: 'phone', width: 390, height: 844, start: 520 },
  { name: 'phone on its side', width: 844, height: 390, start: 330 },
  { name: 'tablet', width: 820, height: 1180, start: 560 },
  { name: 'tall browser', width: 1400, height: 1500, start: 560 },
].map((w) => {
  const width = Math.min(520, w.width);
  const map = layRoad({ width, margin: (w.width - width) / 2, count: COUNT, start: w.start });
  const { y } = parkingSpots(trackOf(map.curves), COUNT);
  return { ...w, y, page: map.height + 220 + 100 };
});

test('scrolling from top to bottom passes every stop once, in order', () => {
  for (const w of windows) {
    const passed: number[] = [];
    for (let s = 0; s <= w.page - w.height; s += 2) {
      const now = Math.round(placeAt(s, w.height, w.page, w.y));
      if (passed.at(-1) !== now) passed.push(now);
    }
    assert.deepEqual(passed, Array.from({ length: COUNT + 2 }, (_, i) => i), w.name);
  }
});

test('the combi is on screen wherever the page stops', () => {
  for (const w of windows) {
    for (let s = 0; s <= w.page - w.height; s += 5) {
      const at = Math.round(placeAt(s, w.height, w.page, w.y));
      // Below the road there is only the closing line and the button.
      if (at === COUNT + 1) continue;
      const seen = w.y[at]! - s;
      assert.ok(seen > 0 && seen < w.height, `${w.name}: ${seen} at ${s}`);
    }
  }
});

test('a stop can be scrolled to', () => {
  for (const w of windows) for (let i = 1; i <= COUNT; i++) assert.equal(Math.round(placeAt(scrollFor(i, w.height, w.page, w.y), w.height, w.page, w.y)), i, w.name);
});

test('it lingers at a stop and never drives backwards', () => {
  assert.equal(linger(3), 3);
  assert.ok(linger(3.2) < 3.03 && linger(3.8) > 3.97);
  for (let p = 0; p < 5; p += 0.01) assert.ok(linger(p + 0.01) >= linger(p));
});

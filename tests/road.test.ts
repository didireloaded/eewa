import assert from 'node:assert/strict';
import test from 'node:test';

import { along, laneOf, parkFor, parksOf, toDistance, toPlace } from '../src/screens/road/drive.ts';
import { layRoad, lengthOf, parkingUnits, placeAt, scrollFor } from '../src/screens/road/geometry.ts';
import { STOPS } from '../src/data/stops.ts';

const COUNT = STOPS.length;
const windows = [
  { name: 'small phone', width: 320, height: 568, start: 440 },
  { name: 'phone', width: 390, height: 844, start: 520 },
  { name: 'phone on its side', width: 844, height: 390, start: 330 },
  { name: 'tablet', width: 820, height: 1180, start: 560 },
  { name: 'tall browser', width: 1400, height: 1500, start: 560 },
].map((w) => {
  const width = Math.min(520, w.width);
  const map = layRoad({ width, margin: (w.width - width) / 2, count: COUNT, start: w.start });
  const lane = laneOf(map.curves);
  const parks = parksOf(lane, parkingUnits(COUNT));
  return { ...w, map, lane, parks, middle: width / 2, page: map.height + 220 + 100 };
});

test('the lane follows the road from one end to the other in even steps', () => {
  for (const { name, map, lane } of windows) {
    const whole = map.curves.reduce((sum, curve) => sum + lengthOf(curve, 64), 0);
    assert.ok(Math.abs(whole - lane.length) < 7, `${name}: ${whole} and ${lane.length}`);
    for (let i = 1; i < lane.x.length; i++) {
      const step = Math.hypot(lane.x[i]! - lane.x[i - 1]!, lane.y[i]! - lane.y[i - 1]!);
      assert.ok(Math.abs(step - 6) < 0.05, `${name}: step ${i} is ${step}`);
      assert.ok(Math.abs(lane.way[i]! - lane.way[i - 1]!) < 0.2, `${name}: the road has a kink at ${i}`);
    }
    for (const stop of map.stops) assert.ok(lane.x.some((x, i) => Math.hypot(x - stop.x, lane.y[i]! - stop.y) < 4), `${name}: the road misses a stop`);
  }
});

test('scrolling from top to bottom passes every stop once, in order', () => {
  for (const w of windows) {
    const passed: number[] = [];
    for (let s = 0; s <= w.page - w.height; s += 2) {
      const now = Math.round(placeAt(s, w.height, w.page, w.parks.y));
      if (passed.at(-1) !== now) passed.push(now);
    }
    assert.deepEqual(passed, Array.from({ length: COUNT + 2 }, (_, i) => i), w.name);
  }
});

test('the combi is on screen wherever the page stops', () => {
  for (const w of windows) {
    for (let s = 0; s <= w.page - w.height; s += 5) {
      for (const back of [false, true]) {
        const at = parkFor(placeAt(s, w.height, w.page, w.parks.y), back, w.parks.y, s + 20, s + w.height - 120);
        assert.ok(at >= 0 && at <= COUNT + 1);
        // Below the road there is only the closing line and the button.
        if (at === COUNT + 1) continue;
        const seen = w.parks.y[at]! - s;
        assert.ok(seen > 0 && seen < w.height, `${w.name}: ${seen} at ${s}`);
      }
    }
  }
});

test('a stop can be scrolled to', () => {
  for (const w of windows) for (let i = 1; i <= COUNT; i++) assert.equal(Math.round(placeAt(scrollFor(i, w.height, w.page, w.parks.y), w.height, w.page, w.parks.y)), i, w.name);
});

test('places and distances turn into each other', () => {
  for (const { parks, lane } of windows) {
    for (let p = 0; p <= COUNT + 1; p += 0.13) assert.ok(Math.abs(toPlace(toDistance(p, parks.at), parks.at) - p) < 1e-6);
    parks.at.forEach((at, i) => {
      if (i > 0) assert.ok(at > parks.at[i - 1]!);
      assert.ok(Math.abs(along(lane.y, at) - parks.y[i]!) < 1e-9);
    });
  }
});

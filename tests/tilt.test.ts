import assert from 'node:assert/strict';
import test from 'node:test';

import { isOnForehead, LEVEL, pitch, SENSITIVITY, settle, stepTilt, type Gravity, type TiltHit, type TiltState } from '../src/game/tilt.ts';

const at = (degrees: number, wobble = 0): Gravity => {
  const a = ((degrees + wobble) * Math.PI) / 180;
  return { x: Math.cos(a), y: 0.05, z: Math.sin(a) };
};

function run(path: readonly number[], start: TiltState = LEVEL, settings: { trigger: number; release: number } = SENSITIVITY.normal) {
  let state = start;
  const hits: TiltHit[] = [];
  for (const d of path) {
    const step = stepTilt(state, at(d), settings);
    state = step.state;
    if (step.hit) hits.push(step.hit);
  }
  return hits;
}

const hold = (deg: number, n: number) => Array<number>(n).fill(deg);
const move = (from: number, to: number, n: number) => Array.from({ length: n }, (_, i) => from + ((to - from) * (i + 1)) / n);

test('screen to the floor is down, screen to the ceiling is up', () => {
  assert.ok(pitch({ x: 0, y: 0, z: 1 }) > 89);
  assert.ok(pitch({ x: 0, y: 0, z: -1 }) < -89);
});

test('one nod counts once, however long the head stays down', () => {
  assert.deepEqual(run([...hold(0, 10), ...move(0, 70, 6), ...hold(70, 60)]), ['down']);
});

test('nod, level, look up gives right then pass', () => {
  assert.deepEqual(run([...hold(0, 8), ...move(0, 65, 5), ...move(65, 0, 5), ...hold(0, 6), ...move(0, -65, 5), ...hold(-65, 5)]), ['down', 'up']);
});

test('nothing counts until the phone has been level', () => {
  assert.deepEqual(run([...hold(70, 20)]), []);
  assert.deepEqual(run([...hold(70, 20), ...move(70, 0, 5), ...hold(0, 6), ...move(0, 70, 5), ...hold(70, 4)]), ['down']);
});

test('laughing and shaking does not trigger', () => {
  const jitter = Array.from({ length: 200 }, (_, i) => (i % 2 ? 18 : -18));
  assert.deepEqual(run([...hold(0, 5), ...jitter]), []);
});

test('a single wild reading is smoothed away', () => {
  assert.deepEqual(run([...hold(0, 10), 75, ...hold(0, 10)]), []);
});

test('a sloped forehead still gets both directions', () => {
  const start = settle(hold(-14, 12));
  assert.equal(start.neutral, -14);
  assert.deepEqual(run([...hold(-14, 8), ...move(-14, 30, 5), ...hold(30, 6)], start), ['down']);
  assert.deepEqual(run([...hold(-14, 8), ...move(-14, -58, 5), ...hold(-58, 6)], start), ['up']);
});

test('a phone started far off level is not taken as the resting angle', () => {
  assert.equal(settle(hold(60, 5)).neutral, 18);
  assert.equal(settle([]).neutral, 0);
});

test('light sensitivity needs less of a nod than firm', () => {
  const small = [...hold(0, 8), ...move(0, 34, 5), ...hold(34, 12)];
  assert.deepEqual(run(small, LEVEL, SENSITIVITY.light), ['down']);
  assert.deepEqual(run(small, LEVEL, SENSITIVITY.normal), []);
  assert.deepEqual(run(small, LEVEL, SENSITIVITY.firm), []);
});

test('only a sideways upright phone is on a forehead', () => {
  assert.equal(isOnForehead({ x: -1, y: 0.02, z: 0.1 }), true);
  assert.equal(isOnForehead({ x: 1, y: 0.02, z: -0.2 }), true);
  assert.equal(isOnForehead({ x: 0, y: -1, z: 0 }), false, 'portrait');
  assert.equal(isOnForehead({ x: 0, y: 0, z: -1 }), false, 'flat on a table');
  assert.equal(isOnForehead({ x: 0.7, y: 0, z: -0.7 }), false, 'being read in the hand');
  assert.equal(isOnForehead({ x: 0, y: 0, z: 0 }), false, 'no reading');
});

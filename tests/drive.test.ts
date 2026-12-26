import assert from 'node:assert/strict';
import test from 'node:test';

import { along, drive, headingOf, laneOf, parked, parkFor, parksOf, pictureFor, settled, toDistance, type Ride } from '../src/screens/road/drive.ts';
import { layRoad, parkingUnits, placeAt } from '../src/screens/road/geometry.ts';
import { SPIN } from '../src/theme/spin-numbers.ts';

const COUNT = 20;
const view = 844;
const map = layRoad({ width: 390, margin: 0, count: COUNT, start: 520 });
const lane = laneOf(map.curves);
const parks = parksOf(lane, parkingUnits(COUNT));
const page = map.height + 320;

type Frame = Ride & { seconds: number; target: number; offset: number };

/** Plays a finger on the page: scroll(seconds) says where the page is. Works the way use-ride.ts does. */
function play(scroll: (seconds: number) => number, seconds: number, rate = 60, from?: Ride): Frame[] {
  let ride = from ?? parked(toDistance(placeAt(scroll(0), view, page, parks.y), parks.at));
  let last = scroll(0);
  let quiet = 1;
  const frames: Frame[] = [];
  for (let n = 1; n <= seconds * rate; n++) {
    const offset = scroll(n / rate);
    quiet = offset === last ? quiet + 1 / rate : 0;
    last = offset;
    const rest = Math.max(0, quiet - 0.12);
    const wanted = placeAt(offset, view, page, parks.y);
    const target = rest > 0 ? parks.at[parkFor(wanted, ride.back, parks.y, offset + 20, offset + view - 130)]! : toDistance(wanted, parks.at);
    const low = toDistance(placeAt(offset - view * 0.27, view, page, parks.y), parks.at);
    const high = toDistance(placeAt(offset + view * 0.27, view, page, parks.y), parks.at);
    ride = drive(ride, lane, { target, low, high, rest, middle: 195 }, 1 / rate);
    frames.push({ ...ride, seconds: n / rate, target, offset });
  }
  return frames;
}

const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** Scrolls from one place to another in this many seconds, then holds still. */
const swipe = (from: number, to: number, seconds: number, wait = 0) => (t: number) => from + (to - from) * ease((t - wait) / seconds);

test('it pulls away and brakes without a jolt while the page scrolls', () => {
  const frames = play(swipe(600, 2400, 2), 4);
  let was = 0;
  for (const { at, speed, seconds } of frames) {
    // Once the page rests it may back into its parking place.
    assert.ok(seconds > 2 || at >= was, `it rolls backwards at ${seconds}`);
    was = at;
    assert.ok(Math.abs(speed) < 2600, `${speed} at ${seconds}`);
  }
  for (let i = 1; i < frames.length; i++) {
    const jolt = Math.abs(frames[i]!.speed - frames[i - 1]!.speed);
    assert.ok(jolt < 190, `the speed jumps by ${jolt} at ${frames[i]!.seconds}`);
  }
});

test('it never leaves the screen, however hard the page is flicked', () => {
  for (const seconds of [0.15, 0.4, 1]) {
    for (const { at, offset, seconds: when } of [...play(swipe(300, 4300, seconds), 3), ...play(swipe(4300, 300, seconds), 3)]) {
      const y = along(lane.y, at) - offset;
      assert.ok(y > 60 && y < view - 60, `${y} at ${when} in a flick of ${seconds}`);
    }
  }
});

test('once the page rests it parks, and then needs no more frames', () => {
  for (const to of [900, 977, 1033, 1100, 1555]) {
    const frames = play(swipe(500, to, 0.6), 4);
    const end = frames.at(-1)!;
    assert.ok(parks.at.some((at) => Math.abs(at - end.at) < 0.1), `stopped at ${end.at}`);
    assert.ok(settled(end, end.target));
    const over = Math.max(...frames.slice(-150).map((f) => f.at - Math.max(end.target, frames[45]!.at)));
    assert.ok(over < 60, `it overshoots by ${over}`);
  }
});

test('a small scroll back makes it reverse, a long one makes it turn round once', () => {
  const small = play((t) => (t < 1 ? swipe(500, 1200, 0.9)(t) : swipe(1200, 1180, 0.3, 1.1)(t)), 3);
  assert.ok(small.every((f) => f.turned < 0.01), 'it turned round for nothing');
  const long = play((t) => (t < 1 ? swipe(500, 2000, 0.9)(t) : swipe(2000, 900, 0.9, 1.1)(t)), 4);
  assert.equal(long.filter((f, i) => i > 0 && f.back !== long[i - 1]!.back).length, 1);
  assert.ok(long.at(-1)!.turned > 0.999);
  const nose = headingOf(long.at(-1)!, lane);
  assert.ok(Math.sin(nose) < 0, 'it should look up the page');
});

test('while it turns round its nose passes the middle of the page', () => {
  for (const start of [700, 916, 1130, 1350]) {
    const frames = play(swipe(start + 900, start, 0.8), 3, 60, { ...parked(toDistance(placeAt(start + 900, view, page, parks.y), parks.at)) });
    const begins = frames.findIndex((f) => f.back);
    const half = frames.find((f) => f.turned > 0.45 && f.turned < 0.6);
    assert.ok(begins > 0 && half);
    const left = along(lane.x, frames[begins]!.at) < 195;
    // Half way round it is square to the road.
    const toRight = Math.cos(along(lane.way, half.at) + (half.swing * Math.PI) / 2) > 0;
    assert.equal(toRight, left);
  }
});

test('60 and 120 frames a second drive the same way', () => {
  const slow = play(swipe(600, 2600, 1.2), 3, 60);
  const fast = play(swipe(600, 2600, 1.2), 3, 120);
  slow.forEach((frame, i) => {
    const other = fast[i * 2 + 1]!;
    assert.ok(Math.abs(frame.at - other.at) < 14, `${frame.at} and ${other.at} at ${frame.seconds}`);
  });
  assert.ok(Math.abs(slow.at(-1)!.at - fast.at(-1)!.at) < 0.1);
});

test('the body leans, but never far, and comes to rest level', () => {
  const frames = play(swipe(600, 3400, 1.4), 4);
  const most = Math.max(...frames.map((f) => Math.abs(f.lean)));
  assert.ok(most > 0.8 && most <= 5, `${most}`);
  assert.ok(Math.abs(frames.at(-1)!.lean) < 0.05);
});

test('every direction has a picture that looks that way', () => {
  const right = pictureFor(0, SPIN);
  const down = pictureFor(Math.PI / 2, SPIN);
  const left = pictureFor(Math.PI, SPIN);
  const up = pictureFor(-Math.PI / 2, SPIN);
  assert.deepEqual([right, down, left, up].map((p) => SPIN.turns[p.nth]), [180, 270, 0, 90]);
  for (let degrees = -720; degrees < 720; degrees += 3) {
    const { nth, rest } = pictureFor((degrees * Math.PI) / 180, SPIN);
    assert.ok(SPIN.turns[nth] !== undefined);
    assert.ok(Math.abs(rest) < 9, `${rest} left over at ${degrees}`);
  }
  // Along the open road the pictures are close enough together to look like one movement.
  for (let i = 0; i < lane.way.length; i++) {
    if (lane.unit[i]! < 1 || lane.unit[i]! > COUNT) continue;
    assert.ok(Math.abs(pictureFor(lane.way[i]!, SPIN).rest) < 3.6);
  }
});

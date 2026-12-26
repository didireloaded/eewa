import { pointOn, type Curve } from './geometry.ts';

/** The road as points an even STEP apart, so finding a spot on it takes no searching. */
export type Lane = {
  x: number[];
  y: number[];
  /** Which way the road runs there, in radians. A quarter turn is straight down the page. */
  way: number[];
  /** Which curve that point is on, with a fraction: 2.5 is half way along the third. */
  unit: number[];
  length: number;
};

export type Ride = {
  /** How far along the road the combi is, and how fast it goes along it. */
  at: number;
  speed: number;
  /** 0 faces down the road, 1 faces back up it. In between it is turning round. */
  turned: number;
  turning: number;
  /** Which way it swings round, so that its nose passes the middle of the page. */
  swing: 1 | -1;
  /** Whether it is on its way back up. */
  back: boolean;
  /** How far it has gone against the way it faces. */
  reversed: number;
  /** Lean of the body on its springs, in degrees. */
  lean: number;
  leaning: number;
};

export type Goal = {
  /** Where the page wants it. */
  target: number;
  /** The furthest it may be from there and still be on screen. */
  low: number;
  high: number;
  /** Seconds since it was told to park. 0 while the page moves. */
  rest: number;
  /** Middle of the page. */
  middle: number;
};

const STEP = 6;
/** How tightly the combi follows a page that moves. */
const CHASE = 15;
/** How firmly it pulls into its parking place, and how fast that pull builds up. */
const PARK = 6.5;
const PULL = 15;
/** It backs up this far before it bothers to turn round. */
const REVERSE = 34;
const TURN = 11;
/** The springs under the body: stiffness, how soon they calm down, and how much weight is on them. */
const SPRING = 16;
const CALM = 0.45;
const WEIGHT = 0.00055;
const MOST_LEAN = 5;

const clamp = (n: number, low: number, high: number) => {
  'worklet';
  return Math.min(Math.max(n, low), high);
};

export function laneOf(curves: readonly Curve[], fine = 64): Lane {
  const x: number[] = [];
  const y: number[] = [];
  const unit: number[] = [];
  let from = curves[0]?.[0] ?? { x: 0, y: 0 };
  // Walk the curves in small steps and drop a point every time STEP has been covered.
  let since = STEP;
  curves.forEach((curve, i) => {
    for (let s = 1; s <= fine; s++) {
      const to = pointOn(curve, s / fine);
      const gap = Math.hypot(to.x - from.x, to.y - from.y);
      for (let done = STEP - since; done <= gap; done += STEP) {
        const share = gap > 0 ? done / gap : 0;
        x.push(from.x + (to.x - from.x) * share);
        y.push(from.y + (to.y - from.y) * share);
        unit.push(i + (s - 1 + share) / fine);
        since = -done;
      }
      since += gap;
      from = to;
    }
  });
  const way = x.map((_, i) => {
    const a = Math.max(0, i - 1);
    const b = Math.min(x.length - 1, i + 1);
    return Math.atan2(y[b]! - y[a]!, x[b]! - x[a]!);
  });
  // The same direction can be written as plus or minus half a turn. Keep each one near the last.
  for (let i = 1; i < way.length; i++) way[i] = way[i]! + Math.PI * 2 * Math.round((way[i - 1]! - way[i]!) / (Math.PI * 2));
  return { x, y, way, unit, length: (x.length - 1) * STEP };
}

/** The value of one of the lane's lists at a distance along the road. */
export function along(list: readonly number[], at: number): number {
  'worklet';
  const n = clamp(at / STEP, 0, list.length - 1);
  const i = Math.min(Math.floor(n), list.length - 2);
  return list[i]! + (list[i + 1]! - list[i]!) * (n - i);
}

/** Every place the combi can park, as a distance along the road and a height on the page. */
export function parksOf(lane: Lane, units: readonly number[]): { at: number[]; y: number[] } {
  const at = units.map((want) => {
    const i = Math.max(1, lane.unit.findIndex((u) => u >= want));
    const from = lane.unit[i - 1]!;
    return STEP * (i - 1 + clamp((want - from) / (lane.unit[i]! - from), 0, 1));
  });
  return { at, y: at.map((d) => along(lane.y, d)) };
}

/** A place with a fraction, such as 2.5, as a distance along the road. */
export function toDistance(place: number, parks: readonly number[]): number {
  'worklet';
  const p = clamp(place, 0, parks.length - 1);
  const i = Math.min(Math.floor(p), parks.length - 2);
  return parks[i]! + (parks[i + 1]! - parks[i]!) * (p - i);
}

/** And back again. */
export function toPlace(at: number, parks: readonly number[]): number {
  'worklet';
  if (at <= parks[0]!) return 0;
  for (let i = 1; i < parks.length; i++) {
    if (at < parks[i]!) return i - 1 + (at - parks[i - 1]!) / (parks[i]! - parks[i - 1]!);
  }
  return parks.length - 1;
}

/**
 * Where it parks once the page is at rest: the next place on its way if that is close
 * enough and in sight, otherwise the nearest one, even if it has to back into it.
 */
export function parkFor(place: number, back: boolean, y: readonly number[], top: number, bottom: number): number {
  'worklet';
  const next = Math.floor(place + (back ? 0.35 : 0.65));
  return y[next]! > top && y[next]! < bottom ? next : Math.round(place);
}

export function parked(at: number): Ride {
  'worklet';
  return { at, speed: 0, turned: 0, turning: 0, swing: -1, back: false, reversed: 0, lean: 0, leaning: 0 };
}

/**
 * One frame of driving. The combi is on a spring to the place the page asks for, so
 * it pulls away, catches up and brakes instead of jumping there. The spring does not
 * bounce, and it keeps its speed when the target moves, however often that happens.
 */
export function drive(ride: Ride, lane: Lane, goal: Goal, seconds: number): Ride {
  'worklet';
  // The first frame after a pause can be a long one. It must not decide the whole trip.
  const dt = clamp(seconds, 0.001, 0.05);
  const target = clamp(goal.target, 0, lane.length);
  const pull = goal.rest > 0 ? Math.min(PARK, 1.5 + goal.rest * PULL) : CHASE;

  const off = ride.at - target;
  const push = ride.speed + pull * off;
  const fade = Math.exp(-pull * dt);
  let at = target + (off + push * dt) * fade;
  let speed = (ride.speed - pull * push * dt) * fade;
  const seen = clamp(at, goal.low, goal.high);
  if (seen !== at) {
    at = seen;
    speed = (at - ride.at) / dt;
  }

  // Backing into a parking place is no reason to turn round. A page that goes the other way is.
  let { back, reversed, swing } = ride;
  reversed = goal.rest > 0 ? 0 : Math.max(0, reversed + (back ? at - ride.at : ride.at - at));
  if (reversed > REVERSE) {
    reversed = 0;
    back = !back;
    if (ride.turned < 0.02 || ride.turned > 0.98) swing = along(lane.x, at) < goal.middle ? -1 : 1;
  }
  const aim = back ? 1 : 0;
  const rest = ride.turned - aim;
  const twist = ride.turning + TURN * rest;
  const slow = Math.exp(-TURN * dt);
  const turned = aim + (rest + twist * dt) * slow;
  const turning = (ride.turning - TURN * twist * dt) * slow;

  // What pushes a passenger sideways also leans the body: out of a bend, and forward when it brakes.
  const way = along(lane.way, at);
  const bend = (way - along(lane.way, ride.at)) / dt;
  const sideways = speed * bend * Math.sin(way) - ((speed - ride.speed) / dt) * Math.cos(way);
  const wish = clamp(sideways * WEIGHT, -MOST_LEAN, MOST_LEAN);
  const leaning = ride.leaning + (SPRING * SPRING * (wish - ride.lean) - 2 * CALM * SPRING * ride.leaning) * dt;
  const lean = clamp(ride.lean + leaning * dt, -MOST_LEAN, MOST_LEAN);

  return { at, speed, turned, turning, swing, back, reversed, lean, leaning };
}

/** True when the next frame would look the same, so it can be skipped. */
export function settled(ride: Ride, target: number): boolean {
  'worklet';
  return (
    Math.abs(ride.at - target) < 0.05 &&
    Math.abs(ride.speed) < 0.5 &&
    Math.abs(ride.turned - (ride.back ? 1 : 0)) < 0.001 &&
    Math.abs(ride.lean) < 0.02 &&
    Math.abs(ride.leaning) < 0.2
  );
}

/** Which way the nose points, in radians on the page. */
export function headingOf(ride: Ride, lane: Lane): number {
  'worklet';
  return along(lane.way, ride.at) + ride.swing * Math.PI * ride.turned;
}

export type Camera = {
  /** The angle each picture was taken from. */
  turns: readonly number[];
  /** Height of the camera, in degrees. */
  height: number;
};

/**
 * The picture that shows the combi pointing this way, and the bit of turn that is left
 * over between two pictures. The road is drawn from straight above and the combi from
 * an angle, so a slant on the page is a steeper one for the model.
 */
export function pictureFor(heading: number, camera: Camera): { nth: number; rest: number } {
  'worklet';
  const squash = Math.sin((camera.height * Math.PI) / 180);
  const want = (Math.atan2(-Math.sin(heading) / squash, -Math.cos(heading)) * 180) / Math.PI;
  let nth = 0;
  let least = 360;
  for (let i = 0; i < camera.turns.length; i++) {
    const gap = Math.abs(((camera.turns[i]! - want + 540) % 360) - 180);
    if (gap < least) {
      least = gap;
      nth = i;
    }
  }
  const angle = (camera.turns[nth]! * Math.PI) / 180;
  const shown = Math.atan2(-Math.sin(angle) * squash, -Math.cos(angle));
  const over = ((heading - shown) * 180) / Math.PI;
  return { nth, rest: over - 360 * Math.round(over / 360) };
}

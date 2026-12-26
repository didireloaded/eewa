import type { Hue } from '../../theme/tokens.ts';

export type Point = { x: number; y: number };
/** Start, two handles, end. */
export type Curve = readonly [Point, Point, Point, Point];

/** Height of one stop on the road. */
export const ROW = 216;
export const ROAD_WIDTH = 52;
/** How far in from the page edge the road runs at a stop, as a share of the page. */
const SWING = 0.31;
/** How far outside the bend the picture of a stop stands, so the combi can be seen going past. */
export const BESIDE = 30;
const DASH = 40;

export type RoadMap = {
  curves: readonly Curve[];
  /** Middle of each stop, in page coordinates. */
  stops: readonly Point[];
  height: number;
};

export const isLeft = (index: number) => index % 2 === 0;

export function pointOn([a, b, c, d]: Curve, t: number): Point {
  const s = 1 - t;
  const mix = (p: number, q: number, r: number, u: number) => s * s * s * p + 3 * s * s * t * q + 3 * s * t * t * r + t * t * t * u;
  return { x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) };
}

export function lengthOf(curve: Curve, steps = 48): number {
  let sum = 0;
  let from = curve[0];
  for (let i = 1; i <= steps; i++) {
    const to = pointOn(curve, i / steps);
    sum += Math.hypot(to.x - from.x, to.y - from.y);
    from = to;
  }
  return sum;
}

/** Whole dashes per stretch, so the line runs on without a jump at the joins. */
export function dashFor(curve: Curve): [number, number] {
  const length = lengthOf(curve);
  const step = length / Math.max(1, Math.round(length / DASH));
  return [step * 0.55, step * 0.45];
}

export function pathFor([a, b, c, d]: Curve, shift: Point): string {
  const p = ({ x, y }: Point) => `${(x - shift.x).toFixed(1)} ${(y - shift.y).toFixed(1)}`;
  return `M${p(a)}C${p(b)} ${p(c)} ${p(d)}`;
}

/**
 * Lays the B1 down the page. It comes in from the right, swings from side to side
 * through every stop, and leaves on the right again after the last one.
 */
export function layRoad(options: { width: number; margin: number; count: number; start: number }): RoadMap {
  const { width, margin, count, start } = options;
  const edge = width + margin + ROAD_WIDTH;
  const first = start + ROW * 0.72;
  const stops = Array.from({ length: count }, (_, i): Point => ({ x: width * (isLeft(i) ? SWING : 1 - SWING), y: first + i * ROW }));
  const curves: Curve[] = [];

  const head = stops[0];
  if (head) curves.push([{ x: edge, y: start }, { x: width * 0.5, y: start - 8 }, { x: head.x, y: start + ROW * 0.1 }, head]);
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1]!;
    const b = stops[i]!;
    const mid = (a.y + b.y) / 2;
    curves.push([a, { x: a.x, y: mid }, { x: b.x, y: mid }, b]);
  }
  const tail = stops[stops.length - 1];
  const end = first + (count - 1) * ROW + ROW * 0.9;
  if (tail) curves.push([tail, { x: tail.x, y: end - ROW * 0.12 }, { x: width * 0.5, y: end + 8 }, { x: edge, y: end }]);

  return { curves, stops, height: end + ROAD_WIDTH };
}

/** Just before a stop, where the road crosses the open middle of the page, clear of the button above it. Counted in curves. */
const parkingFor = (index: number) => (index < 0 ? 0.3 : index === 0 ? 0.52 : index + 0.61);

/** Every place the combi can park: the corner at the top (0), each stop (1, 2, 3...), and the way out after the last one. */
export const parkingUnits = (count: number) => Array.from({ length: count + 2 }, (_, i) => parkingFor(i - 1));

/** How far down the window the combi likes to be. */
const LINE = 0.45;

/**
 * Which parking place belongs to a scroll position, with a fraction in between.
 * At both ends of the page the line shifts, so the first and last place can be reached.
 */
export function placeAt(scroll: number, view: number, page: number, y: readonly number[]): number {
  'worklet';
  const end = Math.max(0, page - view);
  const at = Math.min(Math.max(scroll, 0), end);
  const line = view * LINE;
  const last = y.length - 1;
  const reach = Math.max(600, view);
  const above = (Math.min(y[0]!, view * 0.7) - line) * Math.max(0, 1 - at / reach);
  const below = Math.max(0, y[last]! - end - line) * Math.max(0, 1 - (end - at) / reach);
  const target = at + line + above + below;
  if (target <= y[0]!) return 0;
  for (let i = 1; i <= last; i++) {
    if (target < y[i]!) return i - 1 + (target - y[i - 1]!) / (y[i]! - y[i - 1]!);
  }
  return last;
}

/** Where the page has to be for a place to be the one the combi stops at. */
export function scrollFor(place: number, view: number, page: number, y: readonly number[]): number {
  let low = 0;
  let high = Math.max(0, page - view);
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (placeAt(mid, view, page, y) < place) low = mid;
    else high = mid;
  }
  return high;
}

/** A field of one colour that the road runs through. */
export type Region = { hue: Hue; top: number; bottom: number };

/** Neighbouring stops of one colour share a field. The last one goes on to the end of the page. */
export function regionsOf(hues: readonly Hue[], stops: readonly Point[], page: number): Region[] {
  const regions: Region[] = [];
  hues.forEach((hue, i) => {
    const last = regions[regions.length - 1];
    const bottom = (stops[i]?.y ?? 0) + ROW / 2;
    if (last?.hue === hue) last.bottom = bottom;
    else regions.push({ hue, top: last?.bottom ?? 0, bottom });
  });
  const south = regions[regions.length - 1];
  if (south) south.bottom = page;
  return regions;
}

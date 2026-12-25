export type Point = { x: number; y: number };
/** Start, two handles, end. */
export type Curve = readonly [Point, Point, Point, Point];

/** Height of one stop on the road. */
export const ROW = 216;
export const ROAD_WIDTH = 52;
/** How far in from the page edge the road runs at a stop, as a share of the page. */
const SWING = 0.26;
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

/** Evenly spaced points along the whole road, for the combi to follow. One unit is one stretch. */
export function trackOf(curves: readonly Curve[], perCurve = 12): { at: number[]; x: number[]; y: number[] } {
  const at: number[] = [];
  const x: number[] = [];
  const y: number[] = [];
  curves.forEach((curve, i) => {
    for (let s = i === 0 ? 0 : 1; s <= perCurve; s++) {
      const p = pointOn(curve, s / perCurve);
      at.push(i + s / perCurve);
      x.push(p.x);
      y.push(p.y);
    }
  });
  return { at, x, y };
}

/** Just before a stop, where the road crosses the open middle of the page. */
export const parkingFor = (index: number) => (index < 0 ? 0.3 : index === 0 ? 0.52 : index + 0.5);

/** Every place the combi can park: the corner at the top (0), each stop (1, 2, 3...), and the way out after the last one. */
export function parkingSpots(track: ReturnType<typeof trackOf>, count: number) {
  const nth = Array.from({ length: count + 2 }, (_, i) => i);
  const unit = nth.map((i) => parkingFor(i - 1));
  const y = unit.map((u) => {
    const i = Math.max(1, track.at.findIndex((a) => a >= u));
    const from = track.at[i - 1]!;
    const share = (u - from) / (track.at[i]! - from);
    return track.y[i - 1]! + (track.y[i]! - track.y[i - 1]!) * share;
  });
  return { nth, unit, y };
}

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

/** Lingers at each place and hurries between them. */
export function linger(place: number): number {
  'worklet';
  const whole = Math.floor(place);
  const f = place - whole;
  const a = f * f * f;
  const b = (1 - f) * (1 - f) * (1 - f);
  return whole + a / (a + b);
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

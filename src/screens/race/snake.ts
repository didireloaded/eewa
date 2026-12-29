import { along, laneOf, parksOf, type Lane } from '../road/drive.ts';
import type { Curve, Point } from '../road/geometry.ts';
import { LEGS } from '../../game/race.ts';

/** Seven towns on a line, three lines: the whole B1 on one phone, north at the top. */
const PER_LINE = 7;
export const LINE_GAP = 104;
/** How far the two bends stick out, and the road beside them. */
const BEND = 40;
const SIDE = 58;
export const LANE = 13;

export type Snake = { towns: readonly Point[]; curves: readonly Curve[]; lane: Lane; parks: readonly number[]; height: number };

export function snakeFor(width: number, top: number, bottom: number): Snake {
  const step = (width - SIDE * 2) / (PER_LINE - 1);
  const towns = Array.from({ length: LEGS + 1 }, (_, i): Point => {
    const line = Math.floor(i / PER_LINE);
    const nth = i % PER_LINE;
    return { x: SIDE + step * (line % 2 === 0 ? nth : PER_LINE - 1 - nth), y: top + line * LINE_GAP };
  });
  const curves = towns.slice(1).map((b, i): Curve => {
    const a = towns[i]!;
    const third = (b.x - a.x) / 3;
    const out = Math.floor(i / PER_LINE) % 2 === 0 ? BEND : -BEND;
    return a.y === b.y ? [a, { x: a.x + third, y: a.y }, { x: b.x - third, y: b.y }, b] : [a, { x: a.x + out, y: a.y }, { x: b.x + out, y: b.y }, b];
  });
  const lane = laneOf(curves);
  const last = Math.floor(LEGS / PER_LINE);
  // The road ends in the last town, so there is nothing after it to measure from.
  const parks = [...parksOf(lane, towns.slice(0, -1).map((_, i) => i)).at, lane.length];
  return { towns, curves, lane, parks, height: top + last * LINE_GAP + bottom };
}

/** A spot in one of the two lanes. The first team keeps left, as everybody in Namibia does, and the second one overtakes. */
export function spotIn(lane: Lane, at: number, side: 1 | -1, off: number): Point {
  'worklet';
  const way = along(lane.way, at);
  return { x: along(lane.x, at) + Math.sin(way) * side * off, y: along(lane.y, at) - Math.cos(way) * side * off };
}

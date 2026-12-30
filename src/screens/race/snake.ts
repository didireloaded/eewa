import { along, laneOf, parksOf, type Lane } from '../road/drive.ts';
import type { Curve, Point } from '../road/geometry.ts';
import { LEGS } from '../../game/race.ts';

/** Seven towns on a line, three lines: the whole B1 on one phone, north at the top. */
const PER_LINE = 7;
/** Sizes on a phone 390 wide. Everything grows and shrinks with the page. */
export const ROAD = 70;
export const LANE = 18;
export const TOP = 112;
export const BOTTOM = 84;
const LINE_GAP = 128;
/** How far the two bends stick out, and the road beside them. */
const BEND = 46;
const SIDE = 75;

export type Snake = { towns: readonly Point[]; curves: readonly Curve[]; lane: Lane; parks: readonly number[]; height: number; scale: number };

export function snakeFor(width: number): Snake {
  const scale = Math.min(1.25, width / 390);
  const side = SIDE * scale;
  const step = (width - side * 2) / (PER_LINE - 1);
  const towns = Array.from({ length: LEGS + 1 }, (_, i): Point => {
    const line = Math.floor(i / PER_LINE);
    const nth = i % PER_LINE;
    return { x: side + step * (line % 2 === 0 ? nth : PER_LINE - 1 - nth), y: (TOP + line * LINE_GAP) * scale };
  });
  const curves = towns.slice(1).map((b, i): Curve => {
    const a = towns[i]!;
    const third = (b.x - a.x) / 3;
    const out = Math.floor(i / PER_LINE) % 2 === 0 ? BEND * scale : -BEND * scale;
    return a.y === b.y ? [a, { x: a.x + third, y: a.y }, { x: b.x - third, y: b.y }, b] : [a, { x: a.x + out, y: a.y }, { x: b.x + out, y: b.y }, b];
  });
  const lane = laneOf(curves);
  const last = Math.floor(LEGS / PER_LINE);
  // The road ends in the last town, so there is nothing after it to measure from.
  const parks = [...parksOf(lane, towns.slice(0, -1).map((_, i) => i)).at, lane.length];
  return { towns, curves, lane, parks, height: (TOP + last * LINE_GAP + BOTTOM) * scale, scale };
}

/** A spot in one of the two lanes. The first team keeps left, as everybody in Namibia does, and the second one overtakes. */
export function spotIn(lane: Lane, at: number, side: 1 | -1, off: number): Point {
  'worklet';
  const way = along(lane.way, at);
  return { x: along(lane.x, at) + Math.sin(way) * side * off, y: along(lane.y, at) - Math.cos(way) * side * off };
}

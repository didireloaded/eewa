import { cubicBezier } from 'react-native-reanimated';

import type { ArtName } from '../theme/art.ts';

type Pose = { x?: number; y?: number; turn?: number; wide?: number; tall?: number };
type Move = { seconds: number; from: string; frames: Record<string, Pose> };

const FEET = '50% 100%';
const MIDDLE = '50% 50%';
const TOP = '50% 0%';

const sway = (turn: number, seconds: number, from = FEET): Move => ({ seconds, from, frames: { '0%': { turn: -turn }, '50%': { turn }, '100%': { turn: -turn } } });
const hop = (height: number, seconds: number): Move => ({
  seconds,
  from: FEET,
  frames: { '0%': {}, '62%': {}, '70%': { wide: 1.05, tall: 0.94 }, '80%': { y: -height, wide: 0.98, tall: 1.03 }, '90%': { wide: 1.04, tall: 0.96 }, '100%': {} },
});
/** An engine that is running: tiny shakes, then a moment of calm. */
const idle = (seconds: number): Move => ({
  seconds,
  from: FEET,
  frames: { '0%': {}, '10%': { y: -2, turn: -0.8 }, '20%': { turn: 0.6 }, '30%': { y: -2, turn: -0.6 }, '40%': { turn: 0.8 }, '50%': { y: -1 }, '60%': {}, '100%': {} },
});

/** Every sticker moves the way the real thing would. Small, because words are read beside them. */
const MOVES: Partial<Record<ArtName, Move>> = {
  december: sway(2, 4.2),
  north: sway(2.6, 4.8),
  cake: { seconds: 3.2, from: FEET, frames: { '0%': { turn: -1.6 }, '25%': { tall: 0.975, wide: 1.015 }, '50%': { turn: 1.6 }, '75%': { tall: 0.975, wide: 1.015 }, '100%': { turn: -1.6 } } },
  elephant: { seconds: 3.6, from: FEET, frames: { '0%': { turn: -2 }, '25%': { y: -3 }, '50%': { turn: 2 }, '75%': { y: -3 }, '100%': { turn: -2 } } },
  hippo: { seconds: 4.4, from: FEET, frames: { '0%': {}, '30%': { y: 2, tall: 0.975, wide: 1.012 }, '55%': { turn: -1.6, tall: 1.012 }, '75%': { turn: 1.4 }, '100%': {} } },
  lighthouse: sway(1.6, 4.6),
  diamond: { seconds: 3.8, from: FEET, frames: { '0%': { turn: -2 }, '45%': { turn: 2 }, '52%': { turn: 2, wide: 1.03, tall: 1.03 }, '60%': { turn: 1.6 }, '100%': { turn: -2 } } },
  helmet: { seconds: 3.4, from: '20% 100%', frames: { '0%': {}, '55%': {}, '70%': { turn: -6 }, '80%': { turn: 1.5 }, '88%': {}, '100%': {} } },
  tyre: { seconds: 4, from: MIDDLE, frames: { '0%': { x: -5, turn: -9 }, '50%': { x: 5, turn: 9 }, '100%': { x: -5, turn: -9 } } },
  'wire-car': { seconds: 3.4, from: FEET, frames: { '0%': { x: -5, turn: -1 }, '45%': { x: 6, turn: 1 }, '55%': { x: 6 }, '100%': { x: -5, turn: -1 } } },
  medal: sway(5, 3, TOP),
  boombox: { seconds: 1.8, from: FEET, frames: { '0%': {}, '12%': { wide: 1.035, tall: 0.965 }, '25%': {}, '50%': {}, '62%': { wide: 1.035, tall: 0.965, turn: 1.5 }, '75%': {}, '100%': {} } },
  taxi: idle(2.4),
  combi: idle(1.6),
  concertina: { seconds: 2.8, from: MIDDLE, frames: { '0%': { wide: 0.93, tall: 1.02 }, '50%': { wide: 1.05, tall: 0.99 }, '100%': { wide: 0.93, tall: 1.02 } } },
  megaphone: { seconds: 3, from: '90% 70%', frames: { '0%': {}, '48%': {}, '56%': { turn: 5, wide: 1.04, tall: 1.04 }, '64%': { turn: -1 }, '72%': { turn: 4, wide: 1.03, tall: 1.03 }, '82%': {}, '100%': {} } },
  sheep: hop(10, 3.4),
  television: { seconds: 3.6, from: FEET, frames: { '0%': {}, '56%': {}, '62%': { turn: -2.4 }, '68%': { turn: 2.4 }, '74%': { turn: -1.6 }, '80%': { turn: 1.2 }, '86%': {}, '100%': {} } },
  'quiver-tree': sway(1.8, 5),
  padkos: { seconds: 3.4, from: FEET, frames: { '0%': {}, '60%': {}, '68%': { turn: -3 }, '76%': { turn: 3 }, '84%': { turn: -1.5 }, '92%': {}, '100%': {} } },
  bubbles: { seconds: 3.8, from: MIDDLE, frames: { '0%': { y: 4, turn: -1.5 }, '50%': { y: -5, turn: 1.5 }, '100%': { y: 4, turn: -1.5 } } },
  'tok-cheer': hop(12, 1.8),
  'tok-nope': { seconds: 2.6, from: FEET, frames: { '0%': { turn: -3 }, '50%': { turn: 3 }, '100%': { turn: -3 } } },
  oryx: sway(2, 3.4),
  flamingo: sway(3, 3.8),
  warthog: hop(8, 2.8),
  seal: sway(4, 3),
  lion: { seconds: 3.8, from: FEET, frames: { '0%': { turn: -2 }, '40%': { turn: 2 }, '55%': { turn: 2, wide: 1.05, tall: 1.04 }, '70%': { turn: 1 }, '100%': { turn: -2 } } },
  leopard: { seconds: 3.4, from: FEET, frames: { '0%': { x: -3 }, '45%': { x: 3, turn: 2 }, '60%': { x: 3 }, '100%': { x: -3 } } },
  cheetah: { seconds: 2.4, from: FEET, frames: { '0%': {}, '50%': {}, '62%': { x: -4, turn: -3, wide: 0.97 }, '74%': { x: 5, turn: 3, wide: 1.04 }, '88%': {}, '100%': {} } },
  rhino: { seconds: 3, from: FEET, frames: { '0%': {}, '45%': {}, '58%': { turn: 4 }, '70%': { x: 4, turn: -3 }, '84%': {}, '100%': {} } },
  buffalo: { seconds: 3.2, from: FEET, frames: { '0%': { turn: -3 }, '30%': { turn: 3 }, '50%': { turn: -1 }, '62%': { y: 3, tall: 0.96 }, '76%': {}, '100%': { turn: -3 } } },
  microphone: sway(4, 2.2),
  disco: sway(5, 3.4, TOP),
  stop: sway(2.4, 3.6),
};

const BREATHE: Move = { seconds: 3.2, from: FEET, frames: { '0%': { turn: -1.4 }, '50%': { turn: 1.4, tall: 1.015 }, '100%': { turn: -1.4 } } };

const pose = ({ x = 0, y = 0, turn = 0, wide = 1, tall = 1 }: Pose) => ({
  transform: [{ translateX: x }, { translateY: y }, { rotate: `${turn}deg` }, { scaleX: wide }, { scaleY: tall }],
});

const built = new Map<ArtName, ReturnType<typeof build>>();

function build(name: ArtName) {
  const { seconds, from, frames } = MOVES[name] ?? BREATHE;
  // Started somewhere in the middle, a different place for each, so the road never moves in step.
  const start = [...name].reduce((sum, letter) => sum + letter.charCodeAt(0) * 37, 0) % 100;
  return {
    transformOrigin: from,
    animationName: Object.fromEntries(Object.entries(frames).map(([at, p]) => [at, pose(p)])),
    animationDuration: `${seconds}s` as const,
    animationDelay: `${(-seconds * start) / 100}s` as const,
    animationIterationCount: 'infinite' as const,
    animationTimingFunction: cubicBezier(0.45, 0, 0.55, 1),
  };
}

export function moveOf(name: ArtName) {
  const known = built.get(name);
  if (known) return known;
  const made = build(name);
  built.set(name, made);
  return made;
}

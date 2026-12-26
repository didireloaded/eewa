import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { Big } from '@/components/big.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { widthOf } from '@/game/fit.ts';
import { buzz } from '@/lib/buzz.ts';
import { playSound, warmSounds } from '@/lib/sound.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';

const NAME = 'EEWA';
/** Tok stands this far down the letters, and is this much taller than them. The logo is drawn the same way. */
const OVERLAP = 0.62;
const TOK = 1.36;
/** His arms and legs are out when he falls, so that picture shows more air around the same beetle. */
const FALLING = 1.13;

/** Height of the word with Tok in front of it, in heights of the word. */
export const LOGO_HEIGHT = OVERLAP + TOK;

/** When things happen, in milliseconds. */
const LANDS = 560;
const LOOKS_UP = 900;
const WORD_DROPS = 1380;
const WORD_LANDS = 1700;
const PUSHES = 2300;
export const OPENING = 3000;

const DOWN = cubicBezier(0.5, 0, 0.9, 0.55);
const OUT = cubicBezier(0.23, 1, 0.32, 1);
const ACROSS = cubicBezier(0.45, 0, 0.55, 1);

type Key = { at: number; x?: number; y?: number; turn?: number; wide?: number; tall?: number; seen?: number; ease?: ReturnType<typeof cubicBezier> };

/** One film strip for everything: each thing gets its own keys on the same three seconds. */
const film = (keys: readonly Key[], from = '50% 100%') => ({
  transformOrigin: from,
  animationName: Object.fromEntries(
    keys.map(({ at, x = 0, y = 0, turn = 0, wide = 1, tall = 1, seen = 1, ease = ACROSS }) => [
      `${Math.round((at / OPENING) * 10000) / 100}%`,
      { opacity: seen, transform: [{ translateX: x }, { translateY: y }, { rotate: `${turn}deg` }, { scaleX: wide }, { scaleY: tall }], animationTimingFunction: ease },
    ]),
  ),
  animationDuration: `${OPENING}ms` as const,
  animationFillMode: 'both' as const,
});

const falling = (height: number) =>
  film([
    { at: 0, y: -height, turn: -16, ease: DOWN },
    { at: LANDS, turn: 0, ease: OUT },
    { at: LANDS + 80, wide: 1.22, tall: 0.66 },
    { at: LANDS + 210, y: -10, wide: 0.95, tall: 1.05 },
    { at: LANDS + 320 },
    { at: LOOKS_UP },
    { at: LOOKS_UP + 1, seen: 0 },
    { at: OPENING, seen: 0 },
  ]);

const worried = film([
  { at: 0, seen: 0 },
  { at: LOOKS_UP, seen: 0 },
  { at: LOOKS_UP + 1, wide: 1.04, tall: 0.95 },
  { at: LOOKS_UP + 140, wide: 0.98, tall: 1.03 },
  { at: LOOKS_UP + 260 },
  { at: WORD_DROPS, x: -3 },
  { at: WORD_DROPS + 70, x: 3 },
  { at: WORD_DROPS + 140, x: -3 },
  { at: WORD_LANDS - 60, ease: DOWN },
  { at: WORD_LANDS, wide: 1.3, tall: 0.1 },
  { at: PUSHES, wide: 1.3, tall: 0.1 },
  { at: PUSHES + 1, seen: 0 },
  { at: OPENING, seen: 0 },
]);

const word = (sky: number, ground: number) =>
  film([
    { at: 0, y: -sky },
    { at: WORD_DROPS, y: -sky, turn: 2, ease: DOWN },
    { at: WORD_LANDS, y: ground, ease: OUT },
    { at: WORD_LANDS + 110, y: ground - 16, turn: -1.6 },
    { at: WORD_LANDS + 220, y: ground },
    { at: PUSHES - 260, y: ground },
    { at: PUSHES - 180, y: ground - 5, turn: 1.4 },
    { at: PUSHES - 90, y: ground, turn: -1.2 },
    { at: PUSHES, y: ground, ease: OUT },
    { at: PUSHES + 260, y: -14 },
    { at: PUSHES + 420 },
    { at: OPENING },
  ]);

const outInFront = film([
  { at: 0, seen: 0 },
  { at: PUSHES, seen: 0, wide: 1.3, tall: 0.1 },
  { at: PUSHES + 1, wide: 1.3, tall: 0.1, ease: OUT },
  { at: PUSHES + 260, wide: 0.92, tall: 1.1 },
  { at: PUSHES + 400, wide: 1.04, tall: 0.96 },
  { at: PUSHES + 520 },
  { at: OPENING },
]);

const shade = film(
  [
    { at: 0, wide: 0.2, tall: 0.2, seen: 0, ease: DOWN },
    { at: LANDS },
    { at: WORD_DROPS, ease: DOWN },
    { at: WORD_LANDS, wide: 1.7 },
    { at: PUSHES, wide: 1.7 },
    { at: PUSHES + 260 },
    { at: OPENING },
  ],
  '50% 50%',
);

const shake = film([{ at: 0 }, { at: WORD_LANDS }, { at: WORD_LANDS + 50, y: 8 }, { at: WORD_LANDS + 130, y: -4 }, { at: WORD_LANDS + 210 }, { at: OPENING }]);

const dust = (at: number, x: number) =>
  film(
    [
      { at: 0, seen: 0, wide: 0.3, tall: 0.3 },
      { at, seen: 0, wide: 0.3, tall: 0.3 },
      { at: at + 1, wide: 0.3, tall: 0.3, ease: OUT },
      { at: at + 420, x, y: -14, wide: 1.2, tall: 1.2, seen: 0 },
      { at: OPENING, x, seen: 0 },
    ],
    '50% 50%',
  );

/** Tok falls out of the sky, the name of the game falls on Tok, and Tok comes out in front of it. They end as the logo. */
export function Opening({ cap, width, sky }: { cap: number; width: number; sky: number }) {
  const still = useReducedMotion();
  const size = cap / CAP_HEIGHT;
  const tok = stickerSize('tok-wave', { height: cap * TOK });
  const fall = stickerSize('tok-fall', { height: tok.height * FALLING });
  const oops = stickerSize('tok-oops', { height: tok.height });
  const height = cap * LOGO_HEIGHT;
  const ground = height - cap - 8;
  const half = widthOf(NAME) * size * 0.5;
  const middle = (w: number) => ({ left: (width - w) / 2 });

  useEffect(() => {
    if (still) return;
    warmSounds();
    // A browser only lets a page make noise once somebody has touched it.
    const loud = Platform.OS !== 'web' || navigator.userActivation?.hasBeenActive;
    const at = (ms: number, go: () => void) => setTimeout(go, ms);
    const timers = [
      at(LANDS, () => {
        buzz.second();
        if (loud) playSound('tok');
      }),
      at(WORD_LANDS, () => {
        buzz.land();
        if (loud) playSound('thud');
      }),
      at(PUSHES, () => {
        buzz.second();
        if (loud) playSound('tok');
      }),
    ];
    return () => timers.forEach(clearTimeout);
  }, [still]);

  return (
    <Animated.View style={[{ width, height }, !still && shake]}>
      <Animated.View aria-hidden style={[styles.shade, middle(tok.width), { width: tok.width, height: cap * 0.1, top: height - cap * 0.07 }, !still && shade]} />
      {still ? null : (
        <>
          <Animated.View style={[styles.low, middle(fall.width), falling(sky + height)]}>
            <Sticker name="tok-fall" height={fall.height} />
          </Animated.View>
          <Animated.View style={[styles.low, middle(oops.width), worried]}>
            <Sticker name="tok-oops" height={oops.height} />
          </Animated.View>
        </>
      )}
      <Animated.View style={[styles.word, !still && word(sky + cap, ground)]}>
        <Big lines={[NAME]} size={size} align="center" level={1} />
      </Animated.View>
      <Animated.View style={[styles.low, middle(tok.width), !still && outInFront]}>
        <Sticker name="tok-wave" alive height={tok.height} />
      </Animated.View>
      {still ? null : (
        <View aria-hidden pointerEvents="none" style={styles.dust}>
          {[-1, 1].map((side) => (
            <View key={side} style={styles.dust}>
              <Animated.View style={[styles.puff, { left: width / 2 - 14 + side * 40 }, dust(LANDS, side * 56)]} />
              <Animated.View style={[styles.puff, { left: width / 2 - 14 + side * (half - 20) }, dust(WORD_LANDS, side * 44)]} />
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  low: { position: 'absolute', bottom: 0 },
  word: { position: 'absolute', top: 0, left: 0, right: 0 },
  shade: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(23, 19, 31, 0.16)' },
  dust: { ...StyleSheet.absoluteFill },
  puff: { position: 'absolute', bottom: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(255, 255, 255, 0.85)' },
});

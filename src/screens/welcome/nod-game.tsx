import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSharedValue, withTiming } from 'react-native-reanimated';

import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { sizeFor } from '@/game/fit.ts';
import type { Verdict } from '@/game/round.ts';
import { buzz } from '@/lib/buzz.ts';
import { askForMotion } from '@/lib/gravity';
import { useColumn } from '@/lib/room.ts';
import { playSound, warmSounds } from '@/lib/sound.ts';
import { EASE, PracticePhone, TIP, useNods } from '@/screens/practice-phone.tsx';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { motion, space } from '@/theme/tokens.ts';

const CALLS: readonly { word: string; cue: string; want: Verdict }[] = [
  { word: 'Kapana', cue: 'You know this one.', want: 'right' },
  { word: 'Omajowa', cue: 'You have no idea.', want: 'pass' },
  { word: 'Braai', cue: 'Too easy.', want: 'right' },
];
/** Time to feel how the phone is held, then for each answer, then to see how it went. */
const HOLD_MS = 1200;
const TRY_MS = 6000;
const SAID_MS = 900;

type Game =
  | { step: 'before' }
  | { step: 'hold' }
  | { step: 'call'; nth: number; good: number }
  | { step: 'said'; nth: number; good: number; said: Verdict | null }
  | { step: 'after'; good: number };

/** Tok gives three tries and says whether you nod like a local. By moving the phone, or with two buttons. */
export function NodGame({ onNext }: { onNext: () => void }) {
  const { swapTilt } = useStore(settings);
  const column = useColumn();
  // Little phones and phones on their side need the room for the phone and the buttons.
  const { height } = useWindowDimensions();
  const low = height < 640;
  const [game, setGame] = useState<Game>({ step: 'before' });
  const [feels, setFeels] = useState(false);
  const angle = useSharedValue(0);
  const busy = useRef(false);

  const say = (hit: 'down' | 'up' | null) => {
    if (game.step !== 'call') return;
    const said: Verdict | null = hit && ((hit === 'down') !== swapTilt ? 'right' : 'pass');
    const good = said === CALLS[game.nth]?.want;
    if (said) {
      playSound(said);
      buzz[said]();
    }
    setGame({ step: 'said', nth: game.nth, good: game.good + (good ? 1 : 0), said });
  };
  const press = (hit: 'down' | 'up') => {
    if (!feels) angle.set(withTiming(hit === 'down' ? TIP : -TIP, { duration: motion.base, easing: EASE }));
    say(hit);
  };
  useNods(feels && game.step !== 'before' && game.step !== 'after', angle, say);

  useEffect(() => {
    if (game.step === 'call') playSound('tok');
    const next: Partial<Record<Game['step'], [number, () => void]>> = {
      hold: [HOLD_MS, () => setGame({ step: 'call', nth: 0, good: 0 })],
      call: [TRY_MS, () => setGame((g) => (g.step === 'call' ? { step: 'said', nth: g.nth, good: g.good, said: null } : g))],
      said: [
        SAID_MS,
        () => {
          if (!feels) angle.set(withTiming(0, { duration: motion.slow, easing: EASE }));
          setGame((g) => (g.step !== 'said' ? g : g.nth + 1 < CALLS.length ? { step: 'call', nth: g.nth + 1, good: g.good } : { step: 'after', good: g.good }));
        },
      ],
    };
    const plan = next[game.step];
    if (!plan) return;
    const timer = setTimeout(plan[1], plan[0]);
    return () => clearTimeout(timer);
  }, [game, feels, angle]);

  const start = async () => {
    if (busy.current) return;
    busy.current = true;
    warmSounds();
    const ready = (await askForMotion()) === 'ready';
    busy.current = false;
    setFeels(ready);
    setGame(ready ? { step: 'hold' } : { step: 'call', nth: 0, good: 0 });
  };

  if (game.step === 'after') {
    const local = game.good === CALLS.length;
    const title = ['You nod like', local ? 'a local' : 'a tourist'];
    return (
      <View style={styles.game}>
        <View style={styles.tok}>
          <Sticker name={local ? 'tok-cheer' : 'tok-nope'} alive area={low ? 104 : 148} />
        </View>
        <Big lines={title} size={sizeFor(title, column, 64)} align="center" level={1} />
        <Copy role="status" size="lead" center>
          {local ? 'Three out of three. Tok is impressed.' : `${game.good} out of ${CALLS.length}. Tok has seen worse at the airport.`}
        </Copy>
        <Pill label="Next" onPress={onNext} />
        <TextButton label="Once more" onPress={() => void start()} />
      </View>
    );
  }

  const call = game.step === 'call' || game.step === 'said' ? CALLS[game.nth] : undefined;
  const title = ['Show Tok', 'your nod'];
  const move = call && ((call.want === 'right') !== swapTilt ? 'Nod.' : 'Look up.');
  const cue =
    game.step === 'hold'
      ? 'Hold the phone up in front of you.'
      : game.step === 'said'
        ? game.said === null
          ? 'Too slow. Tok fell asleep.'
          : game.said === call?.want
            ? 'That counts.'
            : 'The other way.'
        : call
          ? `${call.cue} ${move}`
          : 'Three tries, about twenty seconds. Hold the phone up in front of you and tip it the way your head will go.';
  return (
    <View style={styles.game}>
      {low && game.step !== 'before' ? null : <Big lines={title} size={sizeFor(title, column, low ? 48 : 64)} align="center" level={1} />}
      {height < 420 && game.step === 'before' ? null : <PracticePhone angle={angle} said={game.step === 'said' ? game.said : null} word={call?.word ?? 'Toktokkie'} />}
      <View style={styles.cue}>
        <Copy role="status" size="lead" weight={call ? 'heavy' : 'regular'} center>
          {cue}
        </Copy>
      </View>
      {game.step === 'before' ? (
        <>
          <Pill label="Try it" icon="play" onPress={() => void start()} />
          <TextButton label="Not now" onPress={onNext} />
        </>
      ) : (
        <View style={styles.pair}>
          <Pill label="Nod" frame={styles.half} onPress={() => press('down')} />
          <Pill label="Look up" frame={styles.half} onPress={() => press('up')} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  game: { flexGrow: 1, justifyContent: 'center', gap: space.lg },
  tok: { alignItems: 'center' },
  cue: { minHeight: 52, justifyContent: 'center' },
  pair: { flexDirection: 'row', gap: space.md },
  half: { flex: 1 },
});

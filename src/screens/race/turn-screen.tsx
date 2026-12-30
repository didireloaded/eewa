import { useEffect, useEffectEvent, useState } from 'react';
import { AppState, BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Seats } from './seats.tsx';
import { toTeams } from './to-teams.ts';
import { LAST_SECONDS } from '../play/word-view.tsx';
import { Splash } from '../play/splashes.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { outCount, turnSeconds, type Mark, type Turn } from '@/game/seats.ts';
import { stayAwake } from '@/lib/awake.ts';
import { buzz } from '@/lib/buzz.ts';
import { useKeys } from '@/lib/keys.ts';
import { playSound, warmSounds } from '@/lib/sound.ts';
import { beatTurn, endTurn, goOnTurn, holdTurn, leaveTurn, mark, turn as live } from '@/state/race.ts';
import { useColor } from '@/theme/look.ts';
import { space } from '@/theme/tokens.ts';

const OVER_MS = 1400;
const ANSWER_MS = 450;

/** One turn: six passengers, one clock. The phone is held in the hand, so this screen stays upright. */
export function TurnScreen({ turn }: { turn: Turn }) {
  const color = useColor();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { phase } = turn;
  const talking = phase === 'talk';
  const answered = turn.seats.every((s) => s.mark !== 'in');
  const [left, setLeft] = useState(() => turnSeconds(turn, Date.now()));

  useEffect(() => {
    warmSounds();
    playSound('go');
  }, []);

  useEffect(() => (talking ? stayAwake() : undefined), [talking]);

  useEffect(() => {
    if (!talking) return;
    const clock = setInterval(() => {
      beatTurn();
      const now = live.get();
      if (now) setLeft(turnSeconds(now, Date.now()));
    }, 100);
    return () => clearInterval(clock);
  }, [talking]);

  useEffect(() => {
    if (!talking || left < 1 || left > LAST_SECONDS) return;
    playSound('tok');
    buzz.second();
  }, [talking, left]);

  useEffect(() => {
    if (phase !== 'over') return;
    // The sound of the last answer is heard first.
    const whistle = setTimeout(() => {
      playSound('whistle');
      buzz.over();
    }, answered ? ANSWER_MS : 0);
    const timer = setTimeout(leaveTurn, OVER_MS + (answered ? ANSWER_MS : 0));
    return () => {
      clearTimeout(whistle);
      clearTimeout(timer);
    };
  }, [phase, answered]);

  const answer = (nth: number, as: Mark) => {
    const before = live.get();
    mark(nth, as);
    if (live.get() === before) return;
    playSound(as === 'out' ? 'right' : as === 'missed' ? 'wrong' : 'tok');
    if (as === 'out') buzz.right();
    else if (as === 'missed') buzz.pass();
    else buzz.tap();
  };

  // A call, a locked screen or another tab stops the clock and hides the words.
  const onAway = useEffectEvent(holdTurn);
  const onBack = useEffectEvent(() => {
    if (phase === 'paused') goOnTurn();
    else holdTurn();
    return true;
  });
  useEffect(() => {
    const away = AppState.addEventListener('change', (state) => state !== 'active' && onAway());
    const back = BackHandler.addEventListener('hardwareBackPress', () => onBack());
    return () => {
      away.remove();
      back.remove();
    };
  }, []);

  useKeys({
    ...Object.fromEntries(turn.seats.map((s, i) => [String(i + 1), () => answer(i, s.mark === 'in' ? 'out' : 'in')])),
    p: () => (phase === 'paused' ? goOnTurn() : holdTurn()),
    Escape: holdTurn,
  });

  if (phase === 'over') {
    const all = outCount(turn) === turn.seats.length;
    const [word, label] = all ? ['All out', 'Everybody is out'] : answered ? ['All done', 'Every word is answered'] : ['Time up', 'Time is up'];
    const wide = width > height;
    return (
      <View role="main" style={[styles.fill, { backgroundColor: all ? color.go : answered ? color.sun : color.halt }]}>
        <Splash stage={{ width, height, wide, low: false, insets }} word={word!} label={label!} art={answered ? 'tok-cheer' : 'whistle'} />
      </View>
    );
  }

  if (phase === 'paused') {
    const seconds = turnSeconds(turn, 0);
    return (
      <Page hue="coral">
        <View role="dialog" aria-label="Paused" style={styles.pause}>
          <View style={styles.stop}>
            <Rings size={230} />
            <Sticker name="stop" alive height={190} />
          </View>
          <Big lines={['Pulled over']} size={56} level={1} align="center" />
          <Copy size="lead" center>
            The clock is stopped with {seconds} {seconds === 1 ? 'second' : 'seconds'} left. The words are hidden until you drive on.
          </Copy>
          <View style={styles.actions}>
            <Pill label="Drive on" icon="play" onPress={goOnTurn} />
            <Pill label={`End the turn with ${outCount(turn)} out`} tone="paper" onPress={endTurn} />
            <TextButton
              label="Leave, nobody drives"
              onPress={() => {
                leaveTurn();
                toTeams();
              }}
            />
          </View>
        </View>
      </Page>
    );
  }

  return <Seats turn={turn} left={left} onAnswer={answer} onPause={holdTurn} />;
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  pause: { gap: space.xl, paddingTop: space.vast },
  stop: { height: 220, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: space.sm },
});

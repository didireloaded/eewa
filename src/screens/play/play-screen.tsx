import { Redirect, router } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState, BackHandler } from 'react-native';

import { Countdown } from './countdown.tsx';
import { Ready } from './ready.tsx';
import { Roadblock } from './roadblock.tsx';
import { Splash } from './splashes.tsx';
import { Stage } from './stage.tsx';
import { LAST_SECONDS, WordView } from './word-view.tsx';
import { goBack } from '@/components/top-bar.tsx';
import { currentEntry, score, secondsLeft, type Verdict } from '@/game/round.ts';
import { LEVEL, SENSITIVITY, stepTilt, type TiltState } from '@/game/tilt.ts';
import { stayAwake } from '@/lib/awake.ts';
import { buzz } from '@/lib/buzz.ts';
import { askForMotion, motionAccess, watchGravity, type MotionAccess } from '@/lib/gravity';
import { useKeys } from '@/lib/keys.ts';
import { playSound, warmSounds } from '@/lib/sound.ts';
import { freezeSide, holdSideways, holdUpright } from '@/lib/turn.ts';
import { advance, answer, beat, begin, finish, live, pause, plan, resume } from '@/state/live.ts';
import { settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { useColor } from '@/theme/look.ts';

const FLASH_MS = 650;
const WHISTLE_MS = 1700;
/** Tok taps once a second, twice in the last five, and four times in the last two. */
const tapsBetween = (left: number): readonly number[] => (left <= 2 ? [250, 500, 750] : left <= 5 ? [500] : []);
/** Time to find the players. If nobody starts, the phone may go dark by itself after this. */
const WAIT_MS = 180_000;

export function PlayScreen() {
  const color = useColor();
  const chosen = useStore(plan);
  const round = useStore(live);
  const { sensitivity, swapTilt, tapToPlay } = useStore(settings);

  const [step, setStep] = useState<'ready' | 'count' | 'round'>('ready');
  const [access, setAccess] = useState<MotionAccess | 'checking'>('checking');
  const [tapThisTime, setTapThisTime] = useState(false);
  const [left, setLeft] = useState(0);
  /** Somebody put out the lights before the round began. */
  const [halted, setHalted] = useState(false);
  const rest = useRef<TiltState>(LEVEL);

  const tilting = access === 'ready' && !tapToPlay && !tapThisTime;
  const running = step === 'round' && (round?.phase === 'word' || round?.phase === 'flash');
  // A paused phone may go to sleep. Asking again on resume also covers browsers
  // that drop the lock whenever the tab is hidden.
  const awake = !(step === 'round' && round?.phase === 'paused');
  useEffect(() => {
    if (!awake) return;
    const letGo = stayAwake();
    const late = step === 'ready' ? setTimeout(letGo, WAIT_MS) : undefined;
    return () => {
      clearTimeout(late);
      letGo();
    };
  }, [awake, step]);

  useEffect(() => {
    void holdSideways();
    warmSounds();
    void motionAccess().then(setAccess);
    return () => {
      void holdUpright();
      // Left before the whistle: nobody scores.
      if (live.get()?.phase !== 'over') live.set(null);
    };
  }, []);

  const decide = (verdict: Verdict) => {
    const before = live.get();
    answer(verdict);
    if (live.get() === before) return;
    playSound(verdict);
    buzz[verdict]();
  };

  const hold = () => {
    // The phone is back in somebody's hand, so the picture may turn with it again.
    void holdSideways();
    if (step === 'count') {
      setHalted(!live.get());
      setStep(live.get() ? 'round' : 'ready');
    }
    pause();
  };

  const count = () => {
    // Only nodding needs one fixed side. A friend who holds the phone may turn it.
    if (tilting) void freezeSide();
    setStep('count');
  };

  const onTilt = useEffectEvent((hit: 'down' | 'up') => decide((hit === 'down') !== swapTilt ? 'right' : 'pass'));
  useEffect(() => {
    if (!tilting || !running) return;
    return watchGravity((g) => {
      const { state, hit } = stepTilt(rest.current, g, SENSITIVITY[sensitivity]);
      rest.current = state;
      if (hit) onTilt(hit);
    });
  }, [tilting, running, sensitivity]);

  useEffect(() => {
    if (!running) return;
    const clock = setInterval(() => {
      beat();
      const now = live.get();
      if (now) setLeft(secondsLeft(now, Date.now()));
    }, 100);
    return () => clearInterval(clock);
  }, [running]);

  useEffect(() => {
    if (!running || left < 1 || left > LAST_SECONDS) return;
    playSound('tok');
    buzz.second();
    const extra = tapsBetween(left).map((ms) => setTimeout(() => playSound('tok'), ms));
    return () => extra.forEach(clearTimeout);
  }, [running, left]);

  const phase = round?.phase;
  const ending = round?.ending;
  useEffect(() => {
    if (phase !== 'flash') return;
    const timer = setTimeout(advance, FLASH_MS);
    return () => clearTimeout(timer);
  }, [phase, round?.entries.length]);

  useEffect(() => {
    if (phase !== 'over') return;
    const quiet = ending === 'stopped';
    if (!quiet) {
      playSound('whistle');
      buzz.over();
    }
    const timer = setTimeout(() => router.replace('/results'), quiet ? 0 : WHISTLE_MS);
    return () => clearTimeout(timer);
  }, [phase, ending]);

  // A call, a locked screen or another tab stops the clock.
  const onAway = useEffectEvent(hold);
  const onBack = useEffectEvent(() => {
    if (step === 'ready') return false;
    if (step === 'round' && phase === 'paused') count();
    else if (phase !== 'over') hold();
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

  const go = (level: TiltState) => {
    rest.current = level;
    if (live.get()) resume();
    else begin();
    const now = live.get();
    if (now) setLeft(secondsLeft(now, Date.now()));
    setStep('round');
  };

  useKeys({
    ArrowDown: () => decide('right'),
    ArrowUp: () => decide('pass'),
    p: () => (phase === 'paused' ? count() : hold()),
    Escape: () => (step === 'ready' ? goBack() : hold()),
  });

  if (!chosen) return <Redirect href="/" />;

  const entry = round && currentEntry(round);
  const deck = chosen.decks.find((d) => d.id === entry?.deckId) ?? chosen.decks[0];
  const hue = color[deck?.hue ?? 'sun'];

  if (step === 'ready') {
    return (
      <Stage ground={hue}>
        {(stage) => (
          <Ready
            stage={stage}
            plan={chosen}
            access={tapThisTime ? 'missing' : access}
            onAllow={() => void askForMotion().then(setAccess)}
            onTap={() => setTapThisTime(true)}
            halted={halted}
            onStart={count}
            onLeave={goBack}
          />
        )}
      </Stage>
    );
  }

  if (step === 'count' || !round || !entry) {
    return <Stage ground={hue}>{(stage) => <Countdown stage={stage} tilting={tilting} onGo={go} onStop={hold} />}</Stage>;
  }

  if (round.phase === 'paused') {
    return <Stage ground={color.halt}>{(stage) => <Roadblock stage={stage} left={secondsLeft(round, 0)} onResume={count} onEnd={finish} onLeave={goBack} />}</Stage>;
  }

  if (round.phase === 'over') {
    if (round.ending === 'stopped') return <Stage ground={hue}>{() => null}</Stage>;
    const words = round.ending === 'words';
    return (
      <Stage ground={color.halt}>
        {(stage) => <Splash stage={stage} word={words ? 'No words left' : 'Time up'} label={words ? 'No words left' : 'Time is up'} art="whistle" />}
      </Stage>
    );
  }

  if (round.phase === 'flash') {
    return entry.verdict === 'right' ? (
      <Stage ground={color.go}>{(stage) => <Splash stage={stage} word="Eewa" label="Right" art="tok-cheer" />}</Stage>
    ) : (
      <Stage ground={color.pass}>{(stage) => <Splash stage={stage} word="Aaye" label="Passed" art="tok-nope" dark />}</Stage>
    );
  }

  return (
    <Stage ground={hue}>
      {(stage) => <WordView stage={stage} word={entry.word.text} meaning={entry.word.meaning} left={left} right={score(round)} tapping={!tilting} onAnswer={decide} onPause={hold} />}
    </Stage>
  );
}

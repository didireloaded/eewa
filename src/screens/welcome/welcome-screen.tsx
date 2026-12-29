import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Age } from './age.tsx';
import { LOGO_HEIGHT, Opening, OPENING } from './opening.tsx';
import { NodGame } from './nod-game.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { CrowdChoice } from '@/components/crowd-choice.tsx';
import { Fade } from '@/components/fade.tsx';
import { InFront } from '@/components/front.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { sizeFor, widthOf } from '@/game/fit.ts';
import { MAX_TEAMS } from '@/game/match.ts';
import { useColumn, useSideways } from '@/lib/room.ts';
import { adult, crowd, needsAge, needsCrowd } from '@/state/crowd.ts';
import { opened } from '@/state/opened.ts';
import { useStore } from '@/state/store.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import type { ArtName } from '@/theme/art.ts';
import { themed } from '@/theme/look.ts';
import { EDGE, PAGE, space, TARGET, type Hue } from '@/theme/tokens.ts';

type Step = { hue: Hue; art: ArtName; title: readonly string[]; text: string; next: string };

const STEPS: readonly Step[] = [
  { hue: 'sky', art: 'tok-phone', title: ['Phone on', 'your forehead'], text: 'You cannot see the word, but everybody else can. They act it, hum it or describe it, and you guess.', next: 'Next' },
  { hue: 'leaf', art: 'robot-green', title: ['Nod when', 'you get it'], text: 'Look up to pass. When the whistle goes, give the phone to the next person.', next: 'Next' },
  { hue: 'iris', art: 'lion', title: ['Pick your', 'animal'], text: `Two teams is the usual way, and up to ${MAX_TEAMS} can play. Teams keeps the score and says who is up. You can also play without them.`, next: 'Next' },
  { hue: 'coral', art: 'combi', title: ['Follow', 'the B1'], text: 'Every stop is a deck of words. The plus mixes a few of them. Surprise me picks a stop for you, and My decks is for words you write yourself.', next: 'Hit the road' },
];

/** The pages in order. The numbers are the steps above. */
const PAGES = ['opening', 'age', 'who', 0, 1, 'try', 2, 3] as const;
const AGE = 1;
const WHO_PAGE = 2;
/** Pages that explain the game. These get the dots. */
const LESSONS = PAGES.slice(3);

/** Room for the words and buttons under the logo. */
const PANEL = 196;

const arrive = { animationName: { '0%': { opacity: 0 }, '100%': { opacity: 1 } }, animationDuration: '320ms', animationDelay: `${OPENING - 300}ms`, animationFillMode: 'both' } as const;

function finish() {
  opened.set(true);
  router.dismissTo('/');
}

/** What somebody sees once, the first time. Rules can show it again. */
export function WelcomeScreen() {
  const styles = useStyles();
  const age = useStore(adult);
  const who = useStore(crowd);
  const asked = !needsAge(age) && !needsCrowd(who, age);
  // Somebody who had the app before there were questions gets only the questions.
  const [short, setShort] = useState(() => opened.get() && (needsAge(adult.get()) || needsCrowd(crowd.get(), adult.get())));
  const [at, setAt] = useState(() => (short ? (needsAge(adult.get()) ? AGE : WHO_PAGE) : 0));
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const column = useColumn();
  const still = useReducedMotion();
  const sideways = useSideways();
  const page = PAGES[at];
  const step = typeof page === 'number' ? STEPS[page] : undefined;
  const next = () => {
    if (at === PAGES.length - 1) return finish();
    // The age is asked once. Settings can ask again.
    setAt(page === 'opening' && !needsAge(age) ? WHO_PAGE : at + 1);
  };
  const aged = () => (short && !needsCrowd(crowd.get(), adult.get()) ? finish() : setAt(WHO_PAGE));
  const skip = () => {
    if (asked) return finish();
    setShort(true);
    setAt(needsAge(age) ? AGE : WHO_PAGE);
  };

  const top = insets.top + space.sm + TARGET;
  const room = height - top - insets.bottom - PANEL - space.xxl;
  const cap = Math.min((column / widthOf('EEWA')) * CAP_HEIGHT, 208 * CAP_HEIGHT, Math.max(room, 110) / LOGO_HEIGHT);

  return (
    <View role="main" style={styles.screen}>
      {page === 'opening' ? null : <Fade hue={step?.hue ?? (page === 'who' || page === 'age' ? 'sky' : 'sun')} />}
      <InFront>
        {step ? (
          <ScrollView key={at} contentContainerStyle={[styles.scroll, { paddingTop: top, paddingBottom: insets.bottom + space.xxl }]}>
            <View style={[styles.column, sideways ? styles.beside : { width: column }]}>
              <View style={styles.art}>
                <Rings size={Math.min(300, column * 0.8, height * 0.4)} />
                <Sticker name={step.art} alive area={Math.min(196, column * 0.52, height * 0.28)} />
              </View>
              <View style={[styles.words, { width: column }]}>
                <View style={styles.text}>
                  <Big lines={step.title} size={sizeFor(step.title, column, height < 640 ? 56 : 76)} align="center" level={1} />
                  <Copy size="lead" center>
                    {step.text}
                  </Copy>
                </View>
                <View style={styles.actions}>
                  <Dots at={at - 3} />
                  <Pill label={step.next} onPress={next} />
                </View>
              </View>
            </View>
          </ScrollView>
        ) : page === 'age' || page === 'who' || page === 'try' ? (
          <ScrollView key={at} keyboardShouldPersistTaps="handled" automaticallyAdjustKeyboardInsets contentContainerStyle={[styles.scroll, { paddingTop: top, paddingBottom: insets.bottom + space.xxl }]}>
            {page === 'age' ? (
              <View style={[styles.ask, { width: column }]}>
                <Age column={column} big={height < 640 ? 56 : 84} onNext={aged} />
              </View>
            ) : page === 'who' ? (
              <View style={[styles.ask, { width: sideways ? Math.min(720, width - EDGE * 2) : column }]}>
                <View style={styles.text}>
                  <Big lines={sideways ? [WHO.join(' ')] : WHO} size={sizeFor(WHO, column, height < 640 ? 56 : 84)} align="center" level={1} />
                  <Copy size="lead" center>
                    This decides which cards come up. You can change it on the road.
                  </Copy>
                </View>
                <CrowdChoice beside={sideways} onPick={short ? finish : next} />
              </View>
            ) : (
              <View style={[styles.ask, { width: column }]}>
                <NodGame onNext={next} />
                <Dots at={at - 3} />
              </View>
            )}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={[styles.scroll, { paddingTop: top, paddingBottom: insets.bottom + space.xxl }]}>
            <View style={styles.logo}>
              <Opening cap={cap} width={Math.min(width, PAGE)} sky={height} />
            </View>
            <Animated.View style={[styles.actions, { width: column, minHeight: PANEL }, !still && arrive]}>
              <Copy size="title" weight="heavy" center>
                Forehead charades about Namibia
              </Copy>
              <Copy size="lead" center>
                This is Tok, a toktokkie beetle. Tok taps when your time runs out.
              </Copy>
              <Pill label="Next" onPress={next} />
            </Animated.View>
          </ScrollView>
        )}
        {page === 'age' || (page === 'who' && !asked) ? null : (
          <View style={[styles.skip, { top: insets.top + space.sm, right: Math.max(insets.right, EDGE) }]}>
            <TextButton label="Skip" aria-label="Skip to the road" onPress={skip} />
          </View>
        )}
      </InFront>
    </View>
  );
}

const WHO = ['Who is', 'playing'];

const Dots = ({ at }: { at: number }) => {
  const styles = useStyles();
  return (
  <View role="img" accessible aria-label={`Step ${at + 1} of ${LESSONS.length}`} style={styles.dots}>
    {LESSONS.map((lesson, i) => (
      <View key={lesson} style={[styles.dot, i === at && styles.dotOn]} />
    ))}
  </View>
);
};

const useStyles = themed((color) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.sun, overflow: 'hidden' },
  scroll: { flexGrow: 1, alignItems: 'center', justifyContent: 'space-between' },
  column: { flexGrow: 1, gap: space.lg },
  beside: { flexDirection: 'row', alignItems: 'center', gap: space.vast },
  ask: { flexGrow: 1, justifyContent: 'center', gap: space.xxl },
  words: { gap: space.lg },
  logo: { flexGrow: 1, justifyContent: 'center' },
  art: { flexGrow: 1, minWidth: 200, minHeight: 170, alignItems: 'center', justifyContent: 'center' },
  text: { gap: space.lg },
  actions: { gap: space.md, justifyContent: 'flex-end' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: space.sm, paddingVertical: space.sm },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.ink, opacity: 0.25 },
  dotOn: { width: 28, opacity: 1 },
  skip: { position: 'absolute', zIndex: 1 },
}));

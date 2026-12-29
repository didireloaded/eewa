import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { TiltPractice } from './tilt-practice.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { sizeFor } from '@/game/fit.ts';
import { useColumn } from '@/lib/room.ts';
import type { ArtName } from '@/theme/art.ts';
import { space } from '@/theme/tokens.ts';

type Part = { art: ArtName; area: number; lean: number; title: readonly string[]; text: string };

const PARTS: readonly Part[] = [
  {
    art: 'whistle',
    area: 128,
    lean: -6,
    title: ['Ten seconds', 'to go'],
    text: 'Tok taps them out, faster and faster. Tok is a toktokkie, a desert beetle that taps the ground to call the others. Then the whistle goes.',
  },
  {
    art: 'medal',
    area: 124,
    lean: 6,
    title: ['No changing', 'your mind'],
    text: 'After the round you see every word, with a line about the ones not everybody knows. What was right stays right, and passed stays passed.',
  },
  {
    art: 'combi',
    area: 140,
    lean: -3,
    title: ['Mix your', 'own trip'],
    text: 'Tap the plus beside a few stops, then press play in the middle of the dock. The words come from all of them.',
  },
];

const TITLE = ['How to', 'play'];
const ART = 132;

export function RulesScreen() {
  const column = useColumn();
  const size = sizeFor(PARTS.flatMap((part) => part.title), column - ART - space.xl, 36);
  return (
    <Page hue="leaf" docked gap={space.giant}>
      <View style={styles.head}>
        <Big lines={TITLE} size={sizeFor(TITLE, column, 104)} level={1} />
        <View style={styles.first}>
          <Copy size="lead" style={styles.text}>
            One of you holds the phone on your forehead, screen facing out. Everybody else acts the word, hums it or describes it. Saying part of it or spelling it does not count.
          </Copy>
          <Sticker name="tok-phone" alive height={Math.min(212, column * 0.6)} style={styles.tok} />
        </View>
      </View>
      <TiltPractice />
      {PARTS.map((part, i) => (
        <View key={part.art} style={[styles.part, i % 2 === 1 && styles.flip]}>
          <View style={styles.art}>
            <Sticker name={part.art} alive area={part.area} lean={part.lean} />
          </View>
          <View style={styles.text}>
            <Big lines={part.title} size={size} level={2} />
            <Copy>{part.text}</Copy>
          </View>
        </View>
      ))}
      <View style={styles.actions}>
        <Pill label="Set up teams" icon="trophy" onPress={() => router.navigate('/teams')} />
        <Pill label="Change how far to tilt" tone="paper" icon="sliders" onPress={() => router.navigate('/settings')} />
        {/* Replace, so that leaving the opening never has to go back: a slow browser does that late and ends here. */}
        <TextButton label="Watch the opening again" onPress={() => router.replace('/welcome')} />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.xxl, gap: space.xl },
  first: { flexDirection: 'row', alignItems: 'flex-end', gap: space.md },
  tok: { marginTop: -56, marginRight: -4 },
  part: { flexDirection: 'row', alignItems: 'center', gap: space.xl },
  flip: { flexDirection: 'row-reverse' },
  art: { width: ART, alignItems: 'center' },
  text: { flex: 1, gap: space.md },
  actions: { gap: space.sm },
});

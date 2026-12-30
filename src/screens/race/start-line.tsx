import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { toTeams } from './to-teams.ts';
import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { CROWDS } from '@/components/crowd-choice.tsx';
import { Page } from '@/components/page.tsx';
import { Press } from '@/components/press.tsx';
import { Rings } from '@/components/rings.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { TopBar } from '@/components/top-bar.tsx';
import { sizeFor } from '@/game/fit.ts';
import { TEAM_IDS, TEAM_NAMES, type TeamId } from '@/game/match.ts';
import { newRace } from '@/game/race.ts';
import { TURN_SECONDS } from '@/game/seats.ts';
import { buzz } from '@/lib/buzz.ts';
import { useColumn } from '@/lib/room.ts';
import { useCrowd } from '@/state/crowd.ts';
import { setRace } from '@/state/race.ts';
import { useStore } from '@/state/store.ts';
import { lineup } from '@/state/teams.ts';
import { themed, useColor } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

const TITLE = ['Two', 'combis'];

/** How it is played, and which two animals drive. */
export function StartLine() {
  const styles = useStyles();
  const color = useColor();
  const { playing, names } = useStore(lineup);
  const who = CROWDS[useCrowd()];
  const column = useColumn();
  const [pair, setPair] = useState<readonly [TeamId, TeamId]>([playing[0] ?? 'oryx', playing[1] ?? 'flamingo']);
  const nameOf = (id: TeamId) => names[id].trim() || TEAM_NAMES[id];
  const size = sizeFor(TITLE, column * 0.5, 104);
  const scale = Math.min(1, column / 350);

  const swap = (side: 0 | 1) => {
    buzz.tap();
    const other = pair[side === 0 ? 1 : 0];
    const free = TEAM_IDS.filter((id) => id !== other);
    const next = free[(free.indexOf(pair[side]) + 1) % free.length] ?? pair[side];
    setPair(side === 0 ? [next, other] : [other, next]);
  };

  return (
    <Page hue="sky">
      <TopBar label="Back to Teams" onBack={toTeams} />
      <View style={styles.head}>
        <Big lines={TITLE} size={size} level={1} style={styles.title} />
        <View style={styles.art}>
          <Rings size={230} />
          <Sticker name="combi" alive area={106 * scale} style={styles.back} />
          <Sticker name="combi" alive area={132 * scale} style={styles.front} />
        </View>
      </View>
      <Copy size="title" weight="heavy">
        Race the other team down the B1. First combi in Noordoewer wins.
      </Copy>
      <SaveNotice />
      <View style={styles.pair}>
        {pair.map((id, i) => (
          <Press key={i} role="button" aria-label={`${nameOf(id)} drives ${i === 0 ? 'first' : 'second'}. Change the animal`} onPress={() => swap(i === 0 ? 0 : 1)} frame={styles.half} style={styles.team}>
            <Sticker name={id} alive area={84} />
            <Copy size="lead" weight="heavy" center numberOfLines={1}>
              {nameOf(id)}
            </Copy>
            <Copy size="small" center tone={color.inkSoft}>
              {i === 0 ? 'Drives first' : 'Drives second'}
            </Copy>
          </Press>
        ))}
      </View>
      <Copy center>Tap a team to change its animal. Names can be changed on the Teams page.</Copy>
      <Pill
        label="To the start line"
        onPress={() => {
          const [a, b] = pair;
          setRace(newRace([{ id: a, name: nameOf(a) }, { id: b, name: nameOf(b) }]));
        }}
      />
      <View style={styles.rules}>
        <Rule title="Six passengers, one phone">One player looks at the phone and describes six words, in any order. The word itself may not be said. You have {String(TURN_SECONDS)} seconds.</Rule>
        <Rule title="Every word is a stop">Swipe a word left when your team has it. That passenger jumps out and your combi drives one stop.</Rule>
        <Rule title="Wrong stays wrong">Swipe a word right when they cannot get it. You hear the difference, and your combi stays where it is. A mistake? Tap the word to bring it back.</Rule>
        <Rule title="The other team listens">They are the judge. If you say the word, it is wrong.</Rule>
        <Rule title="One roadblock each">Once in the race you can stop the other team from talking. Then they act out the whole turn.</Rule>
      </View>
      <Copy center>
        Cards for {who.title}. You can change that on the road.
      </Copy>
    </Page>
  );
}

function Rule({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 2 }}>
      <Copy size="lead" weight="heavy">
        {title}
      </Copy>
      <Copy>{children}</Copy>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  head: { minHeight: 200, justifyContent: 'center' },
  title: { zIndex: 1 },
  art: { position: 'absolute', right: 0, top: 0, bottom: 0, width: '46%' },
  back: { position: 'absolute', right: 0, top: 4 },
  front: { position: 'absolute', right: 12, bottom: 0 },
  pair: { flexDirection: 'row', gap: space.sm },
  half: { flex: 1, borderRadius: radius.card },
  team: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: space.xs, minHeight: 160, padding: space.lg, borderRadius: radius.card, backgroundColor: color.paper },
  rules: { gap: space.lg, padding: space.xl, borderRadius: radius.card, backgroundColor: color.paper },
}));

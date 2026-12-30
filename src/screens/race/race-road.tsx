import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { RaceMap } from './race-map.tsx';
import { toTeams } from './to-teams.ts';
import { SipCard } from '../sip-card.tsx';
import { Ask } from '@/components/ask.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Status, useSpoken } from '@/components/status.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { TopBar } from '@/components/top-bar.tsx';
import { TOWNS } from '@/data/towns.ts';
import { fitWord } from '@/game/fit.ts';
import { LEGS, racerUp, racerWaiting, rematch, toggleBlock, winner, type Race } from '@/game/race.ts';
import { buzz } from '@/lib/buzz.ts';
import { holdUpright } from '@/lib/turn.ts';
import { useColumn } from '@/lib/room.ts';
import { beginTurn, drove, race as saved, setRace } from '@/state/race.ts';
import { dealTeamSip, sip } from '@/state/sips.ts';
import { useStore } from '@/state/store.ts';
import { themed, useColor } from '@/theme/look.ts';
import { EDGE, radius, space } from '@/theme/tokens.ts';

const stops = (n: number) => `${n} ${n === 1 ? 'stop' : 'stops'}`;

/** Between two turns: who drove where, and whose turn it is. */
export function RaceRoad({ race }: { race: Race }) {
  const styles = useStyles();
  const color = useColor();
  const column = useColumn();
  const last = useStore(drove);
  const drink = useStore(sip);
  const [asking, setAsking] = useState(false);
  const [empty, setEmpty] = useState(false);
  const up = racerUp(race);
  const waiting = racerWaiting(race);
  const won = winner(race);
  const driver = race.teams.find((t) => t.id === last?.id);
  const went = last ? last.to - last.from : 0;

  const title = won ? `${won.name} wins` : driver ? (went > 0 ? `${stops(went)} south` : 'Nobody out') : `${up.name} ${race.played === 0 ? 'starts' : 'is up'}`;
  const { lines, size } = fitWord(title, column - (won ? 132 : 0), 96, 76, driver && !won ? 1 : 2);
  const said = won
    ? `First combi in ${TOWNS[LEGS]}.`
    : driver && last
      ? `${last.right} right, ${last.wrong} wrong. ${driver.name} ${went > 0 ? `drove to ${TOWNS[driver.at]}` : `stays in ${TOWNS[driver.at]}`}.`
      : race.played === 0
        ? `Both combis stand in ${TOWNS[0]}.`
        : 'Your race is where you left it.';
  useSpoken(`${title}. ${said}`);

  useEffect(() => void holdUpright(), []);

  return (
    <Page hue={won ? 'sun' : 'sky'} gap={space.lg}>
      <TopBar label="Back to Teams" onBack={toTeams} />
      <View style={styles.head}>
        <View style={styles.grow}>
          <Big lines={lines} size={size} level={1} label={title} />
          <Copy size="lead" weight="strong" style={styles.said}>
            {said}
          </Copy>
        </View>
        {won ? <Sticker name={won.id} alive area={104} /> : null}
      </View>
      <SaveNotice />
      <View style={styles.map}>
        <RaceMap race={race} drove={last} width={column + EDGE * 2} />
      </View>

      {won ? (
        <View style={styles.actions}>
          <Pill label="Race again" icon="again" onPress={() => setRace(rematch(race))} />
          <Pill label="Other teams" tone="paper" onPress={() => setRace(null)} />
        </View>
      ) : (
        <View style={styles.actions}>
          <View style={styles.next}>
            <Sticker name={up.id} area={52} />
            <Copy size="lead" weight="heavy" style={styles.grow}>
              {up.name}, one of you takes the phone. Nobody else looks.
            </Copy>
          </View>
          <Pill label="Show the passengers" icon="play" onPress={() => setEmpty(!beginTurn())} />
          {empty ? <Status weight="heavy">There are no words left to show. Let some come back in Settings.</Status> : null}
          {waiting.block || race.blocked ? (
            <Pill
              label={race.blocked ? 'Take the roadblock down' : `${waiting.name}: put up a roadblock`}
              tone="paper"
              onPress={() => {
                buzz.tap();
                saved.set((r) => r && toggleBlock(r));
              }}
            />
          ) : null}
          {race.blocked ? (
            <Status weight="heavy" center>{`Roadblock. ${up.name} may not talk this turn, only act.`}</Status>
          ) : waiting.block ? (
            <Copy center>One in the whole race. {up.name} then has to act this turn, without a word.</Copy>
          ) : null}
        </View>
      )}

      {drink ? <SipCard sip={drink} onAnother={() => dealTeamSip(drink.who)} /> : null}

      <View role="list" aria-label="Where they are" style={styles.card}>
        {race.teams.map((team, i) => (
          <View key={team.id} role="listitem" accessible aria-label={`${team.name}, ${TOWNS[team.at]}, ${stops(LEGS - team.at)} to go`} style={[styles.row, i > 0 && styles.line]}>
            <View style={styles.animal}>
              <Sticker name={team.id} area={44} />
            </View>
            <View style={styles.grow}>
              <Copy size="lead" weight="heavy" numberOfLines={1}>
                {team.name}
              </Copy>
              <Copy tone={color.inkSoft}>{TOWNS[team.at]}</Copy>
            </View>
            <Copy weight="heavy">{team.at === LEGS ? 'Arrived' : `${LEGS - team.at} to go`}</Copy>
          </View>
        ))}
      </View>

      {won ? null : <TextButton label="End this race" onPress={() => setAsking(true)} />}
      <Ask
        open={asking}
        title={['End this', 'race']}
        text="Both combis go back to Oshikango."
        yes="End the race"
        no="Race on"
        onYes={() => {
          setAsking(false);
          setRace(null);
        }}
        onNo={() => setAsking(false)}
      />
    </Page>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: space.sm },
  grow: { flex: 1 },
  said: { marginTop: space.md },
  // The road runs from one side of the screen to the other.
  map: { marginHorizontal: -EDGE },
  actions: { gap: space.sm },
  next: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 56 },
  card: { backgroundColor: color.paper, borderRadius: radius.card, paddingHorizontal: space.lg, paddingVertical: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingVertical: space.xs },
  line: { borderTopWidth: 1, borderTopColor: color.mist },
  animal: { width: 52, alignItems: 'center' },
}));

import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { RaceDoor } from './race/race-door.tsx';
import { ShareResult } from './result-card.tsx';
import { Ask } from '@/components/ask.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton, TextButton } from '@/components/buttons.tsx';
import { Choice } from '@/components/choice.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { Press } from '@/components/press.tsx';
import { Rings } from '@/components/rings.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Status } from '@/components/status.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord, sizeFor } from '@/game/fit.ts';
import { DECIDER_SECONDS, deciderScore, isFinished, leaders, MAX_TEAM_NAME, MAX_TEAMS, newMatch, ranked, rematch, ROUND_CHOICES, startDecider, TEAM_IDS, TEAM_NAMES, teamUp, total, turnName, type Match, type TeamId } from '@/game/match.ts';
import { buzz } from '@/lib/buzz.ts';
import { useColumn, useShort } from '@/lib/room.ts';
import { useShelf } from '@/state/crowd.ts';
import { play } from '@/state/go.ts';
import { playable } from '@/state/library.ts';
import { plan } from '@/state/live.ts';
import { ownDecks } from '@/state/own-decks.ts';
import { useStore } from '@/state/store.ts';
import { lineup, match } from '@/state/teams.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import { useColor, themed } from '@/theme/look.ts';
import { font, radius, space, TARGET, TEXT_LIMIT } from '@/theme/tokens.ts';

export function TeamsScreen() {
  const game = useStore(match);
  return (
    <Page hue="sky" docked>
      {game ? isFinished(game) ? <Final game={game} /> : <Halfway game={game} /> : <Lineup />}
      <RaceDoor />
    </Page>
  );
}

function Lineup() {
  const styles = useStyles();
  const color = useColor();
  const { playing, names, rounds } = useStore(lineup);
  const title = ['Who plays'];
  const size = sizeFor(title, useColumn(), 112);
  const short = useShort();
  const [note, setNote] = useState('');
  const [naming, setNaming] = useState<TeamId | null>(null);
  const nameOf = (id: TeamId) => names[id].trim() || TEAM_NAMES[id];

  const change = (next: readonly TeamId[]) => {
    if (next.length < 2) return setNote('It takes two teams to have a winner. Add another one first');
    if (next.length > MAX_TEAMS) return setNote(`${MAX_TEAMS} teams is the most. Take one out first`);
    buzz.tap();
    setNote('');
    lineup.set((l) => ({ ...l, playing: next }));
  };

  const start = () => {
    match.set(newMatch(playing.map((id) => ({ id, name: nameOf(id) })), rounds));
    router.navigate('/');
  };

  return (
    <>
      <Big lines={title} size={size} level={1} style={styles.head} />
      <SaveNotice />
      <View style={styles.teams}>
        {playing.map((id) => (
          <View key={id} style={[styles.team, short && styles.teamShort]}>
            <View style={[styles.field, naming === id && styles.fieldNow]}>
              <TextInput
                aria-label={`Name of the ${TEAM_NAMES[id]} team`}
                value={names[id]}
                onChangeText={(name) => lineup.set((l) => ({ ...l, names: { ...l.names, [id]: name } }))}
                onFocus={() => setNaming(id)}
                onBlur={() => setNaming(null)}
                selectTextOnFocus
                maxFontSizeMultiplier={TEXT_LIMIT}
                maxLength={MAX_TEAM_NAME}
                autoCorrect={false}
                returnKeyType="done"
                placeholder={TEAM_NAMES[id]}
                placeholderTextColor={color.mute}
                style={styles.input}
              />
              <RoundButton icon="close" label={`Take ${nameOf(id)} out`} onPress={() => change(playing.filter((t) => t !== id))} />
            </View>
            <View pointerEvents="none" style={styles.animal}>
              <Sticker name={id} alive area={short ? 68 : 80} />
            </View>
          </View>
        ))}
      </View>
      <View style={styles.more}>
        <Copy size="lead" weight="heavy">
          Add a team
        </Copy>
        <View style={styles.herd}>
          {TEAM_IDS.filter((id) => !playing.includes(id)).map((id) => (
            <Press key={id} role="button" aria-label={`Add ${nameOf(id)}`} onPress={() => change([...playing, id])} frame={styles.cell} style={styles.pick}>
              <View style={styles.spot}>
                <Sticker name={id} area={52} />
              </View>
              <Copy size="small" weight="strong" center numberOfLines={1} maxFontSizeMultiplier={1.3}>
                {nameOf(id)}
              </Copy>
            </Press>
          ))}
        </View>
      </View>
      {note ? (
        <Status weight="heavy">
          {note}
        </Status>
      ) : null}
      <View style={styles.rounds}>
        <Copy size="lead" weight="heavy">
          Turns each
        </Copy>
        <Choice
          label="Turns for each team"
          options={ROUND_CHOICES}
          value={rounds}
          onChange={(value) => lineup.set((l) => ({ ...l, rounds: value }))}
          name={(n) => `${n} ${n === 1 ? 'turn' : 'turns'}`}
          render={(n, on) => (
            <View style={[styles.turns, on && styles.turnsOn]}>
              <Big lines={[String(n)]} size={22} tone={on ? color.paper : color.ink} align="center" hidden />
            </View>
          )}
        />
      </View>
      <Pill label={`Start with ${nameOf(playing[0] ?? 'oryx')}`} onPress={start} />
    </>
  );
}

function Halfway({ game }: { game: Match }) {
  const styles = useStyles();
  const [asking, setAsking] = useState(false);
  // One of them may have been deleted since.
  const last = playable(useStore(plan)?.decks.map((d) => d.id) ?? [], useStore(ownDecks), useShelf());
  const column = useColumn();
  const team = teamUp(game);
  if (!team) return null;
  const { lines, size } = fitWord(team.name, column - 168, 150, 80, 2);
  const again = last.length > 1 ? 'the same mix' : last[0]?.name;

  return (
    <>
      <View style={styles.up}>
        <View style={styles.upText}>
          <Big lines={[...lines, 'is up']} size={size} level={1} label={`${team.name} is up`} />
          <Copy size="lead" weight="heavy">
            {turnName(game)}
          </Copy>
        </View>
        <View style={styles.upArt}>
          <Rings size={232} />
          <Sticker name={team.id} alive area={158} />
        </View>
      </View>
      <View style={styles.actions}>
        {again ? <Pill label={`Play ${again} again`} icon="play" onPress={() => play(last.map((d) => d.id))} /> : null}
        <Pill label="Pick a stop" tone={again ? 'paper' : 'ink'} onPress={() => router.navigate('/')} />
      </View>
      <Scores game={game} />
      <TextButton label="End this match" onPress={() => setAsking(true)} />
      <Ask
        open={asking}
        title={['End this', 'match']}
        text="The scores so far will be cleared. The teams stay ready for next time."
        yes="End the match"
        no="Play on"
        onYes={() => {
          match.set(null);
          setAsking(false);
        }}
        onNo={() => setAsking(false)}
      />
    </>
  );
}

function Final({ game }: { game: Match }) {
  const styles = useStyles();
  const best = leaders(game);
  const column = useColumn();
  const single = best.length === 1 ? best[0] : undefined;
  const { lines, size } = single ? fitWord(single.name, column, 112, 112, 1) : { lines: ['It is a'], size: 88 };
  // The winner stands beside the second line. Two teams that draw stand next to
  // each other there, more of them in two rows.
  const room = Math.min(190, column * 0.43);
  const crowd = best.length > 2;
  const area = room * (single ? 1 : best.length > 4 ? 0.33 : crowd ? 0.46 : 0.62);

  return (
    <>
      <View style={styles.won}>
        <Big lines={[...lines, single ? 'wins' : 'draw']} size={size} level={1} label={single ? `${single.name} wins` : 'It is a draw'} style={styles.over} />
        <View style={[styles.podium, crowd && styles.crowd, { width: room, height: room * 1.1, marginTop: -size * CAP_HEIGHT }]}>
          <Rings size={room * 1.6} />
          {best.map((team, i) => (
            <Sticker key={team.id} alive name={team.id} area={area} lean={(i % 2 === 0 ? -1 : 1) * (single ? 0 : 5)} style={i > 0 && !crowd && styles.beside} />
          ))}
        </View>
      </View>
      <Scores game={game} />
      {single ? null : (
        <View style={styles.tie}>
          <Pill label="Play the tie-breaker" icon="play" onPress={() => match.set(startDecider(game))} />
          <Copy center>One more turn of {DECIDER_SECONDS} seconds for each team in the lead.</Copy>
        </View>
      )}
      <ShareResult game={game} />
      <View style={styles.after}>
        <Pill
          label="Rematch"
          tone={single ? 'ink' : 'paper'}
          icon="again"
          frame={styles.grow}
          onPress={() => {
            match.set(rematch(game));
            router.navigate('/');
          }}
        />
        <Pill label="New teams" tone="paper" frame={styles.grow} onPress={() => match.set(null)} />
      </View>
    </>
  );
}

function Scores({ game }: { game: Match }) {
  const styles = useStyles();
  const color = useColor();
  const up = teamUp(game)?.id;
  // While a match runs the order of play stays put. Once it is over, best first.
  const teams = up ? game.teams : ranked(game);
  return (
    <View role="list" aria-label="Scores" style={styles.scores}>
      {teams.map((team, i) => {
        const extra = deciderScore(game, team.id);
        const turns = [game.rounds > 1 && (team.scores.join(' + ') || 'No turns yet'), extra !== undefined && `Tie-breaker ${extra}`].filter(Boolean).join(', ');
        return (
          <View
            key={team.id}
            role="listitem"
            accessible
            aria-label={`${team.name}, ${total(team)} points${team.scores.length > 0 ? `, turns ${team.scores.join(', ')}` : ''}${extra === undefined ? '' : `, tie-breaker ${extra}`}`}
            style={[styles.score, i > 0 && styles.line]}
          >
            <View style={styles.badge}>
              <Sticker name={team.id} area={44} />
            </View>
            <View style={styles.grow}>
              <Copy size="lead" weight="heavy" numberOfLines={1}>
                {team.name}
              </Copy>
              {turns ? (
                <Copy tone={color.inkSoft} style={styles.figures}>
                  {turns}
                </Copy>
              ) : null}
            </View>
            <Big lines={[String(total(team))]} size={40} hidden />
          </View>
        );
      })}
    </View>
  );
}

const ANIMAL = 84;

const useStyles = themed((color) => StyleSheet.create({
  head: { paddingTop: space.xxl, paddingBottom: space.xs },
  grow: { flex: 1 },
  teams: { gap: space.sm },
  team: { height: ANIMAL, justifyContent: 'center' },
  teamShort: { height: 70 },
  animal: { position: 'absolute', left: 0, top: 0, bottom: 0, width: ANIMAL, alignItems: 'center', justifyContent: 'center' },
  more: { gap: space.md },
  herd: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space.md },
  cell: { width: '25%', borderRadius: radius.field },
  pick: { alignItems: 'center', gap: space.xs },
  spot: { width: 68, height: 68, borderRadius: 34, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  field: { marginLeft: ANIMAL / 2, minHeight: 64, paddingLeft: ANIMAL / 2 + space.md, paddingRight: space.sm, flexDirection: 'row', alignItems: 'center', borderRadius: radius.card, borderWidth: 3, borderColor: 'transparent', backgroundColor: color.paper },
  fieldNow: { borderColor: color.ink },
  input: { flex: 1, minWidth: 0, height: 58, outlineWidth: 0, fontFamily: font.heavy, fontSize: 20, color: color.ink },
  rounds: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: space.sm },
  turns: { width: TARGET, height: TARGET, borderRadius: TARGET / 2, backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  turnsOn: { backgroundColor: color.ink },
  up: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.xxl, minHeight: 236 },
  upText: { flex: 1, gap: space.lg, zIndex: 1 },
  upArt: { width: 160, height: 200, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: space.sm },
  tie: { gap: space.sm },
  after: { flexDirection: 'row', gap: space.sm },
  won: { paddingTop: space.xxl },
  over: { zIndex: 1 },
  podium: { alignSelf: 'flex-end', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  crowd: { flexWrap: 'wrap', alignContent: 'center' },
  beside: { marginLeft: -16 },
  scores: { backgroundColor: color.paper, borderRadius: radius.card, paddingHorizontal: space.lg, paddingVertical: space.xs },
  score: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 60, paddingVertical: space.xs },
  line: { borderTopWidth: 1, borderTopColor: color.mist },
  badge: { width: 52, alignItems: 'center' },
  figures: { fontVariant: ['tabular-nums'] },
}));

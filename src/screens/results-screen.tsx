import { Redirect, router } from 'expo-router';
import { useEffect } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { SipCard } from './sip-card.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Icon } from '@/components/icon.tsx';
import { Page } from '@/components/page.tsx';
import { Rings } from '@/components/rings.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { addScore, isFinished, teamUp, turnName } from '@/game/match.ts';
import { score, type Entry, type Round } from '@/game/round.ts';
import { buzz } from '@/lib/buzz.ts';
import { useSideways } from '@/lib/room.ts';
import { hidden, toggleHidden } from '@/state/crowd.ts';
import { closeRound, live, plan, setPlan } from '@/state/live.ts';
import { sip } from '@/state/sips.ts';
import { useStore } from '@/state/store.ts';
import { match } from '@/state/teams.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

export function ResultsScreen() {
  const round = useStore(live);
  // Leaving by any road, the back button included, still hands the team its points.
  useEffect(() => () => closeRound(), []);
  return round?.phase === 'over' ? <Results round={round} /> : <Redirect href="/" />;
}

function Results({ round }: { round: Round }) {
  const styles = useStyles();
  const chosen = useStore(plan);
  const game = useStore(match);
  const drink = useStore(sip);
  const team = game && teamUp(game);
  const points = score(round);
  const after = game && addScore(game, points);
  const next = after && teamUp(after);
  const passed = round.entries.filter((e) => e.verdict === 'pass').length;
  const hue = chosen?.decks[0]?.hue ?? 'sun';
  // Straight after a round the phone is still on its side. The next round has to be in reach there too.
  const low = useSideways();
  const share = low && styles.grow;

  const again = () => {
    const ids = chosen?.decks.map((d) => d.id) ?? [];
    closeRound();
    router.replace(setPlan(ids) ? '/play' : '/');
  };
  const leave = (to: '/' | '/teams') => {
    closeRound();
    // A slow browser goes back late, and would then end on the road instead of on Teams.
    if (Platform.OS === 'web' && to === '/teams') router.replace(to);
    else router.dismissTo(to);
  };

  return (
    <Page hue={hue} gap={space.xl}>
      <View style={[styles.head, low && styles.headLow]}>
        <View style={[styles.number, low && styles.numberLow]}>
          <Big lines={[String(points)]} size={low ? 148 : 208} level={1} label={`${points} right`} />
          <View>
            <Big lines={['right']} size={56} hidden />
            <Copy size="lead" weight="strong" style={styles.passed}>
              {passed === 0 ? 'None passed' : `${passed} passed`}
            </Copy>
          </View>
        </View>
        <View style={[styles.art, low && styles.artLow]}>
          <Rings size={low ? 172 : 236} />
          <Sticker alive name={points > 0 ? 'tok-cheer' : 'tok-nope'} area={low ? 116 : 164} lean={4} />
        </View>
      </View>

      {game && team ? (
        <View style={styles.team}>
          <Sticker name={team.id} area={44} />
          <Copy size="lead" weight="heavy" style={styles.grow} numberOfLines={2}>
            {team.name}: {turnName(game)}
          </Copy>
        </View>
      ) : null}

      <View style={[styles.actions, low && styles.actionsLow]}>
        {after && isFinished(after) ? (
          <Pill label="See who won" frame={share} onPress={() => leave('/teams')} />
        ) : next ? (
          <>
            <Pill label={`${next.name} is next`} icon="play" frame={share} onPress={again} />
            <Pill label="Pick another stop first" tone="paper" frame={share} onPress={() => leave('/')} />
          </>
        ) : (
          <>
            <Pill label="Play again" icon="play" frame={share} onPress={again} />
            <Pill label="Back to the road" tone="paper" frame={share} onPress={() => leave('/')} />
          </>
        )}
      </View>

      {drink ? <SipCard sip={drink} /> : null}

      <View style={styles.words}>
        <Copy weight="strong">The crossed-out eye keeps a word away for good.</Copy>
        <View style={styles.list}>
          {round.entries.map((entry, i) => (
            <Row key={`${entry.deckId}/${entry.word.id}`} entry={entry} first={i === 0} stopped={round.ending === 'stopped'} />
          ))}
        </View>
      </View>
    </Page>
  );
}

/** Words somebody wrote are taken out in their own deck, so only the app's words can be put away. */
const isOwn = (entry: Entry) => entry.deckId.startsWith('own-');

type RowProps = { entry: Entry; first: boolean; stopped: boolean };

function Row({ entry, first, stopped }: RowProps) {
  const styles = useStyles();
  const color = useColor();
  const { word, verdict } = entry;
  const away = useStore(hidden).includes(word.id);
  const right = verdict === 'right';
  const said = right ? 'Right' : verdict === 'pass' ? 'Passed' : stopped ? 'Cut short' : 'Time ran out';
  return (
    <View style={[styles.row, !first && styles.line]}>
      <View accessible aria-label={[word.text, word.meaning, said].filter(Boolean).join('. ')} role="img" style={styles.word}>
        <View style={[styles.mark, right ? styles.right : verdict === 'pass' ? styles.pass : styles.none]}>
          {verdict ? <Icon name={right ? 'check' : 'up'} size={20} tone={right ? color.ink : color.paper} /> : null}
        </View>
        <View style={styles.grow}>
          <Copy size="lead" weight="heavy">
            {word.text}
          </Copy>
          {word.meaning ? <Copy tone={color.inkSoft}>{word.meaning}</Copy> : null}
          <Copy size="small" weight="strong" tone={color.inkSoft}>
            {away ? `${said}. Will not come back` : said}
          </Copy>
        </View>
      </View>
      {isOwn(entry) ? null : (
        <RoundButton
          icon={away ? 'again' : 'hide'}
          label={away ? `Let ${word.text} come back` : `Never show ${word.text} again`}
          onPress={() => {
            buzz.tap();
            toggleHidden(word.id);
          }}
        />
      )}
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: space.giant, minHeight: 252 },
  headLow: { paddingTop: 0, minHeight: 0 },
  number: { gap: space.lg, zIndex: 1 },
  numberLow: { flexDirection: 'row', alignItems: 'flex-end' },
  passed: { marginTop: space.md },
  art: { width: 172, height: 220, alignItems: 'center', justifyContent: 'center' },
  artLow: { height: 148 },
  team: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  actions: { gap: space.sm },
  actionsLow: { flexDirection: 'row' },
  words: { gap: space.md, paddingTop: space.md },
  list: { backgroundColor: color.paper, borderRadius: radius.card, paddingHorizontal: space.lg, paddingVertical: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  word: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingVertical: space.md },
  line: { borderTopWidth: 1, borderTopColor: color.mist },
  mark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  right: { backgroundColor: color.go },
  pass: { backgroundColor: color.ink },
  none: { borderWidth: 2, borderColor: color.mute },
}));

import { StyleSheet, View } from 'react-native';

import { Copy } from '@/components/copy.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { STOPS } from '@/data/stops.ts';
import { roundNumber, teamUp } from '@/game/match.ts';
import { useStore } from '@/state/store.ts';
import { match } from '@/state/teams.ts';
import { color, radius, space } from '@/theme/tokens.ts';

/** What to do next: pick a stop, for yourself or for the team whose turn it is. */
export function TurnCard() {
  const game = useStore(match);
  const team = game && teamUp(game);
  if (!game || !team) {
    return (
      <View style={styles.plain}>
        <Copy size="title" weight="heavy" center>
          Pick a stop on the B1
        </Copy>
        <Copy size="lead" center>
          {STOPS.length} decks of charades, border to border
        </Copy>
      </View>
    );
  }
  return (
    <View style={styles.card}>
      <Sticker name={team.id} area={48} />
      <View style={styles.text}>
        <Copy size="title" weight="heavy" numberOfLines={1}>
          {team.name} is up
        </Copy>
        <Copy tone={color.inkSoft}>
          Turn {roundNumber(game)} of {game.rounds}. Pick a stop
        </Copy>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  plain: { gap: 2 },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, height: 72, paddingHorizontal: space.lg, borderRadius: radius.card, backgroundColor: color.paper },
  text: { flex: 1 },
});

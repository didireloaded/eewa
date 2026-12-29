import { StyleSheet, View } from 'react-native';

import { Copy } from '@/components/copy.tsx';
import { Sticker } from '@/components/sticker.tsx';
import type { Crowd } from '@/data/shelf.ts';
import { teamUp, turnName } from '@/game/match.ts';
import { useStore } from '@/state/store.ts';
import { match } from '@/state/teams.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

const ABOUT: Record<Crowd, string> = { kids: 'decks of easy words', family: 'decks, border to border', adults: 'decks, border to border', dark: 'raw decks, nobody drives' };

/** What to do next: pick a stop, for yourself or for the team whose turn it is. */
export function TurnCard({ decks, who }: { decks: number; who: Crowd }) {
  const styles = useStyles();
  const color = useColor();
  const game = useStore(match);
  const team = game && teamUp(game);
  if (!game || !team) {
    return (
      <View style={styles.plain}>
        <Copy size="title" weight="heavy" center>
          Pick a stop on the B1
        </Copy>
        <Copy size="lead" center>
          {decks} {ABOUT[who]}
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
          {turnName(game)}. Pick a stop
        </Copy>
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  plain: { gap: 2 },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, height: 72, paddingHorizontal: space.lg, borderRadius: radius.card, backgroundColor: color.paper },
  text: { flex: 1 },
}));

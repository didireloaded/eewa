import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Copy } from '@/components/copy.tsx';
import { Icon } from '@/components/icon.tsx';
import { Press } from '@/components/press.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { winner } from '@/game/race.ts';
import { race } from '@/state/race.ts';
import { useStore } from '@/state/store.ts';
import { themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

/** The one way in to the second game. */
export function RaceDoor() {
  const styles = useStyles();
  const now = useStore(race);
  const text = now && !winner(now) ? `${now.teams[0].name} against ${now.teams[1].name}. Race on` : 'Another game for two teams: a race down the B1';
  return (
    <Press role="button" aria-label={`Two combis. ${text}`} onPress={() => router.navigate('/race')} frame={styles.ring} style={styles.card}>
      <Sticker name="combi" alive area={84} />
      <View style={styles.text}>
        <Big lines={['Two combis']} size={32} hidden />
        <Copy weight="strong">{text}</Copy>
      </View>
      <Icon name="next" />
    </Press>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  ring: { borderRadius: radius.card },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 104, padding: space.lg, borderRadius: radius.card, backgroundColor: color.paper },
  text: { flex: 1, gap: space.md },
}));

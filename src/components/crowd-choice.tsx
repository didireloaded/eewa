import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Big } from './big.tsx';
import { Copy } from './copy.tsx';
import { Press } from './press.tsx';
import { Sticker } from './sticker.tsx';
import type { Crowd } from '@/data/shelf.ts';
import { sizeFor } from '@/game/fit.ts';
import { buzz } from '@/lib/buzz.ts';
import { crowd } from '@/state/crowd.ts';
import { useStore } from '@/state/store.ts';
import type { ArtName } from '@/theme/art.ts';
import { color, radius, space, type Hue } from '@/theme/tokens.ts';

type Card = { id: Crowd; name: string; title: string; text: string; art: ArtName; hue: Hue };

export const CROWDS: readonly Card[] = [
  { id: 'adults', name: 'Adults 18+', title: 'Adults, 18+', text: 'Every card, the naughty ones too, and an extra stop called After dark.', art: 'disco', hue: 'coral' },
  { id: 'family', name: 'Family', title: 'Family', text: 'Only cards you could read out in front of Ouma.', art: 'cake', hue: 'leaf' },
];

/** Who the game is for. It is a choice, not a lock, and can be changed on the road. */
export function CrowdChoice({ onPick, beside = false }: { onPick: () => void; beside?: boolean }) {
  const now = useStore(crowd);
  const narrow = useWindowDimensions().width < 360;
  const size = narrow ? sizeFor([CROWDS[0]!.title], 146, 36) : 36;
  return (
    <View style={[styles.cards, beside && styles.beside]}>
      {CROWDS.map((c) => (
        <Press
          key={c.id}
          role="button"
          aria-label={`${c.title}. ${c.text}`}
          aria-pressed={now === c.id}
          onPress={() => {
            buzz.tap();
            crowd.set(c.id);
            onPick();
          }}
          frame={[styles.ring, beside && styles.half]}
          style={[styles.card, { backgroundColor: color[c.hue] }, beside && styles.half, now === c.id && styles.now]}
        >
          <View style={styles.text}>
            <Big lines={[c.title]} size={size} hidden />
            <Copy>{c.text}</Copy>
          </View>
          <View style={{ width: narrow ? 72 : 92, alignItems: 'center' }}>
            <Sticker name={c.art} alive area={narrow ? 70 : 88} />
          </View>
        </Press>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cards: { gap: space.md },
  beside: { flexDirection: 'row' },
  half: { flex: 1 },
  ring: { borderRadius: radius.card },
  card: { flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 128, paddingLeft: space.xl, paddingRight: space.md, paddingVertical: space.lg, borderRadius: radius.card, borderWidth: 4, borderColor: color.paper },
  now: { borderColor: color.ink },
  text: { flex: 1, gap: space.md },
});

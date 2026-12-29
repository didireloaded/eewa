import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Big } from './big.tsx';
import { Copy } from './copy.tsx';
import { Press } from './press.tsx';
import { Sticker } from './sticker.tsx';
import { isFor18, type Crowd } from '@/data/shelf.ts';
import { sizeFor } from '@/game/fit.ts';
import { buzz } from '@/lib/buzz.ts';
import { adult, crowd } from '@/state/crowd.ts';
import { useStore } from '@/state/store.ts';
import type { ArtName } from '@/theme/art.ts';
import { themed, useColor } from '@/theme/look.ts';
import { night, radius, space, type Hue } from '@/theme/tokens.ts';

type Card = { id: Crowd; title: string; text: string; art: ArtName; hue: Hue };

export const CROWDS: Record<Crowd, Card> = {
  kids: { id: 'kids', title: 'Kids', text: 'Short, easy words to act out.', art: 'wire-car', hue: 'sky' },
  family: { id: 'family', title: 'Family', text: 'Only cards you could read out in front of Ouma.', art: 'cake', hue: 'leaf' },
  adults: { id: 'adults', title: 'Adults', text: 'Every card on the B1, the naughty ones too.', art: 'taxi', hue: 'coral' },
  dark: { id: 'dark', title: 'After dark', text: 'Only the raw ones. Dark humour, sex jokes and sip or dare.', art: 'disco', hue: 'iris' },
};

const ALL: readonly Crowd[] = ['adults', 'dark', 'family', 'kids'];

/** Who the game is for. Somebody under 18 sees only the groups that are for them, and no word about the others. */
export function CrowdChoice({ onPick, beside = false }: { onPick: () => void; beside?: boolean }) {
  const styles = useStyles();
  const color = useColor();
  const now = useStore(crowd);
  const grown = useStore(adult) === true;
  const shown = ALL.filter((id) => grown || !isFor18(id)).map((id) => CROWDS[id]);
  const narrow = useWindowDimensions().width < 360;
  const size = narrow ? sizeFor([CROWDS.dark.title], 116, 36) : 36;
  return (
    <View style={[styles.cards, beside && styles.beside]}>
      {shown.map((c) => {
        // This card already shows what the app will look like.
        const look = c.id === 'dark' ? night : color;
        return (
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
            style={[styles.card, { backgroundColor: look[c.hue] }, now === c.id && styles.now]}
          >
            <View style={styles.text}>
              <Big lines={[c.title]} size={size} tone={look.ink} hidden />
              <Copy tone={look.ink}>{c.text}</Copy>
            </View>
            <View style={{ width: narrow ? 72 : 88, alignItems: 'center' }}>
              <Sticker name={c.art} alive area={narrow ? 66 : 80} />
            </View>
          </Press>
        );
      })}
    </View>
  );
}

const useStyles = themed((color) =>
  StyleSheet.create({
    cards: { gap: space.md },
    beside: { flexDirection: 'row', flexWrap: 'wrap' },
    half: { flexGrow: 1, flexBasis: '45%' },
    ring: { borderRadius: radius.card },
    card: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: space.sm, minHeight: 112, paddingLeft: space.xl, paddingRight: space.md, paddingVertical: space.md, borderRadius: radius.card, borderWidth: 4, borderColor: color.paper },
    now: { borderColor: color.ink },
    text: { flex: 1, gap: space.sm },
  }),
);

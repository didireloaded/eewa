import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Big } from './big.tsx';
import { RoundButton } from './buttons.tsx';
import { Cover } from './cover.tsx';
import { sizeFor } from '@/game/fit.ts';
import { themed } from '@/theme/look.ts';
import { PAGE, radius, space } from '@/theme/tokens.ts';

type Props = { open: boolean; title: string; onClose: () => void; children: ReactNode };

/** A card over the page with something to pick from. It scrolls when there is more than fits. */
export function Sheet({ open, title, onClose, children }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <Cover open={open} title={title} onClose={onClose}>
      <View style={[styles.card, { marginTop: insets.top, marginBottom: insets.bottom }]}>
        <View style={styles.head}>
          <Big lines={[title]} size={sizeFor([title], Math.min(width, PAGE) - 152, 32)} level={2} style={styles.title} />
          <RoundButton icon="close" label="Close" onPress={onClose} />
        </View>
        <ScrollView contentContainerStyle={styles.body}>{children}</ScrollView>
      </View>
    </Cover>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  card: { width: '100%', maxWidth: PAGE - 40, flexShrink: 1, backgroundColor: color.paper, borderRadius: radius.card, overflow: 'hidden', boxShadow: color.shadow },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingLeft: space.xl, paddingRight: space.md, paddingVertical: space.md },
  title: { flex: 1 },
  body: { paddingHorizontal: space.xl, paddingBottom: space.xl },
}));

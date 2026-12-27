import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets, type EdgeInsets } from 'react-native-safe-area-context';

import { useTouchBrowser } from '@/lib/pointer.ts';
import { useTextScale } from '@/lib/room.ts';
import { space } from '@/theme/tokens.ts';

export type StageSize = {
  width: number;
  height: number;
  wide: boolean;
  /** So low that the words beside a picture move closer together: a very small phone, or large text on any phone. */
  low: boolean;
  insets: EdgeInsets;
};

type Props = { ground: string; children: (stage: StageSize) => ReactNode };

/**
 * The sideways screen a round is played on. Phones turn it themselves. A phone
 * browser held upright cannot, so there the picture is turned instead.
 */
export function Stage({ ground, children }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const textScale = useTextScale();
  const turned = useTouchBrowser() && height > width;
  const wide = turned || width > height;
  const low = wide && Math.min(width, height) / textScale < 350;

  if (!turned) return <View role="main" style={[styles.fill, { backgroundColor: ground }]}>{children({ width, height, wide, low, insets })}</View>;

  const sideways = { left: insets.top, top: insets.right, right: insets.bottom, bottom: insets.left };
  return (
    <View role="main" style={[styles.fill, { backgroundColor: ground }]}>
      <View style={[styles.turned, { width: height, height: width, left: (width - height) / 2, top: (height - width) / 2 }]}>
        {children({ width: height, height: width, wide, low, insets: sideways })}
      </View>
    </View>
  );
}

/** The words beside a picture. With a large text setting they can get taller than the phone, and then they scroll. */
export function Beside({ stage, children }: { stage: StageSize; children: ReactNode }) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={stage.wide ? styles.beside : styles.below}
      contentContainerStyle={[styles.words, { gap: stage.low ? space.sm : space.lg }, !stage.wide && styles.center]}
    >
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: 'hidden' },
  beside: { flex: 1, alignSelf: 'stretch' },
  below: { flexGrow: 0, alignSelf: 'stretch' },
  words: { flexGrow: 1, justifyContent: 'center' },
  center: { alignItems: 'center' },
  turned: { position: 'absolute', transform: [{ rotate: '90deg' }] },
});

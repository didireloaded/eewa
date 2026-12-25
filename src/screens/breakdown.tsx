import type { ErrorBoundaryProps } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { color, space } from '@/theme/tokens.ts';

/** Shown if a screen crashes. Trying again starts the app over on the road, so that is what the button says. */
export function Breakdown({ retry }: ErrorBoundaryProps) {
  return (
    <View role="alert" style={styles.page}>
      <Sticker name="tyre" alive area={180} lean={6} />
      <Big lines={['Flat', 'tyre']} size={80} align="center" level={1} />
      <Copy size="lead" center style={styles.text}>
        This screen stopped working. Your decks and scores are safe.
      </Copy>
      <Pill label="Back to the road" onPress={() => void retry()} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxl, padding: space.xl, backgroundColor: color.sun },
  text: { maxWidth: 320 },
});

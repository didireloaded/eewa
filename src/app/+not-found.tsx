import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Pill } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { color, space } from '@/theme/tokens.ts';

export default function WrongTurn() {
  return (
    <View style={styles.page}>
      <Sticker name="tok-nope" alive area={200} />
      <Big lines={['Wrong', 'turn']} size={80} align="center" level={1} />
      <Copy size="lead" center style={styles.text}>
        There is nothing on this road
      </Copy>
      <Pill label="Back to the B1" onPress={() => router.replace('/')} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxl, padding: space.xl, backgroundColor: color.coral },
  text: { maxWidth: 320 },
});

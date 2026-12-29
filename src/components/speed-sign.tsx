import { StyleSheet, View } from 'react-native';

import { Big } from './big.tsx';
import { day as color } from '@/theme/tokens.ts';

/** A speed limit sign. It sets the round length, then counts it down. A real sign looks the same at night. */
export function SpeedSign({ value, size, dim }: { value: number; size: number; dim?: boolean }) {
  return (
    <View style={[styles.sign, { width: size, height: size, borderRadius: size / 2, borderWidth: Math.round(size * 0.11), borderColor: dim ? color.mute : color.alarm }]}>
      <Big lines={[String(value)]} size={size * 0.4} align="center" tone={color.ink} hidden />
    </View>
  );
}

const styles = StyleSheet.create({
  sign: { backgroundColor: color.paper, alignItems: 'center', justifyContent: 'center' },
});

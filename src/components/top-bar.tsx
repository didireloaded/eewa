import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { RoundButton } from './buttons.tsx';
import { TARGET } from '@/theme/tokens.ts';

export function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Back on the left, and at most one more thing on the right. */
export function TopBar({ label = 'Back', onBack = goBack, children }: { label?: string; onBack?: () => void; children?: ReactNode }) {
  return (
    <View style={styles.bar}>
      <RoundButton icon="back" label={label} onPress={onBack} />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ bar: { minHeight: TARGET, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' } });

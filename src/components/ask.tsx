import { useEffect, useRef } from 'react';
import { Modal, Platform, StyleSheet, View } from 'react-native';

import { Big } from './big.tsx';
import { Pill, TextButton } from './buttons.tsx';
import { Copy } from './copy.tsx';
import type { PressRef } from './press.tsx';
import { color, lift, PAGE, radius, space } from '@/theme/tokens.ts';

type Card = {
  title: readonly string[];
  text: string;
  yes: string;
  no: string;
  onYes: () => void;
  onNo: () => void;
};

/** Asked before anything that cannot be undone. */
export function Ask({ open, ...card }: Card & { open: boolean }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={card.onNo} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.shade}>
        {/* Tapping beside the card means no. It is not a button, so the keyboard skips it. */}
        <View aria-hidden onStartShouldSetResponder={() => true} onResponderRelease={card.onNo} style={StyleSheet.absoluteFill} />
        <Question {...card} />
      </View>
    </Modal>
  );
}

function Question({ title, text, yes, no, onYes, onNo }: Card) {
  // With a keyboard, Enter should not be the thing that deletes. The dialog first
  // has to note what had the focus, to give it back, so this comes just after.
  const safe = useRef<PressRef>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const timer = setTimeout(() => safe.current?.focus());
    return () => clearTimeout(timer);
  }, []);
  return (
    <View role="alertdialog" aria-modal aria-label={title.join(' ')} style={styles.card}>
      <Big lines={title} size={40} level={2} />
      <Copy size="lead">{text}</Copy>
      <View style={styles.actions}>
        <Pill label={yes} tone="alarm" onPress={onYes} />
        <TextButton ref={safe} label={no} onPress={onNo} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: 'rgba(23, 19, 31, 0.6)', justifyContent: 'center', alignItems: 'center', padding: space.xl },
  card: { width: '100%', maxWidth: PAGE - 80, backgroundColor: color.paper, borderRadius: radius.card, padding: space.xxl, gap: space.xl, ...lift },
  actions: { gap: space.sm },
});

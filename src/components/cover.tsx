import type { ReactNode } from 'react';
import { Modal, StyleSheet, View } from 'react-native';

import { space } from '@/theme/tokens.ts';

/** Lies over the page while something is asked or picked. Tapping beside the card closes it. */
export function Cover({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.shade}>
        {/* It is not a button, so the keyboard skips it. */}
        <View aria-hidden onStartShouldSetResponder={() => true} onResponderRelease={onClose} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  shade: { flex: 1, backgroundColor: 'rgba(23, 19, 31, 0.6)', justifyContent: 'center', alignItems: 'center', padding: space.xl },
});

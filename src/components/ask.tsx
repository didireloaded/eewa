import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Big } from './big.tsx';
import { Pill, TextButton } from './buttons.tsx';
import { Copy } from './copy.tsx';
import { Cover } from './cover.tsx';
import type { PressRef } from './press.tsx';
import { themed } from '@/theme/look.ts';
import { PAGE, radius, space } from '@/theme/tokens.ts';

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
    <Cover open={open} title={card.title.join(' ')} onClose={card.onNo}>
      <Question {...card} />
    </Cover>
  );
}

function Question({ title, text, yes, no, onYes, onNo }: Card) {
  const styles = useStyles();
  // With a keyboard, Enter should not be the thing that deletes. The dialog first
  // has to note what had the focus, to give it back, so this comes just after.
  const safe = useRef<PressRef>(null);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const timer = setTimeout(() => safe.current?.focus());
    return () => clearTimeout(timer);
  }, []);
  return (
    <View style={styles.card}>
      <Big lines={title} size={40} level={2} />
      <Copy size="lead">{text}</Copy>
      <View style={styles.actions}>
        <Pill label={yes} tone="alarm" onPress={onYes} />
        <TextButton ref={safe} label={no} onPress={onNo} />
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  card: { width: '100%', maxWidth: PAGE - 80, backgroundColor: color.paper, borderRadius: radius.card, padding: space.xxl, gap: space.xl, boxShadow: color.shadow },
  actions: { gap: space.sm },
}));

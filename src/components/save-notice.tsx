import { StyleSheet, View } from 'react-native';

import { Copy } from './copy.tsx';
import { saveTrouble } from '@/state/saved.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

/** Only shows when the phone refuses to save, usually because it is full. */
export function SaveNotice() {
  const styles = useStyles();
  const color = useColor();
  if (!useStore(saveTrouble)) return null;
  return (
    <View role="alert" style={styles.box}>
      <Copy weight="heavy" tone={color.paper}>
        This phone is not saving
      </Copy>
      <Copy tone={color.paper}>You can still play, but new decks and scores will be gone when you close Eewa. Freeing up some space usually fixes it.</Copy>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({ box: { backgroundColor: color.ink, borderRadius: radius.field, padding: space.lg, gap: 4 } }));

import { StyleSheet, View } from 'react-native';
import Animated, { cubicBezier } from 'react-native-reanimated';

import { Copy } from './copy.tsx';
import { Press } from './press.tsx';
import { buzz } from '@/lib/buzz.ts';
import { useColor, themed } from '@/theme/look.ts';
import { motion, space } from '@/theme/tokens.ts';

type Props = { label: string; note?: string; on: boolean; onChange: (on: boolean) => void };

/** A row that is either on or off. The whole row can be tapped. */
export function Toggle({ label, note, on, onChange }: Props) {
  const styles = useStyles();
  const color = useColor();
  return (
    <Press
      role="switch"
      aria-checked={on}
      aria-label={note ? `${label}. ${note}` : label}
      onPress={() => {
        buzz.tap();
        onChange(!on);
      }}
      style={styles.row}
    >
      <View style={styles.text}>
        <Copy size="lead" weight="strong">
          {label}
        </Copy>
        {note ? <Copy tone={color.inkSoft}>{note}</Copy> : null}
      </View>
      <View style={[styles.track, { backgroundColor: on ? color.ink : color.mute }]}>
        <Animated.View style={[styles.knob, slide, { transform: [{ translateX: on ? 24 : 0 }] }]} />
      </View>
    </Press>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.lg, minHeight: 64, paddingVertical: space.md },
  text: { flex: 1, gap: 2 },
  track: { width: 56, height: 32, borderRadius: 16, padding: 4 },
  knob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: color.paper,
  },
}));

const slide = {
  transitionProperty: 'transform' as const,
  transitionDuration: motion.quick,
  transitionTimingFunction: cubicBezier(0.23, 1, 0.32, 1),
};

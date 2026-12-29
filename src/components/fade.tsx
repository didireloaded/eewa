import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { useColor } from '@/theme/look.ts';
import { type Hue } from '@/theme/tokens.ts';

/** A colour field: full strength at the top, almost white at the bottom. */
export function Fade({ hue, style }: { hue: Hue; style?: StyleProp<ViewStyle> }) {
  const color = useColor();
  return <LinearGradient aria-hidden pointerEvents="none" colors={[color[hue], color[hue], color.tint[hue]]} locations={[0, 0.25, 1]} style={[StyleSheet.absoluteFill, style]} />;
}

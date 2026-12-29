import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Region } from './geometry.ts';
import { useColor } from '@/theme/look.ts';

const CREST = 72;
const HILLS = [
  'M0 46C52 14 118 6 188 30S330 66 400 26V72H0Z',
  'M0 24C70 58 132 60 204 34S348 4 400 40V72H0Z',
  'M0 50C64 40 92 10 170 12S318 62 400 44V72H0Z',
] as const;

/** The fields the road runs through. Each one fades out until the next hill starts. */
export function Country({ regions, width }: { regions: readonly Region[]; width: number }) {
  const color = useColor();
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {regions.map(({ hue, top, bottom }, i) => (
        <View key={`${hue} ${i}`} style={[styles.region, { top, height: bottom - top + CREST }]}>
          {i > 0 ? (
            <Svg width={width} height={CREST} viewBox="0 0 400 72" preserveAspectRatio="none" style={styles.crest}>
              <Path d={HILLS[(i - 1) % HILLS.length]} fill={color[hue]} />
            </Svg>
          ) : null}
          <LinearGradient colors={[color[hue], color[hue], color.tint[hue]]} locations={[0, 0.2, 1]} style={StyleSheet.absoluteFill} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  region: { position: 'absolute', left: 0, right: 0 },
  // Overlaps the field by a pixel, so no seam shows between them.
  crest: { position: 'absolute', left: 0, top: -CREST + 1 },
});

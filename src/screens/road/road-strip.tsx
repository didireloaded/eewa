import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { dashFor, pathFor, ROAD_WIDTH, type Curve } from './geometry.ts';
import { useColor } from '@/theme/look.ts';

const EDGE = 7;
const PAD = ROAD_WIDTH;

/** Tar, a white edge and a dashed line. One drawing per stretch keeps each small enough for Android. */
export function RoadStrip({ curves }: { curves: readonly Curve[] }) {
  const color = useColor();
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {[...curves].reverse().map((curve) => {
        const xs = curve.map((p) => p.x);
        const ys = curve.map((p) => p.y);
        const x = Math.min(...xs) - PAD;
        const y = Math.min(...ys) - PAD;
        const width = Math.max(...xs) + PAD - x;
        const height = Math.max(...ys) + PAD - y;
        const d = pathFor(curve, { x, y });
        return (
          <Svg key={curve[0].y} width={width} height={height} style={[styles.piece, { left: x, top: y }]}>
            <Path d={d} fill="none" stroke={color.paint} strokeWidth={ROAD_WIDTH + EDGE * 2} />
            <Path d={d} fill="none" stroke={color.tar} strokeWidth={ROAD_WIDTH} />
            <Path d={d} fill="none" stroke={color.paint} strokeWidth={4} strokeDasharray={dashFor(curve)} strokeDashoffset={-4} />
          </Svg>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute' } });

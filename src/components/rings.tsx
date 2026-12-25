import { StyleSheet, View } from 'react-native';

const BANDS = [
  { share: 1, light: 0.2 },
  { share: 0.78, light: 0.24 },
  { share: 0.56, light: 0.3 },
] as const;

/** Circles of light behind the one object that matters on a screen. */
export function Rings({ size }: { size: number }) {
  return (
    <View aria-hidden pointerEvents="none" style={[styles.box, { width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2 }]}>
      {BANDS.map(({ share, light }) => (
        <View key={share} style={[styles.ring, { width: size * share, height: size * share, borderRadius: size, backgroundColor: `rgba(255, 255, 255, ${light})` }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', left: '50%', top: '50%', alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute' },
});

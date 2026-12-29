import { ScrollView, StyleSheet } from 'react-native';

import { Big } from './big.tsx';
import { Pill } from './buttons.tsx';
import { Copy } from './copy.tsx';
import { Sticker } from './sticker.tsx';
import { useSideways } from '@/lib/room.ts';
import type { ArtName } from '@/theme/art.ts';
import { useColor } from '@/theme/look.ts';
import { space, type Hue } from '@/theme/tokens.ts';

type Props = {
  role: 'main' | 'alert';
  hue: Hue;
  art: ArtName;
  title: readonly [string, string];
  text: string;
  way: string;
  onLeave: () => void;
};

/** A page with one way out. That button has to be in sight on a phone lying on its side too. */
export function DeadEnd({ role, hue, art, title, text, way, onLeave }: Props) {
  const color = useColor();
  const sideways = useSideways();
  return (
    <ScrollView role={role} style={{ backgroundColor: color[hue] }} contentContainerStyle={[styles.page, sideways && styles.low]}>
      <Sticker name={art} alive area={sideways ? 84 : 190} />
      <Big lines={sideways ? [title.join(' ')] : title} size={sideways ? 56 : 80} align="center" level={1} />
      <Copy size="lead" center style={sideways ? undefined : styles.text}>
        {text}
      </Copy>
      <Pill label={way} onPress={onLeave} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxl, padding: space.xl },
  low: { gap: space.lg },
  text: { maxWidth: 320 },
});

import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { TextButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { useSpoken } from '@/components/status.tsx';
import { Sticker } from '@/components/sticker.tsx';
import type { Sip } from '@/data/sips.ts';
import { buzz } from '@/lib/buzz.ts';
import { dealSip } from '@/state/sips.ts';
import { themed, useColor } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

/** After dark ends every round with one card for the whole group. */
export function SipCard({ sip, onAnother = dealSip }: { sip: Sip; onAnother?: () => void }) {
  const styles = useStyles();
  const color = useColor();
  const dare = `Or the dare: ${sip.dare[0]?.toLowerCase()}${sip.dare.slice(1)}.`;
  useSpoken(`Sip or dare. ${sip.who}: sip. ${dare}`);
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <Big lines={['Sip or dare']} size={36} level={2} />
        <Sticker name="bubbles" alive area={64} />
      </View>
      <View role="status" style={styles.text}>
        <Copy size="title" weight="heavy">
          {sip.who}: sip.
        </Copy>
        <Copy size="lead">{dare}</Copy>
      </View>
      <View style={styles.foot}>
        <Copy size="small" tone={color.inkSoft} style={styles.any}>
          Any drink counts, water too.
        </Copy>
        <TextButton
          label="Another one"
          aria-label="Another sip or dare card"
          onPress={() => {
            buzz.tap();
            onAnother();
          }}
        />
      </View>
    </View>
  );
}

const useStyles = themed((color) =>
  StyleSheet.create({
    card: { gap: space.md, padding: space.xl, paddingBottom: space.sm, borderRadius: radius.card, backgroundColor: color.paper },
    head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    text: { gap: space.sm },
    foot: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    any: { flex: 1 },
  }),
);

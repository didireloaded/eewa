import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Copy } from '@/components/copy.tsx';
import { CrowdChoice, CROWDS } from '@/components/crowd-choice.tsx';
import { Icon } from '@/components/icon.tsx';
import { Press } from '@/components/press.tsx';
import { Sheet } from '@/components/sheet.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { titleOf, type Stop } from '@/data/stops.ts';
import { useCrowd } from '@/state/crowd.ts';
import { useColor, themed } from '@/theme/look.ts';
import { space, TARGET } from '@/theme/tokens.ts';

/** The list has to be gone first: closing it puts the page back where it was, which would stop the drive. */
const GONE_MS = 380;

type Props = { stops: readonly Stop[]; onJump: (index: number) => void };

/** Who is playing, and a short cut to any town. */
export function RoadTools({ stops, onJump }: Props) {
  const styles = useStyles();
  const color = useColor();
  const [open, setOpen] = useState<'crowd' | 'towns' | null>(null);
  const who = CROWDS[useCrowd()];
  const close = () => setOpen(null);
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);
  return (
    <View style={styles.row}>
      <Press role="button" aria-label={`Who is playing: ${who.title}. Change it`} onPress={() => setOpen('crowd')} frame={styles.ring} style={styles.pill}>
        <Sticker name={who.art} area={26} />
        <Copy weight="heavy" numberOfLines={1}>
          {who.title}
        </Copy>
      </Press>
      <Press role="button" aria-label="Find a town" onPress={() => setOpen('towns')} frame={styles.ring} style={styles.pill}>
        <Icon name="pin" size={20} />
        <Copy weight="heavy" numberOfLines={1}>
          Find a town
        </Copy>
      </Press>

      <Sheet open={open === 'crowd'} title="Who is playing" onClose={close}>
        <CrowdChoice onPick={close} />
      </Sheet>
      <Sheet open={open === 'towns'} title="Drive to" onClose={close}>
        {stops.map((stop, i) => (
          <Press
            key={stop.id}
            role="button"
            aria-label={`Drive to ${stop.town}, ${titleOf(stop)}`}
            onPress={() => {
              close();
              leaving.current = setTimeout(() => onJump(i), GONE_MS);
            }}
            style={[styles.town, i > 0 && styles.line]}
          >
            <View style={styles.art}>
              <Sticker name={stop.art} area={38} />
            </View>
            <View style={styles.names}>
              <Copy size="lead" weight="heavy">
                {stop.town}
              </Copy>
              <Copy tone={color.inkSoft}>{titleOf(stop)}</Copy>
            </View>
          </Press>
        ))}
      </Sheet>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'center', gap: space.sm },
  ring: { borderRadius: TARGET / 2 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: TARGET, borderRadius: TARGET / 2, paddingHorizontal: space.md, backgroundColor: color.paper },
  town: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 64, paddingVertical: space.sm },
  line: { borderTopWidth: 1, borderTopColor: color.mist },
  art: { width: 52, alignItems: 'center' },
  names: { flex: 1 },
}));

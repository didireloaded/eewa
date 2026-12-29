import type { Ref } from 'react';
import { StyleSheet, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { Copy } from './copy.tsx';
import { Icon, type IconName } from './icon.tsx';
import { Press, type PressRef } from './press.tsx';
import { useColor } from '@/theme/look.ts';
import { TARGET } from '@/theme/tokens.ts';

type Shared = Omit<PressableProps, 'style' | 'children'> & { frame?: StyleProp<ViewStyle>; ref?: Ref<PressRef> };

type RoundProps = Shared & { icon: IconName; label: string; size?: number; tone?: 'paper' | 'ink' };

/** White circle on colour, the way every icon button looks in Eewa. */
export function RoundButton({ icon, label, size = TARGET, tone = 'paper', ...rest }: RoundProps) {
  const color = useColor();
  const dark = tone === 'ink';
  return (
    <Press role="button" aria-label={label} {...rest} frame={[styles.ring, rest.frame]} style={[styles.round, { width: size, height: size, backgroundColor: dark ? color.ink : color.paper }]}>
      <Icon name={icon} size={size > 60 ? 32 : 24} tone={dark ? color.paper : color.ink} />
    </Press>
  );
}

type PillProps = Shared & { label: string; tone?: 'ink' | 'paper' | 'alarm'; icon?: IconName };

/** The main action on a screen, and at most one beside it. */
export function Pill({ label, tone = 'ink', icon, disabled, ...rest }: PillProps) {
  const color = useColor();
  const paint = tone === 'paper' ? color.paper : tone === 'alarm' ? color.alarm : color.ink;
  const text = tone === 'paper' ? color.ink : tone === 'alarm' && !disabled ? color.onPass : color.paper;
  return (
    <Press
      role="button"
      disabled={disabled}
      aria-disabled={disabled ?? undefined}
      {...rest}
      frame={[styles.pillRing, rest.frame]}
      style={[styles.pill, { backgroundColor: disabled ? color.inkSoft : paint }]}
    >
      {icon ? <Icon name={icon} size={20} tone={text} /> : null}
      <Copy size="lead" weight="heavy" tone={text} center>
        {label}
      </Copy>
    </Press>
  );
}

/** A quiet action that is only words. */
export function TextButton({ label, tone, ...rest }: Shared & { label: string; tone?: string }) {
  return (
    <Press role="button" {...rest} style={styles.text}>
      <Copy weight="heavy" tone={tone} center>
        {label}
      </Copy>
    </Press>
  );
}

const styles = StyleSheet.create({
  // The shape of the focus ring, which is drawn around the frame.
  ring: { borderRadius: 999 },
  pillRing: { borderRadius: 28 },
  round: { borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  pill: { minHeight: 56, borderRadius: 28, paddingHorizontal: 24, paddingVertical: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' },
  text: { minHeight: TARGET, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' },
});

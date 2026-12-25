import { useRef, type ReactNode } from 'react';
import { Platform, StyleSheet, View, type KeyDownEvent } from 'react-native';

import { Press, type PressRef } from './press.tsx';
import { buzz } from '@/lib/buzz.ts';

type Props<T extends string | number> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  name: (value: T) => string;
  render: (value: T, on: boolean) => ReactNode;
  gap?: number;
  stretch?: boolean;
};

const STEP: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
const WEB = Platform.OS === 'web';

/** Pick one of a few. With a keyboard, Tab enters the group once and the arrows walk through it. */
export function Choice<T extends string | number>({ label, options, value, onChange, name, render, gap = 8, stretch }: Props<T>) {
  const radios = useRef<(PressRef | null)[]>([]);

  const walk = (e: KeyDownEvent) => {
    const step = STEP[e.nativeEvent.key];
    if (!step) return;
    e.preventDefault();
    const next = (options.indexOf(value) + step + options.length) % options.length;
    const option = options[next];
    if (option === undefined) return;
    onChange(option);
    radios.current[next]?.focus();
  };

  return (
    <View role="radiogroup" aria-label={label} style={[styles.row, { gap }]} {...(WEB && { onKeyDown: walk })}>
      {options.map((option, i) => {
        const on = option === value;
        return (
          <Press
            key={option}
            ref={(radio) => {
              radios.current[i] = radio;
            }}
            role="radio"
            {...(WEB && !on && { tabIndex: -1 as const })}
            aria-checked={on}
            aria-label={name(option)}
            frame={stretch ? styles.stretch : styles.round}
            onPress={() => {
              if (on) return;
              buzz.tap();
              onChange(option);
            }}
          >
            {render(option, on)}
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  stretch: { flex: 1 },
  round: { borderRadius: 999 },
});

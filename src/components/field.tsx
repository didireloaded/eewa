import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { color, radius, space, TEXT_LIMIT } from '@/theme/tokens.ts';

/** A white text box whose edge turns dark while you type in it, on phones as well as in a browser. */
export function Field({ style, onFocus, onBlur, ...input }: TextInputProps) {
  const [on, setOn] = useState(false);
  return (
    <TextInput
      maxFontSizeMultiplier={TEXT_LIMIT}
      {...input}
      onFocus={(e) => {
        setOn(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setOn(false);
        onBlur?.(e);
      }}
      style={[styles.field, style, on && styles.on]}
    />
  );
}

const styles = StyleSheet.create({
  field: { borderRadius: radius.field, borderWidth: 3, borderColor: color.paper, backgroundColor: color.paper, paddingHorizontal: space.lg, color: color.ink },
  on: { borderColor: color.ink },
});

import { useState } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';

import { themed } from '@/theme/look.ts';
import { radius, space, TEXT_LIMIT } from '@/theme/tokens.ts';

/** A white text box whose edge turns dark while you type in it, on phones as well as in a browser. */
export function Field({ style, onFocus, onBlur, ...input }: TextInputProps) {
  const styles = useStyles();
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

const useStyles = themed((color) => StyleSheet.create({
  field: { borderRadius: radius.field, borderWidth: 3, borderColor: color.paper, backgroundColor: color.paper, paddingHorizontal: space.lg, color: color.ink },
  on: { borderColor: color.ink },
}));

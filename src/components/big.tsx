import { Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { LINE_STEP } from '@/game/fit.ts';
import { useColor } from '@/theme/look.ts';
import { font } from '@/theme/tokens.ts';

// Anton in a 1.3em line has this much air above and below its capitals. Taking it
// away makes the box as tall as the letters, so big words can be spaced by eye.
const LINE = 1.3;
const ABOVE = 0.214;
const BELOW = 0.2265;

type Props = {
  lines: readonly string[];
  size: number;
  tone?: string;
  align?: 'left' | 'center';
  /** Set for headings. 1 is the name of the screen. */
  level?: 1 | 2 | 3;
  /** What a screen reader says, when it is not simply the lines. */
  label?: string;
  hidden?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Headlines, words and numbers: heavy capitals set line by line. */
export function Big({ lines, size, tone, align = 'left', level, label, hidden, style }: Props) {
  const color = useColor();
  const text: TextStyle = {
    fontFamily: font.big,
    fontSize: size,
    lineHeight: size * LINE,
    color: tone ?? color.ink,
    textAlign: align,
    textTransform: 'uppercase',
    includeFontPadding: false,
  };
  const reader = hidden
    ? ({ 'aria-hidden': true } as const)
    : { accessible: true, 'aria-label': label ?? lines.join(' '), ...(level ? { role: 'heading' as const, 'aria-level': level } : { role: 'img' as const }) };
  return (
    <View {...reader} style={style}>
      {lines.map((line, i) => (
        <Text
          key={i}
          aria-hidden
          allowFontScaling={false}
          style={[text, { marginTop: -size * (i === 0 ? ABOVE : LINE - LINE_STEP), marginBottom: i === lines.length - 1 ? -size * BELOW : 0 }]}
        >
          {line}
        </Text>
      ))}
    </View>
  );
}

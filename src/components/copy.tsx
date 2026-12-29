import { Text, type TextProps } from 'react-native';

import { useColor } from '@/theme/look.ts';
import { font, TEXT_LIMIT, type } from '@/theme/tokens.ts';

const LINE = { small: 18, body: 22, lead: 24, title: 26 } as const;

type Props = TextProps & {
  size?: keyof typeof type;
  weight?: 'regular' | 'strong' | 'heavy';
  tone?: string;
  center?: boolean;
};

/** Everything that is not a headline. */
export function Copy({ size = 'body', weight = 'regular', tone, center, style, ...rest }: Props) {
  const color = useColor();
  return (
    <Text
      maxFontSizeMultiplier={TEXT_LIMIT}
      {...rest}
      style={[{ fontFamily: font[weight], fontSize: type[size], lineHeight: LINE[size], color: tone ?? color.ink }, center && { textAlign: 'center' }, style]}
    />
  );
}

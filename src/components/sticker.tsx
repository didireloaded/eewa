import { Image } from 'expo-image';
import type { ImageStyle, StyleProp } from 'react-native';

import { ART, type ArtName } from '@/theme/art.ts';

export function stickerSize(name: ArtName, box: { area?: number; width?: number; height?: number }) {
  const { ratio } = ART[name];
  if (box.height) return { width: box.height * ratio, height: box.height };
  if (box.width) return { width: box.width, height: box.width / ratio };
  // Same area for a tall palm and a wide concertina, so they weigh the same.
  const side = box.area ?? 120;
  return { width: side * Math.sqrt(ratio), height: side / Math.sqrt(ratio) };
}

type Props = {
  name: ArtName;
  /** Side of the square with the same area as the picture. */
  area?: number;
  width?: number;
  height?: number;
  lean?: number;
  /** Leave out when the picture only repeats the text beside it. */
  label?: string;
  style?: StyleProp<ImageStyle>;
};

export function Sticker({ name, area, width, height, lean = 0, label, style }: Props) {
  return (
    <Image
      source={ART[name].source}
      contentFit="contain"
      alt={label ?? ''}
      accessible={Boolean(label)}
      aria-hidden={label ? undefined : true}
      pointerEvents="none"
      style={[stickerSize(name, { area, width, height }), lean !== 0 && { transform: [{ rotate: `${lean}deg` }] }, style]}
    />
  );
}

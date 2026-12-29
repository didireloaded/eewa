import Svg, { Path } from 'react-native-svg';

import { useColor } from '@/theme/look.ts';

const LINES = {
  back: 'M14.5 5.5 8 12l6.5 6.5',
  next: 'M9.5 5.5 16 12l-6.5 6.5',
  up: 'M5.5 14.5 12 8l6.5 6.5',
  plus: 'M12 5v14M5 12h14',
  check: 'm5 12.6 4.6 4.6L19 7.6',
  close: 'm6.5 6.5 11 11M17.5 6.5l-11 11',
  sliders: 'M4 8h7.5M16.5 8H20M4 16h3.5M12.5 16H20M14 10.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM10 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  road: 'M8.6 4 4.5 20M15.4 4l4.1 16M12 4.6v2.6M12 10.7v2.6M12 16.8v2.6',
  decks: 'M9.2 7.2h8.6a1.7 1.7 0 0 1 1.7 1.7v9.4a1.7 1.7 0 0 1-1.7 1.7H9.2a1.7 1.7 0 0 1-1.7-1.7V8.9a1.7 1.7 0 0 1 1.7-1.7ZM4.5 15.6V5.7A1.7 1.7 0 0 1 6.2 4h8.4M11 12h5M11 15.6h3',
  trophy: 'M8 4.5h8v5a4 4 0 0 1-8 0v-5ZM8 6H4.8c0 3 1.3 4.6 3.6 4.7M16 6h3.2c0 3-1.3 4.6-3.6 4.7M12 13.6v3.2M8.4 19.8h7.2M9.8 19.8v-3h4.4v3',
  question: 'M8.6 9a3.4 3.4 0 1 1 5 3c-1.1.6-1.6 1.3-1.6 2.4v.2M12 18.4v.1',
  pencil: 'm4.5 19.5.9-4L16.2 4.7a1.7 1.7 0 0 1 2.4 0l.7.7a1.7 1.7 0 0 1 0 2.4L8.5 18.6l-4 .9ZM14.3 6.6l3.1 3.1',
  trash: 'M5 7h14M9.8 7V4.8h4.4V7M7 7l.9 12.2h8.2L17 7M10.6 10.6v5M13.4 10.6v5',
  pin: 'M12 20.5c4.2-4.3 6.3-7.6 6.3-10.4a6.3 6.3 0 0 0-12.6 0c0 2.8 2.1 6.1 6.3 10.4ZM12 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z',
  hide: 'M4 12c2-3.8 4.7-5.7 8-5.7s6 1.9 8 5.7c-2 3.8-4.7 5.7-8 5.7S6 15.8 4 12ZM12 14.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6ZM5.5 18.5l13-13',
  share: 'M12 14.5V4.2M8 7.8l4-3.8 4 3.8M6 11.5v6.8c0 .7.5 1.2 1.2 1.2h9.6c.7 0 1.2-.5 1.2-1.2v-6.8',
  again: 'M5.2 12a6.8 6.8 0 1 0 2.1-4.9M5 4.4v4h4',
} as const;

const SOLID = {
  play: 'M8 5.3v13.4c0 .9 1 1.5 1.8 1l10.6-6.7c.7-.5.7-1.5 0-2L9.8 4.3C9 3.8 8 4.4 8 5.3Z',
} as const;

export type IconName = keyof typeof LINES | keyof typeof SOLID;

export function Icon({ name, size = 24, tone }: { name: IconName; size?: number; tone?: string }) {
  const color = useColor();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {name in SOLID ? (
        <Path d={SOLID[name as keyof typeof SOLID]} fill={tone ?? color.ink} />
      ) : (
        <Path d={LINES[name as keyof typeof LINES]} fill="none" stroke={tone ?? color.ink} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </Svg>
  );
}

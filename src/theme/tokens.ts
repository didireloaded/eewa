export const color = {
  sun: '#FFCB2E',
  leaf: '#9BE15D',
  sky: '#4E97FF',
  coral: '#FF7A75',
  iris: '#9A94FF',
  ink: '#17131F',
  paper: '#FFFFFF',
  /** Second line of text on white. */
  inkSoft: '#5C5568',
  /** Hairlines and pressed rows on white. */
  mist: '#EFECF4',
  /** Track of an off switch: 3:1 against white. */
  mute: '#8D8799',
  alarm: '#C4232B',
  /** The green light on the robot: a right answer. */
  go: '#1FC46B',
  /** The red light on the robot: time is up. */
  halt: '#FF5147',
} as const;

export type Hue = 'sun' | 'leaf' | 'sky' | 'coral' | 'iris';

export const HUES: readonly Hue[] = ['sun', 'leaf', 'sky', 'coral', 'iris'];

/** What each colour fades to at the bottom of a screen. */
export const tint: Record<Hue, string> = { sun: '#FFF4CC', leaf: '#EDFBDF', sky: '#DCEAFF', coral: '#FFE4E2', iris: '#ECEBFF' };

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, huge: 32, giant: 40, vast: 56 } as const;

export const radius = { field: 16, card: 28 } as const;

export const type = { small: 13, body: 15, lead: 17, title: 20 } as const;

/** As far as text grows with the setting of the phone. */
export const TEXT_LIMIT = 1.5;

export const font = {
  big: 'Anton_400Regular',
  regular: 'Figtree_400Regular',
  strong: 'Figtree_600SemiBold',
  heavy: 'Figtree_700Bold',
} as const;

/** The one shadow, for things that sit above the page. */
export const lift = { boxShadow: '0px 10px 30px rgba(23, 19, 31, 0.18)' } as const;

export const motion = { quick: 120, base: 220, slow: 320 } as const;

/** Widest the app gets on a tablet or in a browser. */
export const PAGE = 520;
export const EDGE = 20;
export const TARGET = 48;

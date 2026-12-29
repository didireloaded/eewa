export type Hue = 'sun' | 'leaf' | 'sky' | 'coral' | 'iris';

export const HUES: readonly Hue[] = ['sun', 'leaf', 'sky', 'coral', 'iris'];

export type Palette = Record<Hue, string> & {
  /** What each colour fades to at the bottom of a screen. */
  tint: Record<Hue, string>;
  ink: string;
  paper: string;
  /** Second line of text on paper. */
  inkSoft: string;
  /** Hairlines and pressed rows on paper. */
  mist: string;
  /** Track of an off switch: 3:1 against paper. */
  mute: string;
  alarm: string;
  /** The green light on the robot: a right answer. */
  go: string;
  /** The red light on the robot: time is up. */
  halt: string;
  /** The flash after a pass, and the word on it. The same by day and by night. */
  pass: string;
  onPass: string;
  /** The road, the paint on it, and what comes out of the exhaust. */
  tar: string;
  paint: string;
  smoke: string;
  /** The bar behind the tabs. */
  bar: string;
  /** The tab you are on. */
  here: string;
  /** What the page fades into behind the dock. */
  haze: readonly [string, string, string];
  /** How bright the circles of light are. */
  glow: number;
  /** The one shadow, for things that sit above the page. */
  shadow: string;
};

export const day: Palette = {
  sun: '#FFCB2E',
  leaf: '#9BE15D',
  sky: '#4E97FF',
  coral: '#FF7A75',
  iris: '#9A94FF',
  tint: { sun: '#FFF4CC', leaf: '#EDFBDF', sky: '#DCEAFF', coral: '#FFE4E2', iris: '#ECEBFF' },
  ink: '#17131F',
  paper: '#FFFFFF',
  inkSoft: '#5C5568',
  mist: '#EFECF4',
  mute: '#8D8799',
  alarm: '#C4232B',
  go: '#1FC46B',
  halt: '#FF5147',
  pass: '#17131F',
  onPass: '#FFFFFF',
  tar: '#17131F',
  paint: '#FFFFFF',
  smoke: '#FFFFFF',
  bar: '#17131F',
  here: '#FFCB2E',
  haze: ['rgba(255,255,255,0)', 'rgba(255,255,255,0.92)', '#FFFFFF'],
  glow: 1,
  shadow: '0px 10px 30px rgba(23, 19, 31, 0.18)',
};

/** After dark. The same colours once the sun is down, with light text on them. */
export const night: Palette = {
  sun: '#1D2350',
  leaf: '#17492A',
  sky: '#143575',
  coral: '#7A1D31',
  iris: '#4B2A86',
  tint: { sun: '#0A0C1E', leaf: '#07130C', sky: '#070D1C', coral: '#17070C', iris: '#0E0A1F' },
  ink: '#F6F1FF',
  paper: '#1E172C',
  inkSoft: '#C0B7D3',
  mist: '#362C4A',
  mute: '#8D84A3',
  alarm: '#C4232B',
  go: '#0C7A40',
  halt: '#B3261E',
  pass: '#17131F',
  onPass: '#FFFFFF',
  tar: '#0A0711',
  paint: '#D9D2E8',
  smoke: '#8D84A3',
  bar: '#463966',
  here: '#8A5A00',
  haze: ['rgba(10,7,17,0)', 'rgba(10,7,17,0.9)', '#0A0711'],
  glow: 0.4,
  shadow: '0px 0px 0px 1px rgba(246, 241, 255, 0.14), 0px 10px 30px rgba(0, 0, 0, 0.5)',
};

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

export const motion = { quick: 120, base: 220, slow: 320 } as const;

/** Widest the app gets on a tablet or in a browser. */
export const PAGE = 520;
export const EDGE = 20;
export const TARGET = 48;

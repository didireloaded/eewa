import { LinearGradient } from 'expo-linear-gradient';
import { Link, usePathname, type Href } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';

import { Copy } from './copy.tsx';
import { Icon, type IconName } from './icon.tsx';
import { Press } from './press.tsx';
import { TextButton } from './buttons.tsx';
import { Sticker } from './sticker.tsx';
import { useTextScale } from '@/lib/room.ts';
import { usePicked } from '@/state/library.ts';
import { clearPicked } from '@/state/trip.ts';
import { playTrip } from '@/state/go.ts';
import { useColor, themed } from '@/theme/look.ts';
import { EDGE, PAGE, radius, space } from '@/theme/tokens.ts';

const R = 30;
const SPAN = 62;
const NECK = 14;
const WIDTH = SPAN + R * 2;
const HUB = 72;

/** Two circles joined by a waist, the way a barbell looks from above. */
const BARBELL = (() => {
  const lift = Math.sqrt((R + NECK) ** 2 - (SPAN / 2) ** 2);
  const dx = (SPAN / 2) * (R / (R + NECK));
  const dy = lift * (R / (R + NECK));
  const [a, b] = [R + dx, R + SPAN - dx];
  const [t, u] = [R - dy, R + dy];
  return `M${a} ${t}A${NECK} ${NECK} 0 0 0 ${b} ${t}A${R} ${R} 0 1 1 ${b} ${u}A${NECK} ${NECK} 0 0 0 ${a} ${u}A${R} ${R} 0 1 1 ${a} ${t}Z`;
})();

type Tab = { href: Href; path: string; label: string; icon: IconName };

const LEFT: readonly Tab[] = [
  { href: '/', path: '/', label: 'Road', icon: 'road' },
  { href: '/decks', path: '/decks', label: 'My decks', icon: 'decks' },
];
const RIGHT: readonly Tab[] = [
  { href: '/teams', path: '/teams', label: 'Teams', icon: 'trophy' },
  { href: '/rules', path: '/rules', label: 'Rules', icon: 'question' },
];

/** Pages where decks can be picked. */
const WITH_TRAY: readonly string[] = ['/', '/decks', '/categories'];

/** Room to leave at the end of a page, so nothing hides behind the dock. */
export const DOCK_SPACE = 136;
const TRAY_SPACE = 80;
/** And the extra that the trip tray takes once a deck is on it. Its lines break when text is large, and then it is taller. */
export const useTraySpace = () => TRAY_SPACE * useTextScale();

function Pair({ tabs, path }: { tabs: readonly Tab[]; path: string }) {
  const styles = useStyles();
  const color = useColor();
  return (
    <View style={styles.pair}>
      <Svg aria-hidden width={WIDTH} height={R * 2} style={styles.barbell}>
        <Path d={BARBELL} fill={color.bar} />
        {tabs.map((tab, i) => (
          <Circle key={tab.path} cx={R + i * SPAN} cy={R} r={R - 6} fill={tab.path === path ? color.here : color.paper} />
        ))}
      </Svg>
      {tabs.map((tab) => {
        const here = tab.path === path;
        return (
          <Link key={tab.path} href={tab.href} asChild>
            <Press aria-label={tab.label} aria-current={here ? 'page' : undefined} accessibilityState={{ selected: here }} style={styles.tab}>
              <View style={styles.spot}>
                <Icon name={tab.icon} />
              </View>
              <Copy size="small" weight={here ? 'heavy' : 'strong'} numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.label} center>
                {tab.label}
              </Copy>
            </Press>
          </Link>
        );
      })}
    </View>
  );
}

function TripTray() {
  const styles = useStyles();
  const color = useColor();
  const decks = usePicked();
  if (decks.length === 0) return null;
  const count = decks.length === 1 ? '1 deck on this trip' : `${decks.length} decks on this trip`;
  return (
    <View style={styles.trayFrame}>
      <View style={styles.tray}>
        <View style={styles.pile}>
          {decks.slice(-3).map((deck, i) => (
            <Sticker key={deck.id} name={deck.art} area={40} style={i > 0 && styles.overlap} />
          ))}
        </View>
        <View style={styles.trayText}>
          <Copy weight="heavy">{count}</Copy>
          <Copy size="small" tone={color.inkSoft}>
            {decks.length === 1 ? 'Add another to mix them' : 'All mixed together'}
          </Copy>
        </View>
        <TextButton label="Clear" aria-label="Clear the trip" onPress={clearPicked} />
      </View>
    </View>
  );
}

export function Dock() {
  const styles = useStyles();
  const color = useColor();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const picked = usePicked().length;
  const scale = Math.min(1, (width - 16) / (WIDTH * 2 + HUB + 24));
  const playLabel = picked > 0 ? `Play ${picked}` : 'Surprise me';

  return (
    <View role="navigation" pointerEvents="box-none" style={styles.dock}>
      <LinearGradient pointerEvents="none" colors={color.haze} locations={[0, 0.45, 1]} style={styles.mist} />
      {WITH_TRAY.includes(path) ? <TripTray /> : null}
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12), transform: [{ scale }] }]}>
        <Pair tabs={LEFT} path={path} />
        <Press
          role="button"
          aria-label={picked > 0 ? `Play ${picked} ${picked === 1 ? 'deck' : 'decks'} on this trip` : 'Surprise stop, play it'}
          onPress={playTrip}
          style={styles.hubArea}
        >
          <View style={styles.hub}>
            <Icon name="play" size={32} tone={color.paper} />
          </View>
          <Copy size="small" weight="heavy" numberOfLines={1} maxFontSizeMultiplier={1.15} style={styles.hubLabel} center>
            {playLabel}
          </Copy>
        </Press>
        <Pair tabs={RIGHT} path={path} />
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  dock: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  mist: { position: 'absolute', left: 0, right: 0, bottom: 0, height: DOCK_SPACE + 24 },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, transformOrigin: 'bottom' },
  pair: { width: WIDTH, flexDirection: 'row' },
  barbell: { position: 'absolute', left: 0, top: 0 },
  tab: { width: WIDTH / 2, alignItems: 'center', gap: 4 },
  spot: { height: R * 2, alignItems: 'center', justifyContent: 'center' },
  label: { width: WIDTH / 2 + 8 },
  hubArea: { width: HUB, alignItems: 'center', gap: 4 },
  hubLabel: { width: HUB + 16 },
  hub: { width: HUB, height: HUB, borderRadius: HUB / 2, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  trayFrame: { width: '100%', maxWidth: PAGE, paddingHorizontal: EDGE, paddingBottom: space.lg },
  tray: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingLeft: space.lg,
    paddingRight: space.sm,
    paddingVertical: space.sm,
    minHeight: TRAY_SPACE - space.lg,
    borderRadius: radius.card,
    backgroundColor: color.paper,
    boxShadow: color.shadow,
  },
  trayText: { flex: 1 },
  pile: { flexDirection: 'row', alignItems: 'center' },
  overlap: { marginLeft: -24 },
}));

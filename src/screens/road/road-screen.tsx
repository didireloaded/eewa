import { Link, router, useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Combi } from './combi.tsx';
import { Country, type Region } from './country.tsx';
import { layRoad, linger, parkingSpots, placeAt, ROW, scrollFor, trackOf } from './geometry.ts';
import { RoadStrip } from './road-strip.tsx';
import { StopRow } from './stop-row.tsx';
import { TurnCard } from './turn-card.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { DOCK_SPACE, TRAY_SPACE } from '@/components/dock.tsx';
import { Press } from '@/components/press.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { STOPS } from '@/data/stops.ts';
import { unseenCount } from '@/game/bag.ts';
import { widthOf } from '@/game/fit.ts';
import { useShort, useSideways } from '@/lib/room.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import { playable } from '@/state/library.ts';
import { seenWords } from '@/state/progress.ts';
import { useStore } from '@/state/store.ts';
import { trip } from '@/state/trip.ts';
import { color, EDGE, PAGE, space, TARGET } from '@/theme/tokens.ts';

const NAME = 'EEWA';
const NAME_WIDTH = widthOf(NAME);
const WIDEST_TITLE = Math.max(...STOPS.flatMap((s) => s.title.map((line) => widthOf(line.toUpperCase()))));

export function RoadScreen() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const short = useShort();
  const sideways = useSideways();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const seen = useStore(seenWords);
  const { at: lastStop, picked } = useStore(trip);
  const tray = playable(picked).length > 0 ? TRAY_SPACE : 0;
  const offset = useSharedValue(0);
  const place = useSharedValue(0);
  const [near, setNear] = useState(0);
  const at = STOPS.findIndex((s) => s.id === lastStop);

  const width = Math.min(window.width, PAGE);
  const margin = (window.width - width) / 2;

  const top = insets.top + space.sm;
  const nameSize = Math.min(sideways ? 112 : 208, Math.floor((width - EDGE * 2) / NAME_WIDTH));
  const cap = nameSize * CAP_HEIGHT;
  const nameTop = sideways ? top : top + TARGET + space.md;
  const tok = stickerSize('tok-wave', { height: sideways ? 128 : Math.min(236, width * (short ? 0.44 : 0.56)) });
  const tokTop = sideways ? top : nameTop + cap * 0.62;
  const introTop = sideways ? nameTop + cap + space.lg : tokTop + tok.height + space.md;
  const start = introTop + (short ? 88 : 104);

  const map = layRoad({ width, margin, count: STOPS.length, start });
  const textSize = Math.min(44, Math.floor((width * 0.47 - EDGE) / WIDEST_TITLE));

  const regions: Region[] = [];
  STOPS.forEach((stop, i) => {
    const last = regions[regions.length - 1];
    const y = map.stops[i]?.y ?? 0;
    if (last?.hue === stop.hue) last.bottom = y + ROW / 2;
    else regions.push({ hue: stop.hue, top: last ? last.bottom : 0, bottom: y + ROW / 2 });
  });
  const total = map.height + 220 + DOCK_SPACE + tray + insets.bottom;
  const south = regions[regions.length - 1];
  if (south) south.bottom = total;

  // The tray slides over the lowest stop on screen. If that is the one just
  // picked, move the road up so it stays in sight.
  const reveal = (bottom: number) => {
    const hidden = bottom - offset.get() - (window.height - DOCK_SPACE - TRAY_SPACE - insets.bottom);
    if (hidden > 0) scroll.current?.scrollTo({ y: offset.get() + hidden, animated: !still });
  };

  const track = trackOf(map.curves);
  const spots = parkingSpots(track, STOPS.length);
  const parks = spots.y;

  // The combi keeps up with the page, lingers at every stop, and once the page
  // is at rest it rolls on to the nearest one.
  const onScroll = useAnimatedScrollHandler((e) => {
    offset.set(e.contentOffset.y);
    const raw = placeAt(e.contentOffset.y, e.layoutMeasurement.height, e.contentSize.height, parks);
    if (still) place.set(Math.round(raw));
    else place.set(withSequence(withTiming(linger(raw), { duration: 80 }), withDelay(140, withSpring(Math.round(raw), { duration: 420, dampingRatio: 0.85 }))));
  });
  useAnimatedReaction(
    () => Math.round(place.get()),
    (now, before) => {
      if (now !== before) scheduleOnRN(setNear, now);
    },
  );

  // Somebody can swipe to another stop while they are away. Bring that one into view.
  const known = useRef(at);
  const comeBack = useEffectEvent(() => {
    if (known.current === at) return;
    known.current = at;
    const y = map.stops[at]?.y;
    if (y === undefined) return;
    const seenFrom = offset.get() + ROW * 0.4;
    const seenTo = offset.get() + window.height - DOCK_SPACE - tray - ROW * 0.4;
    if (y < seenFrom || y > seenTo) scroll.current?.scrollTo({ y: scrollFor(at + 1, window.height, total, parks), animated: !still });
  });
  const focused = useIsFocused();
  useEffect(() => {
    if (focused) comeBack();
  }, [focused]);

  const around = Math.ceil(window.height / ROW / 2) + 1;

  return (
    <Animated.ScrollView ref={scroll} scrollEventThrottle={16} onScroll={onScroll} style={styles.page} contentContainerStyle={{ height: total }} showsVerticalScrollIndicator={false}>
      <Country regions={regions} width={window.width} />
      <View style={[styles.column, { width, left: margin, height: total }]}>
        <View style={[styles.corner, { top }]}>
          <RoundButton icon="sliders" label="Settings" onPress={() => router.push('/settings')} />
        </View>
        <View style={[styles.browse, sideways ? { top: top + TARGET + space.sm, right: EDGE } : { top, left: EDGE }]}>
          <Link href="/categories" asChild>
            <Press aria-label="Browse by category" frame={styles.browseRing} style={styles.browsePill}>
              <Copy weight="heavy">{sideways ? 'Categories' : 'Browse by category'}</Copy>
            </Press>
          </Link>
        </View>
        <Big lines={[NAME]} size={nameSize} align="center" level={1} style={[styles.across, { top: nameTop }]} />
        <Sticker name="tok-wave" alive height={tok.height} style={[styles.tok, { top: tokTop, left: sideways ? EDGE : (width - tok.width) / 2 }]} />
        <View style={[styles.intro, { top: introTop }]}>
          <TurnCard />
          <SaveNotice />
        </View>

        <RoadStrip curves={map.curves} />
        {STOPS.map((stop, i) => {
          const spot = map.stops[i];
          return spot ? (
            <StopRow key={stop.id} stop={stop} index={i} x={spot.x} y={spot.y} width={width} textSize={textSize} fresh={unseenCount(stop, seen)} place={place} here={i + 1 === near} awake={Math.abs(i + 1 - near) <= around} onPick={reveal} />
          ) : null;
        })}
        <Combi track={track} spots={spots} place={place} />

        <View style={[styles.end, { top: map.height + space.xxl }]}>
          <Big lines={['End of the B1']} size={40} align="center" level={2} />
          <Copy size="lead" center>
            South Africa is on the other side of the Orange River
          </Copy>
          <Pill label="Back up to Oshikango" tone="paper" icon="up" onPress={() => scroll.current?.scrollTo({ y: 0, animated: !still })} />
        </View>
      </View>
    </Animated.ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { position: 'absolute', top: 0 },
  corner: { position: 'absolute', right: EDGE, zIndex: 1 },
  browse: { position: 'absolute', zIndex: 1 },
  browseRing: { borderRadius: TARGET / 2 },
  browsePill: { height: TARGET, borderRadius: TARGET / 2, paddingHorizontal: space.xl, justifyContent: 'center', backgroundColor: color.paper },
  across: { position: 'absolute', left: 0, right: 0 },
  tok: { position: 'absolute' },
  intro: { position: 'absolute', left: EDGE, right: EDGE, gap: space.md, zIndex: 1 },
  end: { position: 'absolute', left: EDGE, right: EDGE, alignItems: 'center', gap: space.lg },
});

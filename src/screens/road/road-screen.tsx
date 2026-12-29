import { Link, router, useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedReaction, useAnimatedRef, useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Combi } from './combi.tsx';
import { Country } from './country.tsx';
import { laneOf, parksOf } from './drive.ts';
import { layRoad, parkingUnits, regionsOf, ROW, scrollFor } from './geometry.ts';
import { RoadTools } from './road-tools.tsx';
import { RoadStrip } from './road-strip.tsx';
import { Stars } from './stars.tsx';
import { StopRings } from './stop-rings.tsx';
import { StopRow } from './stop-row.tsx';
import { TurnCard } from './turn-card.tsx';
import { useRide } from './use-ride.ts';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { DOCK_SPACE, useTraySpace } from '@/components/dock.tsx';
import { InFront } from '@/components/front.tsx';
import { Press } from '@/components/press.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { NIGHT_STOPS } from '@/data/night-stops.ts';
import { STOPS } from '@/data/stops.ts';
import { unseenCount } from '@/game/bag.ts';
import { widthOf } from '@/game/fit.ts';
import { useShort, useSideways, useTextScale } from '@/lib/room.ts';
import { CAP_HEIGHT } from '@/theme/anton-metrics.ts';
import { useCrowd, useShelf } from '@/state/crowd.ts';
import { usePicked } from '@/state/library.ts';
import { seenWords } from '@/state/progress.ts';
import { useStore } from '@/state/store.ts';
import { trip } from '@/state/trip.ts';
import { themed } from '@/theme/look.ts';
import { EDGE, PAGE, space, TARGET } from '@/theme/tokens.ts';

const NAME = 'EEWA';
const NAME_WIDTH = widthOf(NAME);
const WIDEST_TITLE = Math.max(...[...STOPS, ...NIGHT_STOPS].flatMap((s) => s.title.map((line) => widthOf(line.toUpperCase()))));

/** All of the road that changes with the window only. Picking a deck must not lay it again. */
function planRoad(width: number, margin: number, start: number, count: number) {
  const map = layRoad({ width, margin, count, start });
  const lane = laneOf(map.curves);
  return { map, lane, parks: parksOf(lane, parkingUnits(count)) };
}

export function RoadScreen() {
  const styles = useStyles();
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const short = useShort();
  const sideways = useSideways();
  const scroll = useAnimatedRef<Animated.ScrollView>();
  const seen = useStore(seenWords);
  const lastStop = useStore(trip).at;
  const textScale = useTextScale();
  const traySpace = useTraySpace();
  const tray = usePicked().length > 0 ? traySpace : 0;
  const [near, setNear] = useState(0);
  const { stops, categories } = useShelf();
  const who = useCrowd();
  const at = stops.findIndex((s) => s.id === lastStop);

  const width = Math.min(window.width, PAGE);
  const margin = (window.width - width) / 2;

  const top = insets.top + space.sm;
  const nameSize = Math.min(sideways ? 112 : 208, Math.floor((width - EDGE * 2) / NAME_WIDTH));
  const cap = nameSize * CAP_HEIGHT;
  const nameTop = sideways ? top : top + TARGET + space.md;
  const tok = stickerSize('tok-wave', { height: sideways ? 128 : Math.min(236, width * (short ? 0.44 : 0.56)) });
  const tokTop = sideways ? top : nameTop + cap * 0.62;
  const introTop = sideways ? nameTop + cap + space.lg : tokTop + tok.height + space.md;
  // With large text the lines under the name grow, and on a narrow phone they break in two.
  const grown = (textScale - 1) * (width < 360 ? 200 : 80);
  const start = introTop + TARGET + space.md + (short ? 104 : 124) + grown;

  const { map, lane, parks } = planRoad(width, margin, start, stops.length);
  const textSize = Math.min(44, Math.floor((width * 0.47 - EDGE) / WIDEST_TITLE));

  const total = map.height + 220 + DOCK_SPACE + tray + insets.bottom;

  const focused = useIsFocused();
  const { onScroll, offset, place, ride } = useRide({ lane, parks, middle: width / 2, view: window.height, page: total, covered: DOCK_SPACE + tray + insets.bottom, awake: focused });

  // The tray slides over the lowest stop on screen. If that is the one just
  // picked, move the road up so it stays in sight.
  const reveal = (bottom: number) => {
    const hidden = bottom - offset.get() - (window.height - DOCK_SPACE - traySpace - insets.bottom);
    if (hidden > 0) scroll.current?.scrollTo({ y: offset.get() + hidden, animated: !still });
  };

  useAnimatedReaction(
    () => Math.round(place.get()),
    (now, before) => {
      if (now !== before) scheduleOnRN(setNear, now);
    },
  );

  const driveTo = (index: number) => scroll.current?.scrollTo({ y: scrollFor(index + 1, window.height, total, parks.y), animated: !still });

  // Somebody can swipe to another stop while they are away. Bring that one into view.
  const known = useRef(at);
  const comeBack = useEffectEvent(() => {
    if (known.current === at) return;
    known.current = at;
    const y = map.stops[at]?.y;
    if (y === undefined) return;
    const seenFrom = offset.get() + ROW * 0.4;
    const seenTo = offset.get() + window.height - DOCK_SPACE - tray - insets.bottom - ROW * 0.4;
    if (y < seenFrom || y > seenTo) driveTo(at);
  });
  useEffect(() => {
    if (focused) comeBack();
  }, [focused]);

  const beat = map.stops[near - 1];
  const around = Math.ceil(window.height / ROW / 2) + 1;

  return (
    <InFront>
      <Animated.ScrollView role="main" ref={scroll} scrollEventThrottle={16} onScroll={onScroll} style={styles.page} contentContainerStyle={{ height: total }} showsVerticalScrollIndicator={false}>
        <Country regions={regionsOf(stops.map((s) => s.hue), map.stops, total)} width={window.width} />
        {who === 'dark' ? <Stars width={window.width} /> : null}
        <View style={[styles.column, { width, left: margin, height: total }]}>
          <View style={[styles.corner, { top }]}>
            <RoundButton icon="sliders" label="Settings" onPress={() => router.navigate('/settings')} />
          </View>
          {categories.length > 0 ? (
            <View style={[styles.browse, sideways ? { top: top + TARGET + space.sm, right: EDGE } : { top, left: EDGE }]}>
              <Link href="/categories" asChild>
                <Press aria-label="Browse by category" frame={styles.browseRing} style={styles.browsePill}>
                  <Copy weight="heavy">{sideways || (width < 360 && textScale > 1.2) ? 'Categories' : 'Browse by category'}</Copy>
                </Press>
              </Link>
            </View>
          ) : null}
          <Big lines={[NAME]} size={nameSize} align="center" level={1} style={[styles.across, { top: nameTop }]} />
          <Sticker name="tok-wave" alive height={tok.height} style={[styles.tok, { top: tokTop, left: sideways ? EDGE : (width - tok.width) / 2 }]} />
          <View style={[styles.intro, { top: introTop }]}>
            <TurnCard decks={stops.length} who={who} />
            <RoadTools stops={stops} onJump={driveTo} />
            <SaveNotice />
          </View>

          <RoadStrip curves={map.curves} />
          {beat ? <StopRings key={near} spot={beat} nth={near} place={place} /> : null}
          <Combi lane={lane} ride={ride} />
          {stops.map((stop, i) => {
            const spot = map.stops[i];
            return spot ? (
              <StopRow key={stop.id} stop={stop} index={i} x={spot.x} y={spot.y} width={width} textSize={textSize} fresh={unseenCount(stop, seen)} place={place} awake={Math.abs(i + 1 - near) <= around} onPick={reveal} />
            ) : null;
          })}

          <View style={[styles.end, { top: map.height + space.xxl }]}>
            <Big lines={['End of the B1']} size={40} align="center" level={2} />
            <Copy size="lead" center>
              South Africa is on the other side of the Orange River
            </Copy>
            <Pill label={stops[0] ? `Back up to ${stops[0].town}` : 'Back to the top'} tone="paper" icon="up" onPress={() => scroll.current?.scrollTo({ y: 0, animated: !still })} />
          </View>
        </View>
      </Animated.ScrollView>
    </InFront>
  );
}

const useStyles = themed((color) => StyleSheet.create({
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
}));

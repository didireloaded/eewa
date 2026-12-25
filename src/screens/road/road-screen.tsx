import { router } from 'expo-router';
import { useRef, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Combi } from './combi.tsx';
import { Country, type Region } from './country.tsx';
import { layRoad, ROW } from './geometry.ts';
import { RoadStrip } from './road-strip.tsx';
import { StopRow } from './stop-row.tsx';
import { TurnCard } from './turn-card.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { DOCK_SPACE, TRAY_SPACE } from '@/components/dock.tsx';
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
import { EDGE, PAGE, space, TARGET } from '@/theme/tokens.ts';

const NAME = 'EEWA';
const NAME_WIDTH = widthOf(NAME);
const WIDEST_TITLE = Math.max(...STOPS.flatMap((s) => s.title.map((line) => widthOf(line.toUpperCase()))));

export function RoadScreen() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const short = useShort();
  const sideways = useSideways();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const seen = useStore(seenWords);
  const { at: lastStop, picked } = useStore(trip);
  const tray = playable(picked).length > 0 ? TRAY_SPACE : 0;
  const offset = useRef(0);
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
    const hidden = bottom - offset.current - (window.height - DOCK_SPACE - TRAY_SPACE - insets.bottom);
    if (hidden > 0) scroll.current?.scrollTo({ y: offset.current + hidden, animated: !still });
  };

  return (
    <ScrollView
      ref={scroll}
      scrollEventThrottle={32}
      onScroll={(e) => {
        offset.current = e.nativeEvent.contentOffset.y;
      }}
      style={styles.page} contentContainerStyle={{ height: total }} showsVerticalScrollIndicator={false}>
      <Country regions={regions} width={window.width} />
      <View style={[styles.column, { width, left: margin, height: total }]}>
        <View style={[styles.corner, { top }]}>
          <RoundButton icon="sliders" label="Settings" onPress={() => router.push('/settings')} />
        </View>
        <Big lines={[NAME]} size={nameSize} align="center" level={1} style={[styles.across, { top: nameTop }]} />
        <Sticker name="tok-wave" height={tok.height} style={[styles.tok, { top: tokTop, left: sideways ? EDGE : (width - tok.width) / 2 }]} />
        <View style={[styles.intro, { top: introTop }]}>
          <TurnCard />
          <SaveNotice />
        </View>

        <RoadStrip curves={map.curves} />
        <Combi curves={map.curves} at={at} />
        {STOPS.map((stop, i) => {
          const spot = map.stops[i];
          return spot ? (
            <StopRow key={stop.id} stop={stop} index={i} x={spot.x} y={spot.y} width={width} textSize={textSize} fresh={unseenCount(stop, seen)} here={i === at} onPick={reveal} />
          ) : null;
        })}

        <View style={[styles.end, { top: map.height + space.xxl }]}>
          <Big lines={['End of the B1']} size={40} align="center" level={2} />
          <Copy size="lead" center>
            South Africa is on the other side of the Orange River
          </Copy>
          <Pill label="Back up to Oshikango" tone="paper" icon="up" onPress={() => scroll.current?.scrollTo({ y: 0, animated: !still })} />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  column: { position: 'absolute', top: 0 },
  corner: { position: 'absolute', right: EDGE, zIndex: 1 },
  across: { position: 'absolute', left: 0, right: 0 },
  tok: { position: 'absolute' },
  intro: { position: 'absolute', left: EDGE, right: EDGE, gap: space.md, zIndex: 1 },
  end: { position: 'absolute', left: EDGE, right: EDGE, alignItems: 'center', gap: space.lg },
});

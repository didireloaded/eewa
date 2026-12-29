import { Redirect, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, ScrollView, StyleSheet, useWindowDimensions, View, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Big } from '@/components/big.tsx';
import { RoundButton } from '@/components/buttons.tsx';
import { Choice } from '@/components/choice.tsx';
import { Copy } from '@/components/copy.tsx';
import { Fade } from '@/components/fade.tsx';
import { InFront } from '@/components/front.tsx';
import { PickButton } from '@/components/pick-button.tsx';
import { Rings } from '@/components/rings.tsx';
import { SpeedSign } from '@/components/speed-sign.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { goBack } from '@/components/top-bar.tsx';
import { titleOf, type Stop } from '@/data/stops.ts';
import { unseenCount } from '@/game/bag.ts';
import { sizeFor } from '@/game/fit.ts';
import { useKeys } from '@/lib/keys.ts';
import { useMouse } from '@/lib/pointer.ts';
import { useSideways, useTextScale } from '@/lib/room.ts';
import { wordsLeft } from '@/screens/road/stop-row.tsx';
import { useShelf } from '@/state/crowd.ts';
import { play } from '@/state/go.ts';
import { seenWords } from '@/state/progress.ts';
import { changeSettings, ROUND_LENGTHS, settings } from '@/state/settings.ts';
import { useStore } from '@/state/store.ts';
import { parkAt } from '@/state/trip.ts';
import { themed } from '@/theme/look.ts';
import { EDGE, PAGE, space, TARGET } from '@/theme/tokens.ts';

const PLAY = 80;
/** On a phone held sideways, where the picture stops and the text begins. */
const SPLIT = 0.46;

/** Phones already stop at every page. A browser lets a fast flick skip one unless it is told not to. */
const ONE_AT_A_TIME = Platform.OS === 'web' ? ({ scrollSnapAlign: 'start', scrollSnapStop: 'always' } as ViewStyle) : null;

export function StopScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { stops } = useShelf();
  const first = stops.findIndex((s) => s.id === id);
  if (first === -1) return <Redirect href="/" />;
  return (
    <InFront>
      <StopPager first={first} stops={stops} />
    </InFront>
  );
}

function StopPager({ first, stops }: { first: number; stops: readonly Stop[] }) {
  const styles = useStyles();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const mouse = useMouse();
  const navigation = useNavigation();
  const seconds = useStore(settings).seconds;
  const pager = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(first);
  const stop = stops[index] ?? stops[0]!;

  // Set once. A swipe changes the address and with it `first`, and a phone would jump there under the finger.
  const [opening] = useState(() => ({ x: first * width, y: 0 }));
  // Opens on the right page, and stays on it when the window changes size.
  const page = useRef(first);
  useEffect(() => {
    pager.current?.scrollTo({ x: page.current * width, animated: false });
  }, [width]);

  useEffect(() => parkAt(stop.id), [stop.id]);

  const show = (next: number) => {
    if (next < 0 || next >= stops.length) return;
    pager.current?.scrollTo({ x: next * width, animated: !still });
  };
  useKeys({ ArrowLeft: () => show(index - 1), ArrowRight: () => show(index + 1), Escape: () => goBack() });

  const top = insets.top + space.sm;
  const sideways = useSideways();
  const foot = Math.max(insets.bottom, space.lg) + PLAY + (sideways ? 0 : 40);
  const side = Math.max(EDGE, insets.left, insets.right);
  // The signs and the play button only just share a row on a small phone.
  const tight = (sideways ? width * (1 - SPLIT) - side : width - EDGE * 2) < 320;

  return (
    <View role="main" style={styles.screen}>
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        tabIndex={-1}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={32}
        contentOffset={opening}
        onScroll={(e) => {
          // Measured against the content itself, because while a window is being
          // resized the pages can still have their old width.
          const { contentOffset, contentSize } = e.nativeEvent;
          const next = Math.round((contentOffset.x / contentSize.width) * stops.length);
          if (next === page.current || !stops[next]) return;
          page.current = next;
          setIndex(next);
          navigation.setParams({ id: stops[next].id } as never);
        }}
      >
        {stops.map((s, i) => (
          <View key={s.id} aria-hidden={i !== index} style={[styles.pane, ONE_AT_A_TIME, { width, height }]}>
            {Math.abs(i - index) <= 1 ? <StopPage stop={s} width={width} height={height} top={top + TARGET} foot={foot} side={side} sideways={sideways} here={i === index} /> : null}
          </View>
        ))}
      </ScrollView>

      <View pointerEvents="box-none" style={[styles.bar, { top }, { paddingHorizontal: side }, sideways && styles.barWide]}>
        <RoundButton icon="back" label="Back to the road" onPress={goBack} />
        <Copy size="lead" weight="heavy" center numberOfLines={1} style={styles.town}>
          {stop.town}
        </Copy>
        <PickButton id={stop.id} name={titleOf(stop)} />
      </View>

      {mouse ? (
        <View pointerEvents="box-none" style={[styles.sides, { left: side, right: side }, sideways && styles.sidesLow]}>
          {index > 0 ? <RoundButton icon="back" label={`Previous stop, ${stops[index - 1]?.town}`} onPress={() => show(index - 1)} /> : <View />}
          {index < stops.length - 1 ? <RoundButton icon="next" label={`Next stop, ${stops[index + 1]?.town}`} onPress={() => show(index + 1)} /> : <View />}
        </View>
      ) : null}

      <View pointerEvents="box-none" style={[styles.foot, { paddingBottom: Math.max(insets.bottom, space.lg) }, sideways && [styles.footWide, { left: width * SPLIT, paddingRight: side }]]}>
        <View style={[styles.dots, sideways && styles.dotsWide]} aria-hidden>
          {stops.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotHere]} />
          ))}
        </View>
        <View style={styles.controls}>
          <View style={styles.length}>
            <Copy size="small" weight="strong">
              Seconds per round
            </Copy>
            <Choice
              label="Seconds per round"
              options={ROUND_LENGTHS}
              value={seconds}
              onChange={(value) => changeSettings({ seconds: value })}
              name={(value) => `${value} seconds`}
              gap={tight ? space.xs : space.sm}
              render={(value, on) => <SpeedSign value={value} size={tight ? TARGET : TARGET + 4} dim={!on} />}
            />
          </View>
          <RoundButton icon="play" tone="ink" size={tight ? 64 : PLAY} label={`Play ${titleOf(stop)}`} onPress={() => play([stop.id])} />
        </View>
      </View>
    </View>
  );
}

type PageProps = { stop: Stop; width: number; height: number; top: number; foot: number; side: number; sideways: boolean; here: boolean };

function StopPage({ stop, width, height, top, foot, side, sideways, here }: PageProps) {
  const styles = useStyles();
  const fresh = unseenCount(stop, useStore(seenWords));
  const column = sideways ? width * (1 - SPLIT) - side - EDGE : Math.min(width, PAGE) - EDGE * 2;
  const tallest = sideways ? (height - top - foot - 92) / stop.title.length : height < 700 ? 60 : 96;
  const size = Math.max(32, sizeFor(stop.title, column, Math.min(96, Math.floor(tallest))));
  // Large text pushes the picture to be smaller, or its last lines would end up behind the speed signs.
  const textScale = useTextScale();
  const text = stop.title.length * size + 40 + 78 * textScale;
  const room = sideways ? height - space.lg * 2 : Math.max(textScale > 1.2 ? 80 : 150, height - top - foot - text - 40);
  const natural = stickerSize(stop.art, { area: Math.min(300, column * 0.82) });
  const fit = Math.min(1, room / natural.height, (sideways ? width * SPLIT * 0.72 : column) / natural.width);
  const align = sideways ? 'left' : 'center';

  const art = (
    <View style={[styles.art, sideways ? { width: width * SPLIT } : { height: room }]}>
      <Rings size={Math.min(width * 1.04, room * 1.34, 460)} />
      <Sticker name={stop.art} alive width={natural.width * fit} lean={stop.lean} />
    </View>
  );
  const words = (
    <>
      <Big lines={stop.title} size={size} align={align} level={1} label={titleOf(stop)} />
      <View style={sideways ? styles.aboutWide : styles.about}>
        <Copy size={sideways ? 'body' : 'lead'} center={!sideways}>
          {stop.about}
        </Copy>
        <Copy weight="heavy" center={!sideways}>
          {wordsLeft(fresh, stop.words.length)}
        </Copy>
      </View>
    </>
  );

  return (
    <View style={styles.fill}>
      <Fade hue={stop.hue} />
      {sideways ? (
        <View style={styles.pageWide}>
          {art}
          <View style={[styles.textWide, { paddingTop: top, paddingBottom: foot, paddingRight: side }]}>{words}</View>
        </View>
      ) : (
        <ScrollView {...(!here && { tabIndex: -1 as const })} contentContainerStyle={[styles.page, { paddingTop: top, paddingBottom: foot, minHeight: height }]} showsVerticalScrollIndicator={false}>
          {art}
          {words}
        </ScrollView>
      )}
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  screen: { flex: 1, overflow: 'hidden' },
  fill: { flex: 1 },
  pane: { overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', alignItems: 'center', gap: space.md, width: '100%', maxWidth: PAGE, marginHorizontal: 'auto' },
  town: { flex: 1 },
  sides: { position: 'absolute', top: '34%', flexDirection: 'row', justifyContent: 'space-between' },
  page: { alignItems: 'center', justifyContent: 'center', gap: space.xl, paddingHorizontal: EDGE },
  art: { alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  about: { maxWidth: 320, gap: space.xs },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', gap: space.lg, paddingHorizontal: EDGE },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: color.mute },
  dotHere: { width: 22, backgroundColor: color.ink },
  controls: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', width: '100%', maxWidth: PAGE - EDGE * 2 },
  length: { gap: space.sm },
  barWide: { maxWidth: '100%' },
  sidesLow: { top: 'auto', bottom: space.lg, right: 'auto', gap: space.sm },
  footWide: { alignItems: 'stretch', paddingLeft: 0 },
  dotsWide: { display: 'none' },
  pageWide: { flex: 1, flexDirection: 'row' },
  textWide: { flex: 1, justifyContent: 'center', gap: space.md },
  aboutWide: { gap: space.xs },
}));

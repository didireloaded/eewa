import { StyleSheet, View } from 'react-native';

import { wordsLeft } from './road/stop-row.tsx';
import { Big } from '@/components/big.tsx';
import { Copy } from '@/components/copy.tsx';
import { Icon } from '@/components/icon.tsx';
import { Page } from '@/components/page.tsx';
import { PickButton } from '@/components/pick-button.tsx';
import { Press } from '@/components/press.tsx';
import { Sticker, stickerSize } from '@/components/sticker.tsx';
import { goBack, TopBar } from '@/components/top-bar.tsx';
import { categoryName, type Category } from '@/data/categories.ts';
import { unseenCount } from '@/game/bag.ts';
import { LINE_STEP, sizeFor } from '@/game/fit.ts';
import { useKeys } from '@/lib/keys.ts';
import { useColumn, useShort, useSideways } from '@/lib/room.ts';
import { useShelf } from '@/state/crowd.ts';
import { play } from '@/state/go.ts';
import { usePicked } from '@/state/library.ts';
import { seenWords } from '@/state/progress.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space, TARGET, type as text } from '@/theme/tokens.ts';

const BORDER = 6;

/** The same cards as on the road, sorted by subject. */
export function CategoriesScreen() {
  const styles = useStyles();
  const column = useColumn();
  const short = useShort();
  const title = useSideways() ? ['Browse by category'] : ['Browse by', 'category'];
  const { categories } = useShelf();
  const seen = useStore(seenWords);
  const tray = usePicked().length > 0;
  useKeys({ Escape: () => goBack() });

  // One size for all ten names, so none of them looks more important.
  const art = Math.min(132, column * 0.36);
  const room = column - BORDER * 2 - art - space.xl - space.lg;
  const size = Math.min(40, ...categories.map((c) => sizeFor(c.title, room, 40)));
  // Room for a name of two lines, the count, and the buttons under them.
  const height = BORDER * 2 + space.xl + size * LINE_STEP * 2 + space.sm + text.body * 1.5 + space.md + TARGET + space.lg;

  return (
    <Page hue="sun" docked tray={tray}>
      <TopBar label="Back to the road" />
      <View style={styles.head}>
        <Big lines={title} size={sizeFor(title, column, short ? 68 : 84)} level={1} />
        <Copy size="lead">Cards from the road, sorted by subject. Tap one to play it, or use the plus to mix a few.</Copy>
      </View>
      <View role="list" style={styles.list}>
        {categories.map((category, i) => (
          <CategoryCard key={category.id} category={category} left={i % 2 === 1} art={art} size={size} height={height} fresh={unseenCount(category, seen)} />
        ))}
      </View>
    </Page>
  );
}

type CardProps = { category: Category; left: boolean; art: number; size: number; height: number; fresh: number };

function CategoryCard({ category, left, art, size, height, fresh }: CardProps) {
  const styles = useStyles();
  const color = useColor();
  const name = categoryName(category);
  const status = wordsLeft(fresh, category.words.length);
  const natural = stickerSize(category.art, { area: art });
  const fit = Math.min(1, (height - BORDER * 2 - space.xl) / natural.height, art / natural.width);
  const start = left ? art + space.xl : space.lg;

  return (
    <View role="listitem" style={{ height }}>
      <Press
        role="button"
        aria-label={`Play ${name}, ${status}`}
        onPress={() => play([category.id])}
        frame={[StyleSheet.absoluteFill, styles.ring]}
        style={[styles.face, { height, backgroundColor: color[category.hue] }]}
      >
        <View style={[styles.art, left ? { left: space.sm } : { right: space.sm }, { width: art }]}>
          <Sticker name={category.art} alive width={natural.width * fit} lean={category.lean} />
        </View>
        <View style={[styles.text, { left: start }]}>
          <Big lines={category.title} size={size} hidden />
          <Copy weight="heavy">{status}</Copy>
        </View>
        <View style={[styles.play, { left: start }]}>
          <Icon name="play" tone={color.paper} />
        </View>
      </Press>
      <View style={[styles.pick, { left: BORDER + start + TARGET + space.sm }]}>
        <PickButton id={category.id} name={name} />
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  head: { gap: space.lg },
  list: { gap: space.lg },
  ring: { borderRadius: radius.card },
  face: { borderRadius: radius.card, borderWidth: BORDER, borderColor: color.paper },
  art: { position: 'absolute', top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  text: { position: 'absolute', top: space.xl, gap: space.sm },
  play: { position: 'absolute', bottom: space.lg, width: TARGET, height: TARGET, borderRadius: TARGET / 2, backgroundColor: color.ink, alignItems: 'center', justifyContent: 'center' },
  pick: { position: 'absolute', bottom: BORDER + space.lg },
}));

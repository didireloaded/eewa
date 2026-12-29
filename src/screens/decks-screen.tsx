import { Link, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Big } from '@/components/big.tsx';
import { Pill, RoundButton } from '@/components/buttons.tsx';
import { Copy } from '@/components/copy.tsx';
import { Page } from '@/components/page.tsx';
import { PickButton } from '@/components/pick-button.tsx';
import { Press } from '@/components/press.tsx';
import { Rings } from '@/components/rings.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Sticker } from '@/components/sticker.tsx';
import { fitWord, sizeFor } from '@/game/fit.ts';
import { deckProblems, MIN_WORDS } from '@/game/words.ts';
import { useColumn, useShort, useUsableHeight } from '@/lib/room.ts';
import { play } from '@/state/go.ts';
import { usePicked } from '@/state/library.ts';
import { ownDecks, type OwnDeck } from '@/state/own-decks.ts';
import { useStore } from '@/state/store.ts';
import { useColor, themed } from '@/theme/look.ts';
import { radius, space } from '@/theme/tokens.ts';

const write = () => router.navigate({ pathname: '/deck/[id]', params: { id: 'new' } });

export function DecksScreen() {
  const styles = useStyles();
  const decks = useStore(ownDecks);
  const short = useShort();
  const title = short ? ['My decks'] : ['My', 'decks'];
  const size = sizeFor(title, useColumn(), short ? 76 : 92);
  const tok = Math.max(120, Math.min(212, Math.round(useUsableHeight() * 0.26)));
  const tray = usePicked().length > 0;
  return (
    <Page hue="iris" docked tray={tray}>
      <View style={styles.head}>
        <Big lines={title} size={size} level={1} />
        {decks.length > 0 && !short ? <Sticker name="cards" alive area={132} lean={8} style={styles.cards} /> : null}
      </View>
      <SaveNotice />
      {decks.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.art}>
            <Rings size={tok * 1.35} />
            <Sticker name="tok-write" alive height={tok} />
          </View>
          <Copy size="title" weight="heavy" center>
            A deck only your people get
          </Copy>
          <Copy size="lead" center style={styles.narrow}>
            Nicknames, teachers, that one uncle. {MIN_WORDS} words is enough to play.
          </Copy>
          <Pill label="Write a deck" icon="pencil" onPress={write} />
        </View>
      ) : (
        <>
          <View style={styles.list}>
            {decks.map((deck, i) => (
              <DeckCard key={deck.id} deck={deck} lean={i % 2 === 0 ? -1.2 : 1.2} />
            ))}
          </View>
          <Pill label="Write another deck" icon="pencil" onPress={write} />
        </>
      )}
    </Page>
  );
}

function DeckCard({ deck, lean }: { deck: OwnDeck; lean: number }) {
  const styles = useStyles();
  const color = useColor();
  const problems = deckProblems(deck);
  const name = deck.name.trim() || 'No name yet';
  const short = MIN_WORDS - deck.words.length;
  const status = short > 0 ? `${short} more ${short === 1 ? 'word' : 'words'} to go` : `${deck.words.length} words`;
  const { lines, size } = fitWord(name, Math.min(280, useColumn() - 44), 80, 48, 2);

  return (
    <View style={[styles.card, { backgroundColor: color[deck.hue], transform: [{ rotate: `${lean}deg` }] }]}>
      <Link href={{ pathname: '/deck/[id]', params: { id: deck.id } }} asChild>
        <Press aria-label={`Edit ${name}, ${status}`} style={styles.open}>
          <Big lines={lines} size={size} hidden />
          <Copy weight="heavy">{problems.length > 0 && short <= 0 ? 'Needs a name' : status}</Copy>
        </Press>
      </Link>
      <View style={styles.buttons}>
        <RoundButton icon="pencil" label={`Edit ${name}`} onPress={() => router.navigate({ pathname: '/deck/[id]', params: { id: deck.id } })} />
        {problems.length === 0 ? (
          <>
            <PickButton id={deck.id} name={name} />
            <RoundButton icon="play" tone="ink" label={`Play ${name}`} onPress={() => play([deck.id])} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  head: { paddingTop: space.xxl, zIndex: 1 },
  cards: { position: 'absolute', right: 0, bottom: 0 },
  empty: { alignItems: 'center', gap: space.lg },
  art: { alignItems: 'center', justifyContent: 'center' },
  narrow: { maxWidth: 320, marginBottom: space.sm },
  list: { gap: space.xl, paddingVertical: space.sm },
  card: { borderRadius: radius.card, borderWidth: 6, borderColor: color.paper, padding: space.lg, gap: space.lg },
  open: { gap: space.md },
  buttons: { flexDirection: 'row', justifyContent: 'flex-end', gap: space.sm },
}));

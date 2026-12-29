import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState, Platform, StyleSheet, View } from 'react-native';

import { Ask } from '@/components/ask.tsx';
import { Big } from '@/components/big.tsx';
import { Pill, RoundButton, TextButton } from '@/components/buttons.tsx';
import { Choice } from '@/components/choice.tsx';
import { Copy } from '@/components/copy.tsx';
import { Field } from '@/components/field.tsx';
import { Icon } from '@/components/icon.tsx';
import { Page } from '@/components/page.tsx';
import { Press } from '@/components/press.tsx';
import { SaveNotice } from '@/components/save-notice.tsx';
import { Status, useSpoken } from '@/components/status.tsx';
import { goBack, TopBar } from '@/components/top-bar.tsx';
import { deckProblems, MAX_NAME_LENGTH, MAX_WORDS, MIN_WORDS, readTypedWords } from '@/game/words.ts';
import { play } from '@/state/go.ts';
import { newDeck, ownDecks, removeDeck, saveDeck, type OwnDeck } from '@/state/own-decks.ts';
import { trip } from '@/state/trip.ts';
import { useColor, themed } from '@/theme/look.ts';
import { font, HUES, radius, space, TARGET, type Hue } from '@/theme/tokens.ts';

const HUE_NAMES: Record<Hue, string> = { sun: 'Yellow', leaf: 'Green', sky: 'Blue', coral: 'Coral', iris: 'Purple' };

export function DeckEditorScreen() {
  const styles = useStyles();
  const color = useColor();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [deck, setDeck] = useState<OwnDeck>(() => ownDecks.get().find((d) => d.id === id) ?? newDeck());
  const [typed, setTyped] = useState('');
  const [note, setNote] = useState('');
  const [gone, setGone] = useState<{ word: string; at: number } | null>(null);
  const [asking, setAsking] = useState(false);
  useSpoken(gone ? `${gone.word} is out` : '');

  // Every change is kept straight away, so nobody loses words to a phone call.
  const change = (next: Partial<OwnDeck>) => {
    const deckNow = { ...deck, ...next };
    setDeck(deckNow);
    if (deckNow.name.trim() || deckNow.words.length > 0) saveDeck(deckNow);
    else removeDeck(deckNow.id);
  };

  // Words still in the box when somebody leaves belong to the deck too. A phone may
  // close the app while it is in the background, so they are written down then as
  // well, and go back to being typed words once somebody is here again.
  const deleted = useRef(false);
  const lent = useRef(false);
  const keepTyped = useEffectEvent(() => {
    const extra = readTypedWords(typed, deck.words);
    if (deleted.current || extra.length === 0) return;
    saveDeck({ ...deck, words: [...extra.reverse(), ...deck.words] });
    lent.current = true;
  });
  const takeBack = useEffectEvent(() => {
    if (!lent.current) return;
    lent.current = false;
    change({});
  });
  useEffect(() => {
    const away = AppState.addEventListener('change', (state) => (state === 'active' ? takeBack() : keepTyped()));
    return () => {
      away.remove();
      keepTyped();
    };
  }, []);

  const add = () => {
    const fresh = readTypedWords(typed, deck.words);
    const tried = readTypedWords(typed).length;
    if (fresh.length > 0) change({ words: [...fresh.reverse(), ...deck.words] });
    const skipped = tried - fresh.length;
    setNote(tried === 0 ? 'Type a word first' : skipped > 0 ? `${skipped} already in the deck${deck.words.length + fresh.length >= MAX_WORDS ? ', or the deck is full' : ''}` : '');
    setGone(null);
    if (tried > 0) setTyped('');
  };

  // Play takes the words in the box along, so they count here too.
  const words = [...readTypedWords(typed, deck.words), ...deck.words];
  const problems = deckProblems({ ...deck, words });
  const short = MIN_WORDS - words.length;
  const missing = [
    ...(problems.includes('name-missing') ? ['a name'] : []),
    ...(problems.includes('too-few-words') ? [`${short} more ${short === 1 ? 'word' : 'words'}`] : []),
  ].join(' and ');
  const exists = deck.name.trim() !== '' || deck.words.length > 0;

  return (
    <Page hue={deck.hue}>
      <TopBar label="Back to my decks">{exists ? <RoundButton icon="trash" label="Delete this deck" onPress={() => setAsking(true)} /> : null}</TopBar>
      <SaveNotice />

      <View style={styles.block}>
        <Copy weight="heavy">
          Name of the deck
        </Copy>
        <Field
          aria-label="Name of the deck"
          value={deck.name}
          onChangeText={(name) => change({ name })}
          maxLength={MAX_NAME_LENGTH}
          autoCapitalize="words"
          autoCorrect={false}
          returnKeyType="done"
          placeholder="Family jokes"
          placeholderTextColor={color.mute}
          style={styles.name}
        />
        <Choice
          label="Colour of the deck"
          options={HUES}
          value={deck.hue}
          onChange={(hue) => change({ hue })}
          name={(hue) => HUE_NAMES[hue]}
          gap={space.sm}
          render={(hue, on) => (
            <View style={[styles.swatch, { backgroundColor: color[hue] }]}>{on ? <Icon name="check" /> : null}</View>
          )}
        />
      </View>

      <View style={styles.block}>
        <Copy weight="heavy">
          Add words
        </Copy>
        <Field
          aria-label="Add words"
          value={typed}
          onChangeText={(text) => {
            setTyped(text);
            setNote('');
          }}
          multiline
          textAlignVertical="top"
          placeholder={'One on each line,\nor commas in between'}
          placeholderTextColor={color.inkSoft}
          style={styles.words}
        />
        <View style={styles.addRow}>
          <Status weight="strong" style={styles.grow}>
            {note}
          </Status>
          <Pill label="Add to the deck" icon="plus" onPress={add} />
        </View>
      </View>

      <View style={styles.block}>
        <Big lines={[`${deck.words.length} ${deck.words.length === 1 ? 'word' : 'words'}`]} size={40} level={2} />
        {gone ? (
          <View role="status" style={styles.gone}>
            <Copy weight="strong" style={styles.grow} numberOfLines={1}>
              {gone.word} is out
            </Copy>
            <TextButton
              label="Put it back"
              onPress={() => {
                change({ words: [...deck.words.slice(0, gone.at), gone.word, ...deck.words.slice(gone.at)] });
                setGone(null);
              }}
            />
          </View>
        ) : null}
        {deck.words.length === 0 ? (
          <Copy size="lead">Nothing here yet. Things people can act out work best.</Copy>
        ) : (
          <View style={styles.chips}>
            {deck.words.map((word, at) => (
              <Press
                key={word}
                role="button"
                aria-label={`Take out ${word}`}
                onPress={() => {
                  change({ words: deck.words.filter((w) => w !== word) });
                  setGone({ word, at });
                }}
                style={styles.chip}
              >
                <Copy weight="strong" style={styles.chipText}>
                  {word}
                </Copy>
                <Icon name="close" size={16} tone={color.inkSoft} />
              </Press>
            ))}
          </View>
        )}
      </View>

      <View style={styles.block}>
        {missing ? (
          <Copy size="lead" weight="strong" center>
            Needs {missing} before you can play it
          </Copy>
        ) : (
          <Pill
            label="Play this deck"
            icon="play"
            onPress={() => {
              if (typed.trim()) add();
              play([deck.id]);
            }}
          />
        )}
        {exists ? <Copy center>{Platform.OS === 'web' ? 'Saved in this browser as you type' : 'Saved on this phone as you type'}</Copy> : null}
      </View>

      <Ask
        open={asking}
        title={['Delete', 'this deck']}
        text={`${deck.name.trim() || 'This deck'} and its ${deck.words.length} ${deck.words.length === 1 ? 'word' : 'words'} will be gone for good.`}
        yes="Delete deck"
        no="Keep it"
        onYes={() => {
          deleted.current = true;
          removeDeck(deck.id);
          trip.set((t) => ({ ...t, picked: t.picked.filter((p) => p !== deck.id) }));
          setAsking(false);
          if (router.canGoBack()) goBack();
          else router.replace('/decks');
        }}
        onNo={() => setAsking(false)}
      />
    </Page>
  );
}

const useStyles = themed((color) => StyleSheet.create({
  block: { gap: space.md },
  grow: { flex: 1 },
  name: {
    minHeight: 72,
    fontFamily: font.big,
    fontSize: 32,
    textTransform: 'uppercase',
  },
  swatch: { width: TARGET, height: TARGET, borderRadius: TARGET / 2, borderWidth: 4, borderColor: color.paper, alignItems: 'center', justifyContent: 'center' },
  words: { minHeight: 104, paddingVertical: space.md, fontFamily: font.regular, fontSize: 17, lineHeight: 24 },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  gone: { flexDirection: 'row', alignItems: 'center', paddingLeft: space.lg, borderRadius: radius.field, backgroundColor: color.paper },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: TARGET, flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingLeft: space.lg, paddingRight: space.md, borderRadius: radius.field, backgroundColor: color.paper },
  chipText: { flexShrink: 1 },
}));

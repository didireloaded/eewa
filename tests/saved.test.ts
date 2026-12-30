import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import test from 'node:test';

/** Stands in for the phone's storage, which only exists on a phone. */
const phone = new Map<string, string>();
/** Keys it refuses to write, the way a full phone does. */
const full = new Set<string>();
/** Keys it fails to read, and how many times still. */
const stuck = new Map<string, number>();
Object.assign(globalThis, { phone, full, stuck });
const STAND_IN = `export default {
  getItem: async (key) => {
    const times = globalThis.stuck.get(key) ?? 0;
    globalThis.stuck.set(key, times - 1);
    if (times > 0) throw new Error('Cannot read');
    return globalThis.phone.get(key) ?? null;
  },
  setItem: async (key, text) => {
    if (globalThis.full.has(key)) throw new Error('No space left');
    globalThis.phone.set(key, text);
  },
}`;
registerHooks({
  resolve: (name, context, next) =>
    name === '@react-native-async-storage/async-storage'
      ? { url: `data:text/javascript,${encodeURIComponent(STAND_IN)}`, shortCircuit: true }
      : next(name, context),
});

const { ownDecks, readOwnDecks, removeDeck, saveDeck } = await import('../src/state/own-decks.ts');
const { lineup, match, readLineup, readMatch } = await import('../src/state/teams.ts');
const { loadSaved, saveTrouble } = await import('../src/state/saved.ts');
const { answer, begin, closeRound, finish, live, setPlan } = await import('../src/state/live.ts');
const { readSeen, seenWords } = await import('../src/state/progress.ts');
const { sip } = await import('../src/state/sips.ts');
const { adult, crowd, crowdNow, toggleHidden } = await import('../src/state/crowd.ts');
const { playable } = await import('../src/state/library.ts');
const { MAX_TEAMS, newMatch, TEAM_IDS } = await import('../src/game/match.ts');
const { beginTurn, drove, endTurn, leaveTurn, holdTurn, mark, race, readRace, turn } = await import('../src/state/race.ts');
const { newRace } = await import('../src/game/race.ts');

/** Saving happens a moment later, one after the other. */
const written = () => new Promise((done) => setTimeout(done, 5));

const deck = (id: string, name = 'Family') => ({ id, name, hue: 'sun', words: ['Ouma', 'Oupa', 'Kapana', 'Braai', 'Donkey'] });

test('only decks this app could have made are read back, each once', () => {
  const read = readOwnDecks([deck('own-a1'), deck('own-a1'), deck('constructor'), deck('kasi'), deck('own-b2'), null, 'x']);
  assert.deepEqual(read.map((d) => d.id), ['own-a1', 'own-b2']);
});

test('names read back are clean and short enough', () => {
  assert.equal(readOwnDecks([deck('own-a1', `Tate\u202e ${'x'.repeat(90)}`)])[0]?.name.length, 24);
  assert.equal(readLineup({ names: { oryx: 'The\u0000 Oryx' } }).names.oryx, 'The Oryx');
});

test('a line-up keeps the order of play, and one saved before there were more animals still opens', () => {
  assert.deepEqual(readLineup({ playing: ['rhino', 'oryx', 'rhino', 'dodo'], names: {}, rounds: 2 }).playing, ['rhino', 'oryx']);
  const old = readLineup({ playing: ['oryx', 'seal'], names: { oryx: 'A', flamingo: 'B', warthog: 'C', seal: 'D' }, rounds: 3 });
  assert.deepEqual([old.playing, old.names.seal, old.names.lion], [['oryx', 'seal'], 'D', 'Lion']);
  assert.equal(readLineup({ playing: TEAM_IDS }).playing.length, MAX_TEAMS);
});

test('a team can only be in a saved game once', () => {
  const team = { id: 'oryx', name: 'Oryx', scores: [3] };
  assert.equal(readMatch({ teams: [team, team], rounds: 3 }), null);
  assert.equal(readMatch({ teams: [team, { ...team, id: 'flamingo', name: ' ' }], rounds: 3 })?.teams[1]?.name.trim().length !== 0, true);
});

test('saved data that cannot be read is set aside, not wiped', async () => {
  const broken = '[{"id":"own-a1","name":"Fam';
  phone.set('eewa/1/own-decks', broken);
  await loadSaved();
  assert.equal(phone.get('eewa/1/own-decks.bad'), broken);
  assert.equal(saveTrouble.get(), true);

  saveDeck(readOwnDecks([deck('own-c3')])[0]!);
  await written();
  assert.equal(ownDecks.get().length, 1);
  assert.match(phone.get('eewa/1/own-decks') ?? '', /own-c3/);
  assert.equal(phone.get('eewa/1/own-decks.bad'), broken);
});

test('what could not be read is never written over', async () => {
  const [key, before] = ['eewa/1/own-decks', phone.get('eewa/1/own-decks')];
  const good = JSON.stringify([deck('own-g7', 'Good')]);
  const add = async (id: string) => { saveDeck(readOwnDecks([deck(id)])[0]!); await written(); };

  phone.set(key, good);
  stuck.set(key, 1);
  await loadSaved();
  assert.deepEqual([ownDecks.get()[0]?.id, saveTrouble.get()], ['own-g7', false], 'a second try is enough');

  stuck.set(key, 2);
  await loadSaved();
  await add('own-h8');
  assert.deepEqual([phone.get(key), saveTrouble.get()], [good, true], 'decks nobody has seen stay');
  await loadSaved();
  assert.deepEqual([ownDecks.get().map((d) => d.id), saveTrouble.get()], [['own-g7'], false], 'and are back next time');

  phone.set(key, '[{"broken');
  full.add(`${key}.bad`);
  await loadSaved();
  await add('own-i9');
  assert.deepEqual([phone.get(key), saveTrouble.get()], ['[{"broken', true], 'no room to set it aside');
  full.clear();
  await add('own-j1');
  assert.equal(phone.get(`${key}.bad`), '[{"broken');
  assert.match(phone.get(key) ?? '', /own-i9.*own-j1/);
  assert.equal(saveTrouble.get(), false);

  phone.set(key, before!);
  await loadSaved();
});

test('the warning stays until the list that failed is saved', async () => {
  saveDeck(readOwnDecks([deck('own-c3', 'Cousins')])[0]!);
  await written();
  assert.equal(saveTrouble.get(), false);

  full.add('eewa/1/own-decks');
  saveDeck(readOwnDecks([deck('own-d4')])[0]!);
  await written();
  lineup.set((l) => ({ ...l, rounds: 5 }));
  await written();
  assert.equal(saveTrouble.get(), true, 'another list that did save must not hide it');

  full.clear();
  saveDeck(readOwnDecks([deck('own-e5')])[0]!);
  await written();
  assert.equal(saveTrouble.get(), false);
});

test('a team keeps its points when the app closes on the results page', async () => {
  const onPhone = () => readMatch(JSON.parse(phone.get('eewa/1/match') ?? 'null'));
  match.set(newMatch([{ id: 'oryx', name: '' }, { id: 'seal', name: '' }], 2));
  assert.equal(setPlan(['kids']), true);
  begin();
  answer('right');
  await written();
  assert.deepEqual(onPhone()?.teams[0]?.scores, [], 'a round that is still going gives nothing');

  finish();
  await written();
  assert.deepEqual(onPhone()?.teams.map((t) => t.scores), [[1], []]);
  assert.equal(onPhone()?.played, 1);
  answer('pass');
  closeRound();
  await written();
  assert.equal(live.get(), null);
  assert.deepEqual(match.get()?.teams[0]?.scores, [1]);
  assert.deepEqual(onPhone()?.teams.map((t) => t.scores), [[1], []], 'and they are not counted twice');
});

test('a deleted deck takes its list of shown words with it', () => {
  seenWords.set(['own-c3:ouma', 'own-c33:ouma', 'tura']);
  removeDeck('own-c3');
  assert.deepEqual(seenWords.get(), ['own-c33:ouma', 'tura']);
});

test('shown words saved per deck by an older version are kept, each once', () => {
  assert.deepEqual(readSeen({ kasi: ['tura', 'aweh', 3], 'cat-slang': ['aweh'], 'own-c3': ['aweh'] }), ['tura', 'aweh', 'own-c3:aweh']);
  assert.deepEqual(readSeen(['tura', 'tura', null]), ['tura']);
  assert.deepEqual(readSeen('x'), []);
});

test('a word somebody wrote is not used up by the same word on the road', () => {
  const [mine] = playable(['own-f6'], readOwnDecks([deck('own-f6')]));
  assert.deepEqual(mine?.words[3], { id: 'own-f6:braai', text: 'Braai' });
});

test('a deck that got too short is not playable, whoever asks', () => {
  const five = readOwnDecks([deck('own-f6')]);
  const four = [{ ...five[0]!, words: five[0]!.words.slice(1) }];
  assert.equal(playable(['own-f6'], five).length, 1);
  assert.equal(playable(['own-f6'], four).length, 0);
  assert.equal(playable(['own-f6', 'kids'], []).length, 1);
});

test('a tie-breaker survives closing the app, points on the results page included', () => {
  const teams = [{ id: 'oryx', name: 'A', scores: [3] }, { id: 'seal', name: 'B', scores: [3] }, { id: 'lion', name: 'C', scores: [1] }];
  const read = (decider: unknown, pending?: number) => readMatch({ teams, rounds: 1, decider, pending })?.decider;
  assert.deepEqual(read({ teams: ['oryx', 'seal'], scores: [2] }), { teams: ['oryx', 'seal'], scores: [2] });
  assert.deepEqual(read({ teams: ['oryx', 'seal'], scores: [2] }, 4), { teams: ['oryx', 'seal'], scores: [2, 4] });
  assert.equal(read({ teams: ['oryx', 'lion'], scores: [] }), undefined, 'a team that was behind cannot be in it');
  assert.equal(read({ teams: 'oryx', scores: [] }), undefined);
});

test('before anybody has said who plays, it is a family', () => {
  crowd.set(null);
  adult.set(null);
  setPlan(['after-dark']);
  assert.deepEqual(playable(['after-dark', 'kasi']).map((d) => d.id), ['kasi']);
  assert.equal(playable(['kasi'])[0]?.words.some((w) => w.grown), false);
});

test('somebody under 18, or never asked, gets no adult card, whatever was saved', () => {
  for (const age of [null, false]) {
    for (const who of ['adults', 'dark'] as const) {
      adult.set(age);
      crowd.set(who);
      assert.equal(crowdNow(), 'family');
      assert.deepEqual(playable(['after-dark', 'too-soon']), []);
      assert.equal(playable(['kasi'])[0]?.words.some((w) => w.grown), false);
    }
  }
  adult.set(true);
  crowd.set('adults');
  assert.deepEqual(playable(['after-dark', 'kasi']).map((d) => d.id), ['after-dark', 'kasi']);
  crowd.set('dark');
  assert.deepEqual(playable(['kasi', 'too-soon']).map((d) => d.id), ['too-soon']);
  crowd.set('kids');
  assert.equal(crowdNow(), 'kids');
});

test('the phone keeps a yes or no, never an age', async () => {
  adult.set(true);
  await written();
  assert.equal(phone.get('eewa/1/adult'), 'true');
});

test('only a round in After dark ends with a card for the group', () => {
  adult.set(true);
  const play = (who: 'adults' | 'dark', deck: string) => {
    crowd.set(who);
    setPlan([deck]);
    begin();
    answer('right');
    finish();
    const got = sip.get();
    closeRound();
    return got;
  };
  assert.equal(play('adults', 'kasi'), null);
  assert.ok(play('dark', 'too-soon'));
  assert.equal(play('adults', 'kasi'), null, 'and it does not stay for the next one');
  crowd.set('family');
});

test('a card put away does not come back until it is taken out again', () => {
  const has = () => playable(['up-north'])[0]?.words.some((w) => w.id === 'oshifima');
  toggleHidden('oshifima');
  assert.equal(has(), false);
  toggleHidden('oshifima');
  assert.equal(has(), true);
});

const PAIR = [{ id: 'oryx', name: 'Oryx' }, { id: 'seal', name: 'Seal' }] as const;
/** One turn in which this many passengers get out. */
const ride = (out: number) => {
  assert.equal(beginTurn(), true);
  for (let i = 0; i < out; i++) mark(i, 'out');
  if (out < 6) { holdTurn(); endTurn(); }
};

test('the race is on the phone as soon as a turn is over, and not before', async () => {
  const onPhone = () => readRace(JSON.parse(phone.get('eewa/1/race') ?? 'null'));
  race.set(newRace(PAIR));
  beginTurn();
  const six = turn.get()!.seats.map((s) => s.word.id);
  assert.ok(six.every((id) => seenWords.get().includes(id)), 'the words count as shown');
  mark(0, 'out');
  await written();
  assert.equal(onPhone()?.played, 0);
  leaveTurn();
  assert.deepEqual([turn.get(), race.get()?.played], [null, 0], 'left half way, the same team is up');

  ride(4);
  await written();
  assert.deepEqual([onPhone()?.teams[0].at, onPhone()?.played, turn.get()?.phase], [4, 1, 'over']);
  assert.deepEqual([drove.get()?.id, drove.get()?.from, drove.get()?.to], ['oryx', 0, 4]);
});

test('the road can tell how many were right and how many were wrong', () => {
  race.set(newRace(PAIR));
  beginTurn();
  for (let i = 0; i < 6; i++) mark(i, i < 4 ? 'out' : 'missed');
  assert.deepEqual([drove.get()?.right, drove.get()?.wrong, race.get()?.teams[0].at], [4, 2, 4]);
});

test('a race leaves the team match and its scores alone', () => {
  const before = newMatch([{ id: 'lion', name: '' }, { id: 'rhino', name: '' }], 2);
  match.set(before);
  race.set(newRace(PAIR));
  ride(6);
  assert.equal(match.get(), before);
  match.set(null);
});

test('in After dark a race deals a dare once both have driven, for the combi that is behind', () => {
  adult.set(true);
  crowd.set('dark');
  race.set(newRace(PAIR));
  ride(5);
  assert.equal(sip.get(), null, 'the seal has not had its turn');
  ride(2);
  assert.equal(sip.get()?.who, 'Seal');
  ride(1);
  ride(4);
  assert.equal(sip.get(), null, 'six each, so nobody is behind');
  crowd.set('family');
  race.set(newRace(PAIR));
  ride(5);
  ride(2);
  assert.equal(sip.get(), null);
});

test('a race that was changed or damaged on the phone is not trusted', () => {
  const good = { teams: [{ id: 'oryx', name: 'A\u0000', at: 3, block: false }, { id: 'seal', name: '', at: 99, block: 'x' }], played: 2, blocked: true };
  assert.deepEqual(readRace(good), { teams: [{ id: 'oryx', name: 'A', at: 3, block: false }, { id: 'seal', name: 'Seal', at: 20, block: true }], played: 2, blocked: false });
  assert.equal(readRace({ ...good, teams: [good.teams[0], good.teams[0]] }), null);
  assert.equal(readRace({ ...good, teams: [good.teams[0]] }), null);
  assert.equal(readRace('x'), null);
  assert.equal(readRace({ teams: [{ ...good.teams[0], at: 3 }, { ...good.teams[1], at: 3, block: false }], played: 2, blocked: true })?.blocked, true, 'a roadblock that stands stays');
});

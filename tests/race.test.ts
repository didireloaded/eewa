import assert from 'node:assert/strict';
import test from 'node:test';

import { SEATS_FOR, seatDecks, TOWNS } from '../src/data/towns.ts';
import { CROWD_IDS, shelfFor } from '../src/data/shelf.ts';
import { behind, drive, LEGS, newRace, racerUp, racerWaiting, rematch, toggleBlock, winner, type Race } from '../src/game/race.ts';
import { markSeat, missedCount, outCount, pauseTurn, resumeTurn, SEATS, startTurn, stopTurn, tickTurn, type Turn, TURN_SECONDS, turnSeconds } from '../src/game/seats.ts';
import { parseWords } from '../src/game/words.ts';
import { ROAD, snakeFor, spotIn } from '../src/screens/race/snake.ts';

const race = () => newRace([{ id: 'oryx', name: 'Oryx' }, { id: 'seal', name: ' ' }]);
const go = (r: Race, ...turns: number[]) => turns.reduce(drive, r);
const deck = { id: 'kasi', words: parseWords(['Ouma', 'Oupa', 'Kapana', 'Braai', 'Donkey', 'Bakkie', 'Tyre', 'Goat']) };
const tapSeat = (t: Turn, nth: number, now: number) => markSeat(t, nth, t.seats[nth]?.mark === 'in' ? 'out' : 'in', now);
const start = (now = 0, words = deck.words) => startTurn({ decks: [{ id: 'kasi', words }], seen: [], silent: false, now }, () => 0);

test('the race runs from the Angolan border to the South African one', () => {
  assert.equal(TOWNS.length, LEGS + 1);
  assert.deepEqual([TOWNS[0], TOWNS.at(-1)], ['Oshikango', 'Noordoewer']);
  assert.equal(new Set(TOWNS).size, TOWNS.length);
  assert.ok(!TOWNS.includes('Eveline Street'), 'a stop for adults is not a town');
});

test('two teams take turns and drive one stop for every passenger who got out', () => {
  const r = go(race(), 4, 0, 6);
  assert.deepEqual(r.teams.map((t) => t.at), [10, 0]);
  assert.deepEqual([racerUp(r).id, racerWaiting(r).id], ['seal', 'oryx']);
  assert.equal(r.teams[1].name, 'Seal', 'an empty name falls back to the animal');
});

test('the first combi in Noordoewer wins at once, and nobody drives into South Africa', () => {
  const almost = go(race(), 6, 6, 6, 6, 6, 1);
  assert.equal(winner(almost), null);
  const r = go(almost, 6);
  assert.equal(r.teams[0].at, LEGS);
  assert.equal(winner(r)?.id, 'oryx');
  assert.equal(drive(r, 3), r, 'nothing moves after that');
});

test('the one behind is known, unless they stand in the same town', () => {
  assert.equal(behind(race()), null);
  assert.equal(behind(go(race(), 3))?.id, 'seal');
  assert.equal(behind(go(race(), 3, 5))?.id, 'oryx');
  assert.equal(behind(go(race(), 3, 3)), null);
});

test('each team has one roadblock, for one turn of the other team', () => {
  let r = toggleBlock(race());
  assert.deepEqual([r.blocked, r.teams.map((t) => t.block)], [true, [true, false]]);
  assert.deepEqual(toggleBlock(r), race(), 'taken down again before the turn, it is not used');
  r = drive(r, 2);
  assert.deepEqual([r.blocked, r.teams.map((t) => t.block)], [false, [true, false]]);
  r = drive(r, 2);
  assert.equal(toggleBlock(r), r, 'the seal has none left');
  r = drive(r, 2);
  assert.equal(toggleBlock(r).blocked, true, 'the oryx still has one');
});

test('a rematch starts at the border, with the other team first', () => {
  const again = rematch(go(race(), 6, 6, 6, 6, 6, 6, 6));
  assert.deepEqual(again.teams.map((t) => [t.id, t.at, t.block]), [['seal', 0, true], ['oryx', 0, true]]);
  assert.equal(racerUp(again).id, 'seal');
});

test('six passengers get in, all different, and count as shown', () => {
  const t = start()!;
  assert.equal(t.seats.length, SEATS);
  assert.equal(new Set(t.seats.map((s) => s.word.id)).size, SEATS);
  assert.deepEqual([...t.seen].sort(), t.seats.map((s) => s.word.id).sort());
  assert.equal(turnSeconds(t, 0), TURN_SECONDS);
});

test('with only a few cards left fewer get in, and with none there is no turn', () => {
  assert.equal(start(0, deck.words.slice(0, 2))?.seats.length, 2);
  assert.equal(start(0, []), null);
});

test('a tap lets a passenger out, a second one puts them back', () => {
  let t = tapSeat(start()!, 2, 1000);
  t = tapSeat(t, 4, 1000);
  assert.equal(outCount(t), 2);
  assert.equal(outCount(tapSeat(t, 2, 1000)), 1);
  assert.equal(tapSeat(t, 9, 1000), t);
});

test('a missed passenger is counted, stays in, and can be put right again', () => {
  let t = markSeat(start()!, 0, 'out', 1000);
  t = markSeat(t, 1, 'missed', 1000);
  assert.deepEqual([outCount(t), missedCount(t)], [1, 1]);
  assert.equal(markSeat(t, 1, 'missed', 1000), t, 'the same answer twice changes nothing');
  assert.deepEqual([markSeat(t, 1, 'out', 1000), markSeat(t, 1, 'in', 1000)].map((x) => [outCount(x), missedCount(x)]), [[2, 0], [1, 0]]);
});

test('the turn is over once all six are answered, right or wrong', () => {
  const five = [0, 1, 2, 3, 4].reduce((t, i) => markSeat(t, i, i < 3 ? 'out' : 'missed', 1000), start()!);
  assert.equal(five.phase, 'talk');
  const done = markSeat(five, 5, 'missed', 2000);
  assert.deepEqual([done.phase, outCount(done), missedCount(done)], ['over', 3, 3]);
  assert.ok(turnSeconds(done, 0) > 0, 'with time left');
});

test('the turn ends when everybody is out, or when the time is', () => {
  const all = [0, 1, 2, 3, 4, 5].reduce((t, i) => tapSeat(t, i, 1000), start()!);
  assert.deepEqual([all.phase, outCount(all)], ['over', 6]);
  const late = tickTurn(start()!, TURN_SECONDS * 1000);
  assert.deepEqual([late.phase, turnSeconds(late, 0)], ['over', 0]);
  assert.equal(tapSeat(late, 0, 0), late, 'a tap after the whistle does nothing');
  const slow = start()!;
  assert.equal(tapSeat(slow, 0, TURN_SECONDS * 1000), slow, 'also when the clock was not looked at yet');
});

test('a pause stops the clock', () => {
  const held = pauseTurn(start()!, 5000);
  assert.equal(turnSeconds(held, 99_000), TURN_SECONDS - 5);
  assert.equal(tickTurn(held, 999_000), held);
  assert.equal(tapSeat(held, 0, 6000), held);
  const on = resumeTurn(held, 100_000);
  assert.deepEqual([on.phase, turnSeconds(on, 101_000)], ['talk', TURN_SECONDS - 6]);
  assert.equal(outCount(stopTurn(pauseTurn(tapSeat(on, 0, 101_000), 102_000))), 1, 'what got out before the stop counts');
});

test('every group has enough passengers for a few races, and none that need singing', () => {
  for (const who of CROWD_IDS) {
    const decks = seatDecks(shelfFor(who, []));
    const words = new Set(decks.flatMap((d) => d.words.map((w) => w.id)));
    assert.ok(words.size >= 120, `${who} has ${words.size}`);
    assert.ok(!decks.some((d) => d.id === 'songs' || d.id === 'act'));
    for (const w of decks.flatMap((d) => d.words)) assert.ok(w.text.length <= SEATS_FOR.letters && (w.meaning?.length ?? 0) <= SEATS_FOR.meaning, w.text);
    if (who === 'family' || who === 'kids') assert.ok(!decks.some((d) => d.words.some((w) => w.grown)));
  }
});

test('every town has its own place on the drawn road, Noordoewer at the very end', () => {
  for (const width of [320, 390, 520]) {
    const { towns, lane, parks, scale } = snakeFor(width);
    parks.forEach((at, i) => {
      if (i > 0) assert.ok(at > parks[i - 1]!, `town ${i} at ${width}`);
      const spot = spotIn(lane, at, 1, 0);
      assert.ok(Math.hypot(spot.x - towns[i]!.x, spot.y - towns[i]!.y) < 7, `town ${i} at ${width}`);
    });
    assert.ok(lane.x.every((x) => x > (ROAD / 2) * scale && x < width - (ROAD / 2) * scale), 'the road stays on the page');
  }
});

test('the first team keeps left', () => {
  const { lane } = snakeFor(390);
  assert.ok(spotIn(lane, 40, 1, 10).y < spotIn(lane, 40, -1, 10).y, 'driving to the right, left is up');
});

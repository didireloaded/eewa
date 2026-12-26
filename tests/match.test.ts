import assert from 'node:assert/strict';
import test from 'node:test';

import { addScore, deciderScore, inDecider, isFinished, leaders, newMatch, rematch, roundNumber, startDecider, teamUp, total } from '../src/game/match.ts';

const three = () => newMatch([{ id: 'oryx', name: 'Oryx' }, { id: 'seal', name: '  ' }, { id: 'warthog', name: 'Cousins' }], 2);

test('teams take turns in order and rounds advance together', () => {
  let m = three();
  const order: string[] = [];
  const rounds: number[] = [];
  while (!isFinished(m)) {
    order.push(teamUp(m)?.id ?? '');
    rounds.push(roundNumber(m));
    m = addScore(m, 1);
  }
  assert.deepEqual(order, ['oryx', 'seal', 'warthog', 'oryx', 'seal', 'warthog']);
  assert.deepEqual(rounds, [1, 1, 1, 2, 2, 2]);
});

test('an empty team name falls back to the animal', () => {
  assert.equal(three().teams[1]?.name, 'Seal');
});

test('scores add up and the best total leads', () => {
  let m = three();
  for (const p of [4, 7, 2, 5, 1, 9]) m = addScore(m, p);
  assert.deepEqual(m.teams.map(total), [9, 8, 11]);
  assert.deepEqual(leaders(m).map((t) => t.id), ['warthog']);
});

test('a tie names every team that shares it', () => {
  let m = newMatch([{ id: 'oryx', name: 'A' }, { id: 'seal', name: 'B' }], 1);
  m = addScore(addScore(m, 6), 6);
  assert.equal(leaders(m).length, 2);
});

test('nothing is added after the last turn, and a rematch starts from zero', () => {
  let m = newMatch([{ id: 'oryx', name: 'A' }, { id: 'seal', name: 'B' }], 1);
  m = addScore(addScore(m, 3), 4);
  assert.equal(addScore(m, 99), m);
  const again = rematch(m);
  assert.equal(again.played, 0);
  assert.deepEqual(again.teams.map((t) => t.name), ['A', 'B']);
  assert.deepEqual(again.teams.map(total), [0, 0]);
});

test('a tie-breaker is only for the teams that share the lead, one turn each', () => {
  let m = three();
  for (const p of [4, 2, 4, 4, 2, 4]) m = addScore(m, p);
  assert.deepEqual(leaders(m).map((t) => t.id), ['oryx', 'warthog']);
  m = startDecider(m);
  assert.deepEqual([isFinished(m), inDecider(m), teamUp(m)?.id], [false, true, 'oryx']);
  m = addScore(m, 2);
  assert.equal(teamUp(m)?.id, 'warthog');
  m = addScore(m, 3);
  assert.deepEqual([isFinished(m), inDecider(m), leaders(m).map((t) => t.id)], [true, false, ['warthog']]);
  assert.deepEqual([deciderScore(m, 'oryx'), deciderScore(m, 'seal')], [2, undefined]);
  assert.deepEqual(m.teams.map(total), [8, 4, 8], 'the match itself keeps its scores');
  assert.equal(rematch(m).decider, undefined);
});

test('a tie-breaker that ends level can be played again by those still level', () => {
  let m = three();
  for (let i = 0; i < 6; i++) m = addScore(m, 5);
  m = startDecider(m);
  for (const p of [3, 1, 3]) m = addScore(m, p);
  assert.deepEqual(leaders(m).map((t) => t.id), ['oryx', 'warthog']);
  m = startDecider(m);
  assert.deepEqual(m.decider, { teams: ['oryx', 'warthog'], scores: [] });
});

test('there is no tie-breaker while turns are left, or when somebody won', () => {
  const early = three();
  assert.equal(startDecider(early), early);
  let won = three();
  for (const p of [4, 7, 2, 5, 1, 9]) won = addScore(won, p);
  assert.equal(startDecider(won), won);
});

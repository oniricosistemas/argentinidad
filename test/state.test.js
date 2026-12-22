import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState, transition } from '../src/state.js';

test('new sessions land on the title screen', () => {
  assert.deepEqual(createInitialState(), {
    screen: 'title',
    selectedHero: 0,
    score: 0,
    level: 0,
  });
});

test('the title screen opens character select and selecting a hero is bounded', () => {
  const initial = createInitialState();
  const selecting = transition(initial, { type: 'OPEN_SELECT' });
  assert.equal(selecting.screen, 'select');
  assert.equal(transition(selecting, { type: 'SELECT_HERO', index: 2 }).selectedHero, 2);
  assert.equal(transition(selecting, { type: 'SELECT_HERO', index: 9 }).selectedHero, 0);
});

test('the title screen opens the local ranking without starting a run', () => {
  const ranking = transition(createInitialState(), { type: 'OPEN_RANKING' });
  assert.equal(ranking.screen, 'ranking');
  assert.equal(ranking.level, 0);
});

test('a selected hero starts a fresh level-one run', () => {
  const selecting = transition(createInitialState(), { type: 'OPEN_SELECT' });
  const chosen = transition(selecting, { type: 'SELECT_HERO', index: 1 });
  const running = transition(chosen, { type: 'START_RUN' });
  assert.equal(running.screen, 'playing');
  assert.equal(running.selectedHero, 1);
  assert.equal(running.score, 0);
  assert.equal(running.level, 1);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { SCORE_KEY, normalizeScores, readScores, recordScore } from '../src/scoreboard.js';

function memoryStorage(initial = '[]', throwsOnWrite = false) {
  const values = new Map([[SCORE_KEY, initial]]);
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => { if (throwsOnWrite) throw new Error('storage disabled'); values.set(key, value); },
    values,
  };
}

test('ranking sorts high scores first, sanitizes names, and keeps ten entries', () => {
  const storage = memoryStorage(JSON.stringify(Array.from({ length: 10 }, (_, index) => ({ name: `P${index}`, score: index * 10, date: '2026-01-01' }))));
  const ranking = recordScore(storage, { name: '<img>', score: 999, date: '2026-02-01' });
  assert.equal(ranking.length, 10);
  assert.equal(ranking[0].score, 999);
  assert.equal(ranking[0].name, 'img');
  assert.ok(ranking[1].score >= ranking[9].score);
});

test('invalid persisted scores are discarded and unavailable storage fails safely', () => {
  assert.deepEqual(normalizeScores([{ name: 'ok', score: 10 }, { name: 'bad', score: -1 }, null]), [{ name: 'ok', score: 10, date: '' }]);
  assert.deepEqual(readScores(memoryStorage('not json')), []);
  const unavailable = memoryStorage('[]', true);
  assert.equal(recordScore(unavailable, { name: 'Jugador', score: 42, date: '' })[0].score, 42);
});

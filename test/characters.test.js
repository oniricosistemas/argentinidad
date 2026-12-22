import test from 'node:test';
import assert from 'node:assert/strict';
import { CHARACTERS } from '../src/characters.js';

test('three original playable characters have distinguishable attributes and appearance', () => {
  assert.equal(CHARACTERS.length, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.id)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => hero.color)).size, 3);
  assert.equal(new Set(CHARACTERS.map((hero) => `${hero.speed}/${hero.jump}`)).size, 3);
});

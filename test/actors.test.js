import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_TYPES } from '../src/actors.js';

test('at least eight original enemy types cover ground, air, and ranged behaviors', () => {
  assert.ok(ENEMY_TYPES.length >= 8);
  assert.equal(new Set(ENEMY_TYPES.map((enemy) => enemy.id)).size, ENEMY_TYPES.length);
  assert.ok(new Set(ENEMY_TYPES.map((enemy) => enemy.behavior)).size >= 8);
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'ground'));
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'air'));
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'ranged'));
});

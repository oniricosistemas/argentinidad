import test from 'node:test';
import assert from 'node:assert/strict';
import { ENEMY_TYPES, getEnemyType } from '../src/actors.js';
import { LEVELS } from '../src/levels.js';

test('at least eight original enemy types cover ground, air, and ranged behaviors', () => {
  assert.ok(ENEMY_TYPES.length >= 8);
  assert.equal(new Set(ENEMY_TYPES.map((enemy) => enemy.id)).size, ENEMY_TYPES.length);
  assert.ok(new Set(ENEMY_TYPES.map((enemy) => enemy.behavior)).size >= 8);
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'ground'));
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'air'));
  assert.ok(ENEMY_TYPES.some((enemy) => enemy.kind === 'ranged'));
});

test('vehicle eras include the original fast truck enemy and its own movement behavior', () => {
  const truck = getEnemyType('truck');
  assert.equal(truck.behavior, 'vehicle-charge');
  assert.ok(truck.width > truck.height);
  assert.ok(LEVELS[5].enemyTypes.includes('truck'));
  assert.ok(LEVELS[6].enemyTypes.includes('truck'));
});

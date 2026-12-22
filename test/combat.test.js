import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPONS, POWERUPS, buildShots } from '../src/combat.js';

test('the five required weapons each expose a distinct name and trigger', () => {
  assert.deepEqual(WEAPONS.map((weapon) => weapon.id), ['standard', 'spread', 'laser', 'flame', 'rocket']);
  assert.equal(new Set(WEAPONS.map((weapon) => weapon.name)).size, 5);
  for (const weapon of WEAPONS) assert.ok(weapon.cooldown > 0 && weapon.damage > 0);
});

test('shot patterns follow aim and weapon-specific behavior', () => {
  assert.equal(buildShots('standard', { x: 1, y: 0 }).length, 1);
  assert.equal(buildShots('spread', { x: 1, y: 0 }).length, 3);
  const laser = buildShots('laser', { x: 0, y: -1 })[0];
  assert.ok(laser.vy < 0);
  assert.equal(laser.piercing, true);
  assert.equal(buildShots('flame', { x: -1, y: 0 }).length, 3);
  assert.equal(buildShots('rocket', { x: 1, y: 0 })[0].explosionRadius > 0, true);
});

test('speed, protection, and extra-life pickups are available', () => {
  assert.deepEqual(POWERUPS.map((powerup) => powerup.id), ['speed', 'shield', 'life']);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { activatePowerup, applyKonamiReward, COMBAT_BALANCE, newlyReachedCheckpoints, resolvePlayerHit, scaleBossHealth } from '../src/mechanics.js';

test('combat recovery and ranged pressure leave a reaction window', () => {
  assert.ok(COMBAT_BALANCE.playerInvulnerabilitySeconds >= 3.5);
  assert.ok(COMBAT_BALANCE.bossAttackIntervalSeconds >= 3.2);
  assert.ok(COMBAT_BALANCE.bossProjectileSpeed <= 50);
  assert.ok(COMBAT_BALANCE.enemyProjectileSpeed <= 50);
  assert.equal(scaleBossHealth(12), 8);
  assert.equal(scaleBossHealth(30, true), 30);
});

test('speed and protection pickups activate their timed effects and life pickups increment safely', () => {
  const run = { lives: 3, speed: 0, shield: 0 };
  assert.ok(activatePowerup(run, 'speed').speed > 0);
  assert.ok(activatePowerup(run, 'shield').shield > 0);
  assert.equal(activatePowerup(run, 'life').lives, 4);
  assert.equal(activatePowerup({ ...run, lives: 5 }, 'life').lives, 5);
});

test('the original Konami surprise grants a capped life and a historical score bonus', () => {
  assert.deepEqual(applyKonamiReward({ lives: 3, score: 100 }), { lives: 4, score: 2083 });
  assert.deepEqual(applyKonamiReward({ lives: 5, score: 0 }), { lives: 5, score: 1983 });
});

test('an active shield absorbs one hit without consuming a life', () => {
  assert.deepEqual(resolvePlayerHit({ lives: 3, shield: 4 }), { lives: 3, shield: 0, absorbed: true });
  assert.deepEqual(resolvePlayerHit({ lives: 3, shield: 0 }), { lives: 2, shield: 0, absorbed: false });
});

test('checkpoint progress reports each crossed marker once and preserves the last respawn point', () => {
  assert.deepEqual(newlyReachedCheckpoints(499, -1), []);
  assert.deepEqual(newlyReachedCheckpoints(500, -1), [0]);
  assert.deepEqual(newlyReachedCheckpoints(960, -1), [0, 1]);
  assert.deepEqual(newlyReachedCheckpoints(960, 0), [1]);
  assert.deepEqual(newlyReachedCheckpoints(960, 1), []);
});

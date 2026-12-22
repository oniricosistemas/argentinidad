import test from 'node:test';
import assert from 'node:assert/strict';
import { activatePowerup, applyKonamiReward, COMBAT_BALANCE, isPickupReachable, newlyReachedCheckpoints, playerTouchesEnemy, resolvePlayerHit, scaleBossHealth, trenchShouldDamage } from '../src/mechanics.js';

test('combat recovery and ranged pressure leave a reaction window', () => {
  assert.ok(COMBAT_BALANCE.playerInvulnerabilitySeconds >= 4.5);
  assert.ok(COMBAT_BALANCE.bossAttackIntervalSeconds >= 3.8);
  assert.ok(COMBAT_BALANCE.bossProjectileSpeed <= 45);
  assert.ok(COMBAT_BALANCE.enemyProjectileSpeed <= 45);
  assert.equal(scaleBossHealth(12), 7);
  assert.equal(scaleBossHealth(30, true), 30);
});

test('trench hazards cannot damage an invulnerable player or re-hit during their cooldown', () => {
  const trenchPlayer = { x: 662.4, onGround: true, invulnerable: 0 };
  assert.equal(trenchShouldDamage(trenchPlayer, 0, 1440), true);
  assert.equal(trenchShouldDamage({ ...trenchPlayer, invulnerable: 4 }, 0, 1440), false);
  assert.equal(trenchShouldDamage(trenchPlayer, 1.8, 1440), false);
  assert.equal(trenchShouldDamage({ ...trenchPlayer, onGround: false }, 0, 1440), false);
});

test('jumping players can still collect ground power-ups within the generous pickup radius', () => {
  const jumpingPlayer = { x: 160, y: 96, w: 12, h: 21 };
  assert.equal(isPickupReachable(jumpingPlayer, 170, 146), true);
  assert.equal(isPickupReachable({ ...jumpingPlayer, x: 80 }, 170, 146), false);
});

test('jumping clears ground collisions while airborne threats still use overlap collision', () => {
  const player = { x: 100, y: 120, w: 12, h: 21 };
  const ground = { x: 100, y: 139, w: 14, h: 16, kind: 'ground' };
  const flyer = { x: 100, y: 120, w: 16, h: 12, kind: 'air' };
  assert.equal(playerTouchesEnemy(player, ground, 155), false);
  assert.equal(playerTouchesEnemy({ ...player, y: 134 }, ground, 155), true);
  assert.equal(playerTouchesEnemy(player, flyer, 155), true);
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

import { POWERUPS } from './combat.js';

export const CHECKPOINTS = [500, 950];
export const TRENCH_RATIOS = [0.46, 0.73];

function trenchAt(player, worldWidth) {
  return TRENCH_RATIOS.some((ratio) => Math.abs(player.x - worldWidth * ratio) < 9);
}

export function trenchShouldDamage(player, hazardCooldown, worldWidth) {
  if (!player.onGround || player.invulnerable > 0 || hazardCooldown > 0) return false;
  return trenchAt(player, worldWidth);
}
export const PICKUP_VERTICAL_TOLERANCE = 48;

export function isPickupReachable(player, pickupX, pickupY) {
  const playerCenterX = player.x + player.w / 2;
  const playerCenterY = player.y + player.h / 2;
  return Math.abs(playerCenterX - pickupX) <= 14 && Math.abs(playerCenterY - pickupY) <= PICKUP_VERTICAL_TOLERANCE;
}
export const COMBAT_BALANCE = {
  playerInvulnerabilitySeconds: 4.5,
  bossAttackIntervalSeconds: 4,
  bossProjectileSpeed: 45,
  enemyProjectileSpeed: 42,
  bossHealthScale: 0.55,
};

export function scaleBossHealth(baseHealth, finalPhaseBoss = false) {
  const scale = finalPhaseBoss ? 1 : COMBAT_BALANCE.bossHealthScale;
  return Math.max(4, Math.round(baseHealth * scale));
}

export function activatePowerup(run, id) {
  const powerup = POWERUPS.find((item) => item.id === id);
  if (!powerup) return run;
  if (id === 'speed') return { ...run, speed: powerup.duration };
  if (id === 'shield') return { ...run, shield: powerup.duration };
  if (id === 'life') return { ...run, lives: Math.min(5, run.lives + 1) };
  return run;
}

export function applyKonamiReward(run) {
  return { lives: Math.min(5, run.lives + 1), score: run.score + 1983 };
}

export function playerTouchesEnemy(player, enemy, floor) {
  const horizontalOverlap = player.x < enemy.x + enemy.w && player.x + player.w > enemy.x;
  if (enemy.kind !== 'air') return horizontalOverlap && Math.abs((player.y + player.h) - floor) < 2;
  return horizontalOverlap && player.y < enemy.y + enemy.h && player.y + player.h > enemy.y;
}

export function resolvePlayerHit({ lives, shield }) {
  if (shield > 0) return { lives, shield: 0, absorbed: true };
  return { lives: Math.max(0, lives - 1), shield: 0, absorbed: false };
}

export function newlyReachedCheckpoints(playerX, currentIndex) {
  return CHECKPOINTS
    .map((position, index) => ({ position, index }))
    .filter(({ position, index }) => index > currentIndex && playerX >= position)
    .map(({ index }) => index);
}

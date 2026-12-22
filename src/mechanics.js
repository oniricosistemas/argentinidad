import { POWERUPS } from './combat.js';

export const CHECKPOINTS = [500, 950];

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

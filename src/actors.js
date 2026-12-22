export const ENEMY_TYPES = [
  { id: 'patrol', name: 'Guardia caminante', kind: 'ground', behavior: 'patrol', hp: 2, speed: 18, color: '#cf6758' },
  { id: 'charger', name: 'Corredor de pasillo', kind: 'ground', behavior: 'charge', hp: 2, speed: 48, color: '#ef8b45' },
  { id: 'flyer', name: 'Cronoave', kind: 'air', behavior: 'sine-flight', hp: 1, speed: 24, color: '#73d2c6' },
  { id: 'sniper', name: 'Tirador de azotea', kind: 'ranged', behavior: 'aimed-shot', hp: 2, speed: 0, color: '#c6a9dc' },
  { id: 'hopper', name: 'Saltador', kind: 'ground', behavior: 'hop', hp: 2, speed: 20, color: '#87b873' },
  { id: 'turret', name: 'Torreta de sello', kind: 'ranged', behavior: 'turret-burst', hp: 3, speed: 0, color: '#e5c15d' },
  { id: 'shield', name: 'Guardia blindado', kind: 'ground', behavior: 'front-guard', hp: 4, speed: 10, color: '#8fa0ad' },
  { id: 'mutant', name: 'Mutante de archivo', kind: 'ground', behavior: 'split-on-hit', hp: 2, speed: 22, color: '#b7df71' },
  { id: 'paperwork', name: 'Burócrata de papel', kind: 'ranged', behavior: 'paper-fan', hp: 2, speed: 8, color: '#d8d1b3' },
  { id: 'truck', name: 'Camión de carga', kind: 'ground', behavior: 'vehicle-charge', hp: 4, speed: 42, color: '#c49b58', width: 24, height: 12 },
];

export function getEnemyType(id) {
  return ENEMY_TYPES.find((enemy) => enemy.id === id) ?? ENEMY_TYPES[0];
}

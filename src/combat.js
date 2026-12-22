const radians = (degrees) => (degrees * Math.PI) / 180;

export const WEAPONS = [
  { id: 'standard', name: 'Convencional', cooldown: 0.28, damage: 1, speed: 185, angles: [0], color: '#fff2a1', lifetime: 2.4 },
  { id: 'spread', name: 'Múltiple', cooldown: 0.42, damage: 1, speed: 160, angles: [-18, 0, 18], color: '#7de5ff', lifetime: 2 },
  { id: 'laser', name: 'Láser', cooldown: 0.58, damage: 2, speed: 420, angles: [0], color: '#ff67da', lifetime: 0.72, piercing: true },
  { id: 'flame', name: 'Lanzallamas', cooldown: 0.16, damage: 1, speed: 115, angles: [-24, -10, 4], color: '#ff9d42', lifetime: 0.28 },
  { id: 'rocket', name: 'Lanzacohetes', cooldown: 0.72, damage: 2, speed: 112, angles: [0], color: '#ff675f', lifetime: 3, explosionRadius: 19 },
];

export const POWERUPS = [
  { id: 'speed', name: 'Velocidad', duration: 8, color: '#ffd166' },
  { id: 'shield', name: 'Protección', duration: 6, color: '#62e6c6' },
  { id: 'life', name: 'Vida extra', duration: 0, color: '#ff7b72' },
];

export function getWeapon(id) {
  return WEAPONS.find((weapon) => weapon.id === id) ?? WEAPONS[0];
}

export function buildShots(weaponId, direction = { x: 1, y: 0 }) {
  const weapon = getWeapon(weaponId);
  const magnitude = Math.hypot(direction.x, direction.y) || 1;
  const baseAngle = Math.atan2(direction.y / magnitude, direction.x / magnitude);
  return weapon.angles.map((offset) => {
    const angle = baseAngle + radians(offset);
    return {
      vx: Math.cos(angle) * weapon.speed,
      vy: Math.sin(angle) * weapon.speed,
      damage: weapon.damage,
      color: weapon.color,
      lifetime: weapon.lifetime,
      piercing: Boolean(weapon.piercing),
      explosionRadius: weapon.explosionRadius || 0,
      kind: weapon.id,
    };
  });
}

export const LEVELS = [
  {
    id: 'antes-del-reloj', name: 'Antes del reloj', era: 'Etapa precolombina · hasta 1516', theme: 'quebrada', worldWidth: 1320,
    description: 'Entre quebradas, piedras antiguas y bosques que respiran, el Desbalance empieza a mover el tiempo. Todavía no tiene nombre; ya tiene hambre.',
    palette: { sky: '#e8c67f', horizon: '#82b8a5', far: '#758e68', ground: '#405c43', platform: '#c19a60', accent: '#e3b75b' },
    mechanic: { id: 'temporal-current', label: 'Corrientes del tiempo', effect: 'wind' }, enemyTypes: ['patrol', 'flyer', 'hopper'],
    miniBoss: { name: 'El Cronófago', pattern: 'chrono-skip', attack: 'blink', health: 6, color: '#91b77c' },
    boss: { name: 'La Brújula Rota', pattern: 'compass-gyro', attack: 'orbit', health: 12, color: '#d6a64d' },
  },
  {
    id: 'puerto-del-peaje', name: 'El puerto del peaje', era: 'Conquista y época colonial · 1516–1810', theme: 'puerto', worldWidth: 1380,
    description: 'El Río de la Plata huele a monopolio. Desde los tejados disparan peajes antes de que el barco termine de atracar.',
    palette: { sky: '#bd8d69', horizon: '#70958e', far: '#596c70', ground: '#3e4c4d', platform: '#bb8154', accent: '#e9c27c' },
    mechanic: { id: 'roofline-volley', label: 'Disparos desde los tejados', effect: 'roof-shots' }, enemyTypes: ['sniper', 'patrol', 'turret'],
    miniBoss: { name: 'El Explorador', pattern: 'explorer-mark', attack: 'mark-shot', health: 7, color: '#c89562' },
    boss: { name: 'El Conquistador', pattern: 'conquistador-barrage', attack: 'barrage', health: 14, color: '#b84f3b' },
  },
  {
    id: 'camino-a-tucuman', name: 'Camino a Tucumán', era: 'Revolución e independencia · 1810–1820', theme: 'montes-del-norte', worldWidth: 1420,
    description: 'Entre sierras y postas, la Revolución de Mayo necesita que la libertad llegue a tiempo. Las plataformas no piensan esperar.',
    palette: { sky: '#9dc5c2', horizon: '#d8b27b', far: '#687e62', ground: '#394d3e', platform: '#b98f57', accent: '#f0d384' },
    mechanic: { id: 'moving-platforms', label: 'Plataformas móviles', effect: 'platforms' }, enemyTypes: ['patrol', 'charger', 'flyer'],
    miniBoss: { name: 'El Capitán Realista', pattern: 'captain-crossfire', attack: 'crossfire', health: 7, color: '#bd6151' },
    boss: { name: 'El Virrey', pattern: 'viceroy-decree', attack: 'decree', health: 15, color: '#816c91' },
  },
  {
    id: 'dos-banderas', name: 'Dos banderas, cero acuerdo', era: 'Autonomías y guerras civiles · 1820–1852', theme: 'pampa-partida', worldWidth: 1440,
    description: 'La pampa se parte en dos proyectos. Unitarios y federales te obligan a esquivar balas, trincheras y banderas que no se ponen de acuerdo.',
    palette: { sky: '#c3a78a', horizon: '#9eb17e', far: '#70815e', ground: '#47523b', platform: '#aa8054', accent: '#c95e4d' },
    mechanic: { id: 'crossfire-trenches', label: 'Trincheras y fuego cruzado', effect: 'trenches' }, enemyTypes: ['charger', 'patrol', 'sniper'],
    miniBoss: { name: 'Juan Manuel de Rosas', pattern: 'rosas-ribbon-line', attack: 'ribbon-line', health: 8, color: '#b8443e' },
    boss: { name: 'Juan Lavalle', pattern: 'lavalle-cavalry-charge', attack: 'cavalry-charge', health: 16, color: '#c8c0a3' },
  },
  {
    id: 'rieles-y-constitucion', name: 'Rieles y Constitución', era: 'Organización nacional · 1852–1880', theme: 'ferrocarril', worldWidth: 1480,
    description: 'Entre locomotoras, vagones y expedientes, el país intenta escribirse una regla que dure más que un mandato.',
    palette: { sky: '#a6c6d0', horizon: '#9ba579', far: '#677b65', ground: '#414944', platform: '#9e704b', accent: '#d3b86e' },
    mechanic: { id: 'rail-conveyor', label: 'Vagones y cintas de carga', effect: 'conveyor' }, enemyTypes: ['turret', 'patrol', 'paperwork'],
    miniBoss: { name: 'Bartolomé Mitre', pattern: 'mitre-artillery-grid', attack: 'artillery-grid', health: 8, color: '#667f8b' },
    boss: { name: 'Domingo Faustino Sarmiento', pattern: 'sarmiento-blackboard-storm', attack: 'blackboard-storm', health: 16, color: '#d4c591' },
  },
  {
    id: 'granero-dorado', name: 'El granero dorado', era: 'República conservadora y modelo agroexportador · 1880–1916', theme: 'agroexportacion', worldWidth: 1500,
    description: 'El trigo sale, los embudos succionan y el progreso viene con peaje incluido. Cuidado con los camiones de carga.',
    palette: { sky: '#e8cd88', horizon: '#9db77c', far: '#788657', ground: '#4d5837', platform: '#bd9860', accent: '#e6b950' },
    mechanic: { id: 'cargo-trains', label: 'Trenes de carga', effect: 'vehicles' }, enemyTypes: ['truck', 'shield', 'sniper'],
    miniBoss: { name: 'El Embudo Exportador', pattern: 'export-funnel-suction', attack: 'suction', health: 9, color: '#d8a64d' },
    boss: { name: 'Julio Argentino Roca', pattern: 'roca-frontier-advance', attack: 'frontier-advance', health: 18, color: '#805f4e' },
  },
  {
    id: 'urna-y-sable', name: 'La urna y el sable', era: 'Primeros gobiernos radicales · 1916–1930', theme: 'ciudad-industrial', worldWidth: 1520,
    description: 'La ciudad celebra el voto mientras un tanque de 1930 calienta motores. Las urnas y los sables todavía no aprendieron a convivir.',
    palette: { sky: '#91b7ba', horizon: '#bd9e75', far: '#67786d', ground: '#343e42', platform: '#9d7a59', accent: '#d5ba69' },
    mechanic: { id: 'unstable-vehicles', label: 'Vehículos que irrumpen', effect: 'vehicle-charge' }, enemyTypes: ['patrol', 'turret', 'truck'],
    miniBoss: { name: 'Hipólito Yrigoyen', pattern: 'yrigoyen-ballot-wave', attack: 'ballot-wave', health: 9, color: '#88aa90' },
    boss: { name: 'El Tanque del 30', pattern: 'tank-breakthrough', attack: 'tank-breakthrough', health: 20, color: '#6f775d' },
  },
  {
    id: 'decada-de-los-sellos', name: 'La década de los sellos', era: 'Década Infame · 1930–1943', theme: 'oficina-nocturna', worldWidth: 1540,
    description: 'Cada voto genera tres copias. El fraude se hizo oficina, archivo y monstruo: los expedientes vuelven a multiplicarse.',
    palette: { sky: '#797d83', horizon: '#77715f', far: '#56575b', ground: '#35373c', platform: '#88775e', accent: '#d1b25f' },
    mechanic: { id: 'mutant-paperwork', label: 'Enemigos que se multiplican', effect: 'mutants' }, enemyTypes: ['paperwork', 'mutant', 'sniper'],
    miniBoss: { name: 'La Urna de Voto', pattern: 'ballot-box-decoys', attack: 'decoys', health: 10, color: '#d5bd79' },
    boss: { name: 'El Contador de Votos', pattern: 'vote-counter-rewrite', attack: 'rewrite', health: 20, color: '#a58c64' },
  },
  {
    id: 'bombo-y-proscripcion', name: 'Bombo y proscripción', era: 'Peronismo, golpes y proscripciones · 1943–1983', theme: 'avenida-del-bombo', worldWidth: 1580,
    description: 'La avenida late al ritmo del bombo. La gravedad se afloja, los discursos rebotan y el poder también.',
    palette: { sky: '#dcb879', horizon: '#a66558', far: '#665f56', ground: '#413b39', platform: '#b27d54', accent: '#e8d183' },
    mechanic: { id: 'low-gravity', label: 'Gravedad reducida', effect: 'gravity' }, enemyTypes: ['flyer', 'mutant', 'charger'],
    miniBoss: { name: 'El Bombo Inagotable', reference: 'descamisado tocando el bombo', pattern: 'bombo-rhythm-pulse', attack: 'rhythm-pulse', health: 10, color: '#d8884c' },
    boss: { name: 'Juan Domingo Perón', pattern: 'peron-balcony-echo', attack: 'balcony-echo', health: 22, color: '#d5bb78' },
  },
  {
    id: 'democracia-y-grieta', name: 'La democracia en modo difícil', era: 'Recuperación democrática y siglo XXI · 1983–actualidad', theme: 'arena-de-la-grieta', worldWidth: 1640,
    description: 'La Grieta parte el escenario en tres fases. La democracia aguanta; el Estabilizador pide refuerzos para cerrar el ciclo.',
    palette: { sky: '#536779', horizon: '#806e77', far: '#555b68', ground: '#292f3b', platform: '#997d60', accent: '#f0c85e' },
    mechanic: { id: 'final-arena', label: 'Arena cambiante en tres fases', effect: 'arena-phases' }, enemyTypes: ['paperwork', 'turret', 'mutant', 'flyer'],
    miniBoss: { name: 'Cristina Kirchner', pattern: 'cristina-lectern-echo', attack: 'lectern-echo', health: 12, color: '#7f9d96' },
    boss: {
      name: 'Javier Milei', encounter: 'La Grieta', pattern: 'milei-pendulum-finale', attack: 'pendulum', health: 30, color: '#e1c254',
      phases: [
        { name: 'Atril de ecos', pattern: 'grieta-echo-phase', attack: 'echoes' },
        { name: 'Motosierra de neón', pattern: 'grieta-saw-phase', attack: 'saw-sweep' },
        { name: 'El péndulo', pattern: 'grieta-pendulum-phase', attack: 'pendulum' },
      ],
    },
  },
];

export function bossPhaseAtHealth(boss, health = boss.maxHp ?? boss.health) {
  if (!boss.phases?.length) return { name: boss.name, attack: boss.attack };
  const maxHealth = boss.maxHp ?? boss.health;
  const lostRatio = 1 - Math.max(0, health) / maxHealth;
  const index = Math.min(boss.phases.length - 1, Math.floor(lostRatio * boss.phases.length));
  return boss.phases[index];
}

export function canExitStage(playerX, worldWidth, bosses) {
  return playerX >= worldWidth - 52 && bosses.every((boss) => !boss.alive);
}

export function nextLevelIndex(index) {
  return index >= 0 && index < LEVELS.length - 1 ? index + 1 : null;
}

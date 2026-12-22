export const HERO_VISUALS = Object.freeze({
  malena: Object.freeze({
    silhouette: 'field-jacket', headgear: 'goggles-bandana', backGear: 'tool-pack',
    accent: '#f5d477', skin: '#d89c78', hair: '#382833',
  }),
  ciro: Object.freeze({
    silhouette: 'sweeping-poncho', headgear: 'woven-chullo', backGear: 'messenger-bag',
    accent: '#c6e8d8', skin: '#bd8c68', hair: '#2d242b',
  }),
  tana: Object.freeze({
    silhouette: 'rail-overalls', headgear: 'mechanic-cap', backGear: 'tool-roll',
    accent: '#f1c86a', skin: '#d39b72', hair: '#342b36',
  }),
});

export const CHARACTERS = [
  {
    id: 'malena',
    name: 'Malena «La Chispa»',
    role: 'Inventora de barrio',
    trait: 'Equilibrada',
    color: '#62e6c6',
    visual: HERO_VISUALS.malena,
    speed: 1,
    jump: 1,
    description: 'Improvisa una solución antes de que llegue el próximo trámite.',
  },
  {
    id: 'ciro',
    name: 'Ciro «Benteveo»',
    role: 'Mensajero de frontera',
    trait: 'Más veloz',
    color: '#ffd166',
    visual: HERO_VISUALS.ciro,
    speed: 1.22,
    jump: 1.12,
    description: 'Corre ligero y alcanza plataformas que otros dejan pasar.',
  },
  {
    id: 'tana',
    name: 'Tana «La Herramienta»',
    role: 'Mecánica ferroviaria',
    trait: 'Salto potente',
    color: '#ff7b72',
    visual: HERO_VISUALS.tana,
    speed: 0.9,
    jump: 1.28,
    description: 'Salta alto y convierte cualquier chatarra en una oportunidad.',
  },
];

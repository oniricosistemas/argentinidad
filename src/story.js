export const STORY_CHAPTERS = [
  {
    id: 'desbalance',
    kicker: 'CAPÍTULO 01 · LA ANOMALÍA',
    title: 'El país se desbalancea',
    text: 'En algún punto entre la primera inundación y el último golpe de timón, las cuentas dejaron de cerrar. La anomalía atravesó diez épocas y convirtió cada tensión en un monstruo. Los diarios la llamaron sequía, deuda, grieta. En el fondo, siempre fue lo mismo: el Desbalance.',
    hint: 'Una fuerza que se alimenta de ciclos que nunca terminan.',
  },
  {
    id: 'diez-epocas',
    kicker: 'CAPÍTULO 02 · DIEZ PUERTAS',
    title: 'Diez puertas al pasado',
    text: 'Selva, puerto, revolución, pampa, rieles, granero, ciudad, oficina, avenida y arena. Cada época custodió una pieza del Estabilizador sin saberlo. El Desbalance las despertó a todas al mismo tiempo, y ahora cada una tiene su propio ejército y su propio jefe.',
    hint: 'Diez épocas, veinte jefes, una sola máquina por arreglar.',
  },
  {
    id: 'tres-del-alambre',
    kicker: 'CAPÍTULO 03 · LOS DEL ALAMBRE',
    title: 'Malena, Ciro y Tana',
    text: 'Malena inventa una solución antes de que llegue el próximo trámite. Ciro corre más rápido que las malas noticias. Tana convierte cualquier chatarra en una herramienta. Los tres saben que un país no se arregla de un día para el otro, pero también que quedarse quieto sale caro.',
    hint: 'Tres maneras de pelear. Tres vidas por partida. Una misma misión.',
  },
  {
    id: 'estabilizador',
    kicker: 'CAPÍTULO 04 · EL ESTABILIZADOR',
    title: 'Arreglarlo con alambre',
    text: 'El Estabilizador no devuelve un pasado perfecto ni promete un futuro sin problemas. Solo sostiene las piezas el tiempo suficiente para que el país deje de reiniciarse cada dos minutos. Conseguí las diez piezas, cruzate las diez épocas y llevalo al final de la historia. Si se apaga la luz, se aprieta continuar.',
    hint: 'La estabilidad también se construye a mano.',
  },
];

export function storyChapter(index) {
  return STORY_CHAPTERS[Math.max(0, Math.min(STORY_CHAPTERS.length - 1, index))] || STORY_CHAPTERS[0];
}

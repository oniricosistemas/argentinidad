export const SCORE_KEY = 'lo-atamo-con-alambre:ranking:v1';
const MAX_ENTRIES = 10;

function cleanName(value) {
  const name = String(value ?? 'Jugador').replace(/[<>"'&]/g, '').trim().slice(0, 24);
  return name || 'Jugador';
}

export function normalizeScores(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry) => entry && Number.isFinite(Number(entry.score)) && Number(entry.score) >= 0)
    .map((entry) => ({
      name: cleanName(entry.name),
      score: Math.floor(Number(entry.score)),
      date: typeof entry.date === 'string' ? entry.date.slice(0, 32) : '',
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_ENTRIES);
}

export function readScores(storage) {
  try {
    const raw = storage?.getItem(SCORE_KEY);
    return raw ? normalizeScores(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function recordScore(storage, entry) {
  const score = Math.floor(Number(entry?.score));
  if (!Number.isFinite(score) || score < 0) return readScores(storage);
  const ranking = normalizeScores([...readScores(storage), {
    name: entry?.name,
    score,
    date: entry?.date ?? new Date().toISOString(),
  }]);
  try {
    storage?.setItem(SCORE_KEY, JSON.stringify(ranking));
  } catch {
    // Keep the in-memory result usable when persistence is blocked or full.
  }
  return ranking;
}

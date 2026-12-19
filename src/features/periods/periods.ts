/** Un informe: fechas como «2027-01-12» (inclusivas). El índice + 1 es su número. */
export interface Period { start: string; end: string }

export const COUNT = 6;
export const HALF_WEIGHTS = [40, 40, 20]; // peso de cada informe dentro de su mitad

/** Informe al que cae una fecha, o null si cae fuera de todos. */
export function periodOf(iso: string | null, periods: Period[]): number | null {
  if (!iso) return null;
  const d = new Date(iso).toLocaleDateString('sv'); // fecha local AAAA-MM-DD
  const i = periods.findIndex((p) => p.start && p.end && d >= p.start && d <= p.end);
  return i < 0 ? null : i + 1;
}

/** El informe en curso; entre informes, el siguiente; después del último, el último. */
export function currentPeriod(periods: Period[], today = new Date()): number {
  const d = today.toLocaleDateString('sv');
  const i = periods.findIndex((p) => p.end && d <= p.end);
  return i < 0 ? Math.max(1, periods.length) : i + 1;
}

/** Informe de una tarea: el fijado a mano, si no el de su fecha. */
export const itemPeriod = (i: { period: number | null; due_at: string | null }, periods: Period[]) =>
  i.period ?? periodOf(i.due_at, periods);

const weighted = (pairs: [number | null, number][]) => {
  const got = pairs.filter((p): p is [number, number] => p[0] !== null);
  const w = got.reduce((s, [, k]) => s + k, 0);
  return w ? got.reduce((s, [x, k]) => s + x * k, 0) / w : null;
};

/**
 * Nota de cada mitad (informes 1–3 y 4–6 con pesos 40-40-20) y la final (promedio de las mitades).
 * Con informes aún sin nota, se reparte el peso entre los que sí tienen: es tu nota «hasta hoy».
 */
export function halves(scores: (number | null)[]): { half: [number | null, number | null]; final: number | null } {
  const half = [0, 1].map((h) => weighted(HALF_WEIGHTS.map((k, j) => [scores[h * 3 + j] ?? null, k]))) as [number | null, number | null];
  return { half, final: weighted(half.map((x) => [x, 1])) };
}

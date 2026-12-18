/** Fecha local como «2026-12-17» (la columna day es date, sin hora). */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** Lunes a domingo de la semana de `d`. */
export function weekOf(d: Date): { from: string; to: string } {
  const monday = addDays(d, -((d.getDay() + 6) % 7));
  return { from: dayKey(monday), to: dayKey(addDays(monday, 6)) };
}

interface Entry { day: string; mood: number | null; minutes: number | null }
interface ItemLike { title: string; due_at: string | null; status: string; points_got: number | null }

export interface WeekSummary {
  days: number; // días con bitácora
  minutes: number;
  mood: number | null; // promedio
  done: ItemLike[]; // entregadas o calificadas con fecha en la semana
  late: ItemLike[]; // vencidas sin entregar
  next: ItemLike[]; // con fecha en los próximos 7 días
}

export function summarize(entries: Entry[], items: ItemLike[], today: Date): WeekSummary {
  const { from, to } = weekOf(today);
  const mine = entries.filter((e) => e.day >= from && e.day <= to);
  const moods = mine.map((e) => e.mood).filter((m): m is number => m !== null);
  const day = (i: ItemLike) => (i.due_at ? dayKey(new Date(i.due_at)) : '');
  const closed = (i: ItemLike) => i.status === 'entregada' || i.points_got !== null;
  const now = dayKey(today), soon = dayKey(addDays(today, 7));
  return {
    days: mine.length,
    minutes: mine.reduce((s, e) => s + (e.minutes ?? 0), 0),
    mood: moods.length ? moods.reduce((a, b) => a + b, 0) / moods.length : null,
    done: items.filter((i) => closed(i) && day(i) >= from && day(i) <= to),
    late: items.filter((i) => !closed(i) && day(i) !== '' && day(i) < now),
    next: items.filter((i) => !closed(i) && day(i) >= now && day(i) <= soon),
  };
}

/** Días seguidos con bitácora hasta hoy (o hasta ayer, si hoy aún no escribes). */
export function streak(days: string[], today: Date): number {
  const set = new Set(days);
  let d = set.has(dayKey(today)) ? today : addDays(today, -1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

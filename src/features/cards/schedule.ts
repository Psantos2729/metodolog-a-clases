import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';

const scheduler = fsrs({ enable_fuzz: true });

export const GRADES: { grade: Grade; label: string }[] = [
  { grade: Rating.Again, label: 'Otra vez' },
  { grade: Rating.Hard, label: 'Difícil' },
  { grade: Rating.Good, label: 'Bien' },
  { grade: Rating.Easy, label: 'Fácil' },
];

/** El estado guardado en la columna fsrs (JSON, con fechas en texto) o una tarjeta nueva. */
function toCard(saved: unknown, now: Date): Card {
  if (!saved) return createEmptyCard(now);
  const c = saved as Card;
  return { ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined };
}

export function rate(saved: unknown, grade: Grade, now = new Date()) {
  const { card } = scheduler.next(toCard(saved, now), now, grade);
  return { fsrs: card, due: card.due.toISOString() };
}

/** «10 min», «3 h», «4 d», «2 mes»: cuánto falta para volver a verla con cada botón. */
export function intervals(saved: unknown, now = new Date()): Record<number, string> {
  const out: Record<number, string> = {};
  for (const { grade } of GRADES) out[grade] = fmtSpan(new Date(rate(saved, grade, now).due).getTime() - now.getTime());
  return out;
}

export function fmtSpan(ms: number): string {
  const min = Math.max(1, Math.round(ms / 60_000));
  if (min < 60) return `${min} min`;
  if (min < 60 * 24) return `${Math.round(min / 60)} h`;
  const days = Math.round(min / 1440);
  return days < 31 ? `${days} d` : `${Math.round(days / 30)} mes`;
}

/** Repaso intercalado: baraja y evita dos tarjetas seguidas de la misma materia cuando se puede. */
export function interleave<T extends { subject_id: string }>(cards: T[], rand = Math.random): T[] {
  const groups = new Map<string, T[]>();
  for (const c of [...cards].sort(() => rand() - 0.5)) groups.set(c.subject_id, [...(groups.get(c.subject_id) ?? []), c]);
  const out: T[] = [];
  let last = '';
  while (out.length < cards.length) {
    const pick = [...groups.entries()]
      .filter(([, g]) => g.length)
      .sort((a, b) => Number(a[0] === last) - Number(b[0] === last) || b[1].length - a[1].length)[0];
    out.push(pick[1].shift()!);
    last = pick[0];
  }
  return out;
}

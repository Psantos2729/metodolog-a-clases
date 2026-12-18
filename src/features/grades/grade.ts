/** Lo que vale cada parte en la nota final de una materia. */
export const WEIGHT = { examen: 60, tarea: 40 } as const;

interface Graded {
  kind: 'tarea' | 'examen';
  points_max: number;
  points_got: number | null;
}

export interface Grade {
  earned: number; // puntos ganados sobre 100
  graded: number; // puntos ya calificados sobre 100
  current: number | null; // % sobre lo calificado
  needed: number | null; // % promedio que hace falta en lo que queda; null si ya no queda nada
  maxReachable: number;
  examNeed: number | null; // % en los exámenes que faltan si en tareas mantienes tu promedio
  byKind: Record<'tarea' | 'examen', { earned: number; graded: number; listed: number }>;
}

export function grade(items: Graded[], goal: number): Grade {
  const byKind = { tarea: { earned: 0, graded: 0, listed: 0 }, examen: { earned: 0, graded: 0, listed: 0 } };
  for (const i of items) {
    const k = byKind[i.kind];
    k.listed += i.points_max;
    if (i.points_got !== null) {
      k.earned += i.points_got;
      k.graded += i.points_max;
    }
  }
  const earned = byKind.tarea.earned + byKind.examen.earned;
  const graded = byKind.tarea.graded + byKind.examen.graded;
  const left = 100 - graded;
  const t = byKind.tarea;
  const examLeft = WEIGHT.examen - byKind.examen.graded;
  const tasksLater = t.graded > 0 ? (t.earned / t.graded) * Math.max(0, WEIGHT.tarea - t.graded) : null;
  return {
    earned,
    graded,
    current: graded > 0 ? (earned / graded) * 100 : null,
    needed: left > 0 ? Math.max(0, ((goal - earned) / left) * 100) : null,
    maxReachable: earned + Math.max(0, left),
    examNeed: tasksLater !== null && examLeft > 0 ? Math.max(0, ((goal - earned - tasksLater) / examLeft) * 100) : null,
    byKind,
  };
}

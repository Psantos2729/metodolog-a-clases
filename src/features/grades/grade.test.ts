import { describe, expect, it } from 'vitest';
import { grade } from './grade';

describe('grade', () => {
  // Ejemplo del plan: Física con 32 de 40 calificados y meta 85.
  const fisica = [
    { kind: 'examen' as const, points_max: 20, points_got: 15.5 },
    { kind: 'tarea' as const, points_max: 5, points_got: 4.5 },
    { kind: 'tarea' as const, points_max: 5, points_got: 4 },
    { kind: 'tarea' as const, points_max: 10, points_got: 8 },
    { kind: 'tarea' as const, points_max: 10, points_got: null },
  ];

  it('nota actual y cuánto necesitas', () => {
    const g = grade(fisica, 85);
    expect(g.earned).toBe(32);
    expect(g.graded).toBe(40);
    expect(g.current).toBe(80);
    expect(g.needed).toBeCloseTo(88.33, 2);
    expect(g.maxReachable).toBe(92);
    expect(g.byKind.tarea).toEqual({ earned: 16.5, graded: 20, listed: 30 });
  });

  it('sin nada calificado no hay nota y necesitas la meta', () => {
    const g = grade([], 85);
    expect(g.current).toBeNull();
    expect(g.needed).toBe(85);
  });

  it('meta ya asegurada da 0 y todo calificado da null', () => {
    expect(grade([{ kind: 'examen', points_max: 60, points_got: 60 }], 50).needed).toBe(0);
    expect(grade([{ kind: 'examen', points_max: 100, points_got: 70 }], 85).needed).toBeNull();
  });

  it('examen necesario si mantienes el promedio de tareas', () => {
    // Tareas: 16.5 de 20 (82.5 %) → quedan 20 que darían 16.5. Exámenes: 15.5 de 20, quedan 40.
    // 85 − 32 − 16.5 = 36.5 sobre 40 → 91.25 %.
    expect(grade(fisica, 85).examNeed).toBeCloseTo(91.25, 2);
    expect(grade([], 85).examNeed).toBeNull();
  });
});

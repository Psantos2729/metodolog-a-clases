import { describe, expect, it } from 'vitest';
import { studyPlan } from './plan';

describe('studyPlan', () => {
  it('reparte los temas y deja el último día para todo', () => {
    expect(studyPlan(['a', 'b', 'c', 'd'], 3)).toEqual([
      { offset: 0, topics: ['a', 'b'], general: false },
      { offset: 1, topics: ['c', 'd'], general: false },
      { offset: 2, topics: ['a', 'b', 'c', 'd'], general: true },
    ]);
  });

  it('con mucho tiempo empieza una semana antes y no deja días vacíos', () => {
    const plan = studyPlan(['a', 'b'], 20);
    expect(plan.map((d) => d.offset)).toEqual([17, 18, 19]);
    expect(plan.every((d) => d.topics.length > 0)).toBe(true);
  });

  it('mañana o sin temas: un solo repaso general; examen pasado: nada', () => {
    expect(studyPlan(['a'], 1)).toEqual([{ offset: 0, topics: ['a'], general: true }]);
    expect(studyPlan([], 5)).toEqual([{ offset: 4, topics: [], general: true }]);
    expect(studyPlan(['a'], 0)).toEqual([]);
  });
});

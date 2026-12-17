import { describe, expect, it } from 'vitest';
import { DEFAULT_SUBJECTS } from './defaults';

// Mismas reglas que la tabla subjects (migración 001), para que la primera carga no falle.
describe('DEFAULT_SUBJECTS', () => {
  it('son 13, sin nombres repetidos y con colores válidos', () => {
    expect(DEFAULT_SUBJECTS).toHaveLength(13);
    expect(new Set(DEFAULT_SUBJECTS.map((s) => s.name)).size).toBe(13);
    for (const s of DEFAULT_SUBJECTS) expect(s.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });
});

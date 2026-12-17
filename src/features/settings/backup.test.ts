import { describe, expect, it } from 'vitest';
import { parseBackup, TABLES } from './backup';

describe('parseBackup', () => {
  const ok = { app: 'metodologia', version: 1, exported_at: 'x', data: Object.fromEntries(TABLES.map((t) => [t, []])) };

  it('acepta un respaldo de la app', () => {
    expect(parseBackup(ok)).toBe(ok);
  });

  it('rechaza otros archivos antes de borrar nada', () => {
    expect(() => parseBackup({ version: 4 })).toThrow('no es un respaldo');
    expect(() => parseBackup(null)).toThrow('no es un respaldo');
    expect(() => parseBackup({ ...ok, data: { ...ok.data, items: 'x' } })).toThrow('items');
  });
});

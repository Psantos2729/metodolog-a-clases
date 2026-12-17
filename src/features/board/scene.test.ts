import { describe, expect, it } from 'vitest';
import { hits, nextLetter, scaleFor, type Shape } from './scene';

const pen: Shape = { t: 'pen', c: '#fff', w: 4, pts: [0, 0, 100, 0] };
describe('goma por trazos', () => {
  it('toca un trazo solo si pasa cerca', () => {
    expect(hits(pen, [50, 10], 9)).toBe(true);
    expect(hits(pen, [50, 30], 9)).toBe(false);
    expect(hits(pen, [130, 0], 9)).toBe(false);
  });
  it('toca el borde del círculo, no su interior', () => {
    const c: Shape = { t: 'circle', c: '#fff', w: 4, a: [0, 0], b: [100, 0] };
    expect(hits(c, [0, 98], 5)).toBe(true);
    expect(hits(c, [10, 10], 5)).toBe(false);
  });
  it('toca el texto dentro de su caja', () => {
    const t: Shape = { t: 'text', c: '#fff', p: [100, 100], s: 'hola\nmundo' };
    expect(hits(t, [120, 140], 5)).toBe(true);
    expect(hits(t, [400, 100], 5)).toBe(false);
  });
});
describe('nombres y nitidez', () => {
  it('el siguiente punto usa la primera letra libre', () => {
    const pt = (name: string): Shape => ({ t: 'point', c: '#fff', p: [0, 0], name });
    expect(nextLetter([])).toBe('A');
    expect(nextLetter([pt('A'), pt('C')])).toBe('B');
  });
  it('más zoom pinta más fino, con tope en pizarras largas', () => {
    expect(scaleFor(2, 720, 1)).toBe(2);
    expect(scaleFor(3, 14400, 2)).toBeLessThan(1.2);
  });
});

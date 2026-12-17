import { describe, expect, it } from 'vitest';
import { Rating } from 'ts-fsrs';
import { fmtSpan, interleave, intervals, rate } from './schedule';

describe('FSRS', () => {
  const now = new Date('2026-12-17T10:00:00Z');

  it('una tarjeta nueva vuelve pronto con «Otra vez» y más tarde con «Fácil»', () => {
    const again = new Date(rate(null, Rating.Again, now).due).getTime();
    const easy = new Date(rate(null, Rating.Easy, now).due).getTime();
    expect(again - now.getTime()).toBeLessThan(60 * 60_000);
    expect(easy - now.getTime()).toBeGreaterThan(24 * 60 * 60_000);
  });

  it('lee el estado guardado como JSON y lo sigue alargando', () => {
    const first = JSON.parse(JSON.stringify(rate(null, Rating.Good, now).fsrs));
    const later = new Date(first.due);
    const second = rate(first, Rating.Good, later);
    expect(new Date(second.due).getTime() - later.getTime()).toBeGreaterThan(new Date(first.due).getTime() - now.getTime());
    expect(Object.keys(intervals(first, later))).toHaveLength(4);
  });

  it('fmtSpan', () => {
    expect(fmtSpan(5 * 60_000)).toBe('5 min');
    expect(fmtSpan(3 * 3600_000)).toBe('3 h');
    expect(fmtSpan(4 * 86_400_000)).toBe('4 d');
    expect(fmtSpan(70 * 86_400_000)).toBe('2 mes');
  });
});

describe('interleave', () => {
  it('no repite materia seguida cuando se puede y no pierde tarjetas', () => {
    const cards = [...'aaaabbbcc'].map((s, i) => ({ subject_id: s, i }));
    const out = interleave(cards);
    expect(out).toHaveLength(9);
    expect(new Set(out.map((c) => c.i)).size).toBe(9);
    for (let i = 1; i < out.length; i++) expect(out[i].subject_id).not.toBe(out[i - 1].subject_id);
  });
});

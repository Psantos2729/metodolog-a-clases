import { describe, expect, it } from 'vitest';
import { currentPeriod, halves, itemPeriod, periodOf } from './periods';

const periods = [
  { start: '2027-01-11', end: '2027-02-19' },
  { start: '2027-02-22', end: '2027-04-02' },
];

describe('informes', () => {
  it('ubica fechas y el informe en curso', () => {
    expect(periodOf('2027-02-19T12:00:00', periods)).toBe(1);
    expect(periodOf('2027-02-20T12:00:00', periods)).toBeNull();
    expect(periodOf(null, periods)).toBeNull();
    expect(currentPeriod(periods, new Date(2027, 1, 20))).toBe(2);
    expect(currentPeriod(periods, new Date(2027, 5, 1))).toBe(2);
    expect(itemPeriod({ period: 5, due_at: '2027-01-20T12:00:00' }, periods)).toBe(5);
  });

  it('mitades 40-40-20 y final como promedio', () => {
    const r = halves([80, 90, 70, 100, 100, 100]);
    expect(r.half[0]).toBe(82); // 0.4·80 + 0.4·90 + 0.2·70
    expect(r.final).toBe(91);
    // Solo el informe 1 con nota: la mitad va igual que él y no hay segunda mitad.
    expect(halves([75, null, null, null, null, null])).toEqual({ half: [75, null], final: 75 });
  });
});

import { describe, expect, it } from 'vitest';
import { dayKey, streak, summarize, weekOf } from './week';

const sunday = new Date(2026, 11, 20, 18, 0); // domingo 20 de diciembre

describe('semana', () => {
  it('va de lunes a domingo', () => {
    expect(weekOf(sunday)).toEqual({ from: '2026-12-14', to: '2026-12-20' });
    expect(weekOf(new Date(2026, 11, 14))).toEqual({ from: '2026-12-14', to: '2026-12-20' });
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('resume minutos, ánimo y tareas de la semana', () => {
    const at = (d: number) => new Date(2026, 11, d, 23, 59).toISOString();
    const s = summarize(
      [
        { day: '2026-12-13', mood: 1, minutes: 999 }, // semana pasada
        { day: '2026-12-15', mood: 4, minutes: 30 },
        { day: '2026-12-17', mood: 2, minutes: null },
      ],
      [
        { title: 'Hecha', due_at: at(16), status: 'entregada', points_got: null },
        { title: 'Vencida', due_at: at(18), status: 'pendiente', points_got: null },
        { title: 'Próxima', due_at: at(23), status: 'pendiente', points_got: null },
        { title: 'Lejana', due_at: at(31), status: 'pendiente', points_got: null },
      ],
      sunday,
    );
    expect(s).toMatchObject({ days: 2, minutes: 30, mood: 3 });
    expect([s.done, s.late, s.next].map((l) => l.map((i) => i.title))).toEqual([['Hecha'], ['Vencida'], ['Próxima']]);
  });
});

describe('streak', () => {
  const today = new Date(2026, 11, 17);
  it('cuenta hasta hoy o hasta ayer', () => {
    expect(streak(['2026-12-17', '2026-12-16', '2026-12-15', '2026-12-13'], today)).toBe(3);
    expect(streak(['2026-12-16', '2026-12-15'], today)).toBe(2);
    expect(streak(['2026-12-15'], today)).toBe(0);
  });
});

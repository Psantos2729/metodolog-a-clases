import { describe, expect, it } from 'vitest';
import type { IcsEvent } from './ics';
import { planImport } from './plan';

const subjects = [{ id: 'fis', name: 'Física' }, { id: 'lit', name: 'Literatura' }];
const ev = (uid: string, summary: string, category: string, iso: string, description = ''): IcsEvent =>
  ({ uid, summary, category, description, start: new Date(iso) });

describe('planImport', () => {
  it('reconoce la materia por nombre, por el mapa guardado, y lista lo que falta', () => {
    const plan = planImport(
      [
        ev('1', 'Quiz 3 is due', 'FIS-5', '2026-12-20T23:59:00Z'),
        ev('2', 'Entrega: Ensayo Final', 'HIST-101', '2026-12-20T23:59:00Z', 'Curso: Historia Contemporánea'),
        ev('3', 'Entrega: Poema', 'LIT-9', '2026-12-21T23:59:00Z'),
        ev('4', 'Otro', 'HIST-101', '2026-12-22T23:59:00Z'),
      ],
      subjects,
      { 'LIT-9': 'lit', 'BORRADA': 'no-existe' },
      [],
    );
    expect(plan.insert).toEqual([
      { subject_id: 'fis', kind: 'examen', title: 'Quiz 3', due_at: '2026-12-20T23:59:00.000Z', moodle_uid: '1' },
      { subject_id: 'lit', kind: 'tarea', title: 'Poema', due_at: '2026-12-21T23:59:00.000Z', moodle_uid: '3' },
    ]);
    expect(plan.unmatched).toEqual([{ code: 'HIST-101', name: 'Historia Contemporánea', count: 2 }]);
  });

  it('a lo que ya importó solo le mueve la fecha si cambió', () => {
    const plan = planImport(
      [ev('1', 'A', 'FIS', '2026-12-20T23:59:00Z'), ev('2', 'B', 'FIS', '2026-12-21T23:59:00Z')],
      subjects,
      {},
      [
        { id: 'x', moodle_uid: '1', due_at: '2026-12-20T23:59:00+00:00' },
        { id: 'y', moodle_uid: '2', due_at: '2026-12-19T23:59:00+00:00' },
      ],
    );
    expect(plan.insert).toEqual([]);
    expect(plan.update).toEqual([{ id: 'y', due_at: '2026-12-21T23:59:00.000Z' }]);
  });
});

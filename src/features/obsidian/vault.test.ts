import { describe, expect, it } from 'vitest';
import type { Item } from '@/features/items/types';
import { buildVault } from './vault';
import { makeZip } from './zip';

const item = (p: Partial<Item>): Item => ({
  id: 'i', subject_id: 's1', kind: 'tarea', title: 'Informe', due_at: null, plan_at: null, points_max: 40, points_got: 32,
  status: 'entregada', doc_url: null, notes: '', teacher: false, period: 1, ...p,
});

describe('bóveda de Obsidian', () => {
  const files = buildVault({
    subjects: [{ id: 's1', name: 'Física', goal: 85 }],
    lessons: [
      { id: 'l1', subject_id: 's1', title: 'Caída libre', body: 'g = 9.8', quiz: [], created_at: '2027-01-20T15:00:00Z' },
      { id: 'l2', subject_id: 's1', title: 'Caída libre', body: 'otra', quiz: [], created_at: '2027-01-21T15:00:00Z' },
    ],
    items: [item({}), item({ id: 'e', kind: 'examen', title: 'Examen 1', points_max: 60, points_got: 54 })],
    boards: [{ key: 'leccion:l1', scene: { h: 720, shapes: [{ t: 'line', c: '#fff', w: 4, a: [0, 0], b: [10, 10] }] } }],
    periods: [{ start: '2027-01-11', end: '2027-02-19' }],
  });

  it('ordena por materia e informe, con pizarra insertada y títulos repetidos aparte', () => {
    const dir = 'Colegio/Física/Informe 1 (11 ene – 19 feb)';
    expect(files.get(`${dir}/Caída libre.md`)).toContain('![[Caída libre.svg]]');
    expect(files.get(`${dir}/Caída libre.svg`)).toContain('<line');
    expect(files.has(`${dir}/Caída libre (2).md`)).toBe(true);
    expect(files.get(`${dir}/Tareas y exámenes.md`)).toContain('Nota: 86');
    expect(files.get('Colegio/Física/Física.md')).toContain('**Final: 86**');
    expect(files.has('Colegio/Inicio.md')).toBe(true);
  });

  it('el .zip lleva todos los archivos', async () => {
    const zip = new Uint8Array(await makeZip(files).arrayBuffer());
    const end = new DataView(zip.buffer, zip.length - 22);
    expect(end.getUint32(0, true)).toBe(0x06054b50);
    expect(end.getUint16(10, true)).toBe(files.size);
  });
});

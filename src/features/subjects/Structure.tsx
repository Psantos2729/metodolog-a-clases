import { useState } from 'react';
import { WEIGHT } from '@/features/grades/grade';
import type { Item } from '@/features/items/types';

type Add = (item: Partial<Item> & Pick<Item, 'subject_id' | 'title'>) => Promise<Item | null>;

/** Arma la materia: 2 o 3 exámenes que suman 60 y rubros que pone el profesor (apreciativa…). */
export function Structure({ subjectId, period, items, add }: { subjectId: string; period: number | null; items: Item[]; add: Add }) {
  const [name, setName] = useState('Apreciativa');
  const [pts, setPts] = useState('');
  const hasExams = items.some((i) => i.kind === 'examen');
  const free = WEIGHT.tarea - items.filter((i) => i.kind === 'tarea').reduce((s, i) => s + i.points_max, 0);
  const n = Number(pts.replace(',', '.'));
  const valid = name.trim() !== '' && n > 0 && n <= 100;

  async function exams(count: 2 | 3) {
    for (let k = 1; k <= count; k++) {
      await add({ subject_id: subjectId, kind: 'examen', title: `Examen ${k}`, points_max: WEIGHT.examen / count, period });
    }
  }

  async function rubro(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    if (await add({ subject_id: subjectId, kind: 'tarea', teacher: true, title: name.trim(), points_max: n, period })) setPts('');
  }

  return (
    <section className="card form">
      <h2>Estructura{period && ` del informe ${period}`}</h2>
      {!hasExams && (
        <div className="tools">
          <span className="muted small">¿Cuántos exámenes tiene?</span>
          <button type="button" className="btn btn--ghost" onClick={() => exams(2)}>2 (30 + 30)</button>
          <button type="button" className="btn btn--ghost" onClick={() => exams(3)}>3 (20 + 20 + 20)</button>
        </div>
      )}
      <form className="quick__row" onSubmit={rubro}>
        <input className="field" aria-label="Rubro del profesor" value={name} onChange={(e) => setName(e.target.value)} list="rubros" />
        <datalist id="rubros"><option value="Apreciativa" /><option value="Actitudinal" /></datalist>
        <input className="field field--num" aria-label="Puntos" inputMode="decimal" placeholder={free > 0 ? String(free) : 'pts'} value={pts} onChange={(e) => setPts(e.target.value)} />
        <button className="btn btn--ghost" disabled={!valid}>Agregar rubro</button>
      </form>
      <p className="muted small">Los rubros los califica el profesor: cuentan en los 40 de tareas, sin fecha ni entrega.</p>
    </section>
  );
}

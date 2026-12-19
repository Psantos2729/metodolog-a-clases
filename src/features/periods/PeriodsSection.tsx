import { useState } from 'react';
import { usePeriods } from './api';
import { COUNT, type Period } from './periods';

/** En Ajustes: las fechas de los 6 informes (las mismas para todas las materias). */
export function PeriodsSection() {
  const { periods, error, save } = usePeriods();
  const [msg, setMsg] = useState('');
  if (!periods) return null;
  const rows: Period[] = Array.from({ length: COUNT }, (_, i) => periods[i] ?? { start: '', end: '' });

  async function change(i: number, key: keyof Period, v: string) {
    const next = rows.map((r, j) => (j === i ? { ...r, [key]: v } : r));
    const bad = next.some((r) => r.start && r.end && r.start > r.end);
    setMsg(bad ? 'Un informe termina antes de empezar.' : (await save(next)) ? 'Guardado' : 'No se guardó');
  }

  return (
    <section className="card form">
      <h2>Informes</h2>
      <p className="muted small">
        Cada informe vale 100. En cada mitad pesan 40, 40 y 20; la nota final es el promedio de las dos mitades.
        Las tareas caen solas en su informe por la fecha de entrega.
      </p>
      {rows.map((r, i) => (
        <div key={i} className="period-row">
          <span className="small">{i === 0 || i === 3 ? <strong>Mitad {i / 3 + 1} · </strong> : null}Informe {i + 1}</span>
          <input type="date" className="field" aria-label={`Inicio del informe ${i + 1}`} defaultValue={r.start} onBlur={(e) => e.target.value !== r.start && change(i, 'start', e.target.value)} />
          <input type="date" className="field" aria-label={`Fin del informe ${i + 1}`} defaultValue={r.end} onBlur={(e) => e.target.value !== r.end && change(i, 'end', e.target.value)} />
        </div>
      ))}
      <p className="small" role="status">{error ?? msg}</p>
    </section>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSubjects } from '@/features/subjects/useSubjects';
import { fmtDate } from './dates';
import { parseQuick } from './parse';
import { isOpen, type Item } from './types';
import { useItems } from './useItems';

const FILTERS = {
  Pendientes: isOpen,
  Exámenes: (i: Item) => i.kind === 'examen',
  Entregadas: (i: Item) => i.status === 'entregada' || i.points_got !== null,
} as const;
type Filter = keyof typeof FILTERS;

export function TasksPage() {
  const { subjects } = useSubjects();
  const { items, error, add } = useItems();
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<Filter>('Pendientes');
  const q = parseQuick(text, subjects ?? []);
  const subject = subjects?.find((s) => s.id === q.subjectId);
  const ready = Boolean(subject && q.title);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject || !q.title) return;
    const row = await add({
      subject_id: subject.id,
      kind: q.kind,
      title: q.title,
      due_at: q.due?.toISOString() ?? null,
      points_max: q.points ?? 0,
    });
    if (row) setText('');
  }

  const color = new Map(subjects?.map((s) => [s.id, s]) ?? []);
  const shown = items?.filter(FILTERS[filter]) ?? [];

  return (
    <>
      <header className="page-head">
        <h1>Tareas</h1>
        <p className="muted">Escribe como hablas: «informe física vie 10 pts» o «parcial mate 15/3 20 pts».</p>
      </header>
      <form className="card quick" onSubmit={submit}>
        <label htmlFor="quick" className="muted small">Nueva tarea o examen</label>
        <div className="quick__row">
          <input id="quick" className="field" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" />
          <button className="btn btn--acc" disabled={!ready}>Agregar</button>
        </div>
        {text.trim() && (
          <p className="small" aria-live="polite">
            Se leerá como: <strong>{subject?.name ?? 'falta la materia'}</strong> · {q.kind === 'examen' ? 'Examen' : 'Tarea'}
            {' · '}{q.title || 'falta el título'} · {q.due ? fmtDate(q.due.toISOString()) : 'sin fecha'}
            {q.points !== null ? ` · ${q.points} pts` : ' · sin valor (se lo pones después)'}
          </p>
        )}
      </form>
      {error && <p className="warn">{error}</p>}
      <div className="tabs" role="tablist">
        {(Object.keys(FILTERS) as Filter[]).map((f) => (
          <button key={f} type="button" role="tab" aria-selected={f === filter} className="tab" onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>
      {!items && !error && <p className="muted">Cargando…</p>}
      {items && shown.length === 0 && <p className="muted">Nada por aquí.</p>}
      {shown.length > 0 && (
        <ul className="card list">
          {shown.map((i) => (
            <li key={i.id} className="list__row">
              <span className="dot" style={{ background: color.get(i.subject_id)?.color }} />
              <Link to={`/tareas/${i.id}`} className="list__name">
                {i.title}
                <span className="muted small"> · {color.get(i.subject_id)?.name}</span>
              </Link>
              <span className="muted small">
                {i.points_got !== null ? `${i.points_got}/${i.points_max}` : i.points_max === 0 ? 'sin valor' : fmtDate(i.due_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

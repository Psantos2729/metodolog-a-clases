import { useState } from 'react';
import { Link } from 'react-router-dom';
import { addCard, useCardCounts } from './api';

/** En la pantalla de una materia: cuántas tarjetas hay, botón de repaso y tarjeta a mano. */
export function SubjectCards({ subjectId }: { subjectId: string }) {
  const [refresh, setRefresh] = useState(0);
  const counts = useCardCounts(subjectId, refresh);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [msg, setMsg] = useState('');

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return setMsg('Escribe el frente y el reverso');
    if (!(await addCard(subjectId, front.trim(), back.trim()))) return setMsg('No se guardó');
    setFront('');
    setBack('');
    setMsg('Agregada');
    setRefresh((r) => r + 1);
  }

  return (
    <section className="card">
      <div className="card__head">
        <h2>Tarjetas</h2>
        {counts && counts.due > 0 && <Link to={`/repaso?materia=${subjectId}`} className="small">Repasar {counts.due} →</Link>}
      </div>
      <p className="muted small">
        {counts ? `${counts.total} tarjetas, ${counts.due} para hoy.` : '…'} En las lecciones, «pregunta :: respuesta» o un hueco {'{{así}}'} crean tarjetas solas.
      </p>
      <form className="form__pair quiz__edit" onSubmit={add}>
        <textarea className="field" rows={2} aria-label="Frente" placeholder="Frente" value={front} onChange={(e) => setFront(e.target.value)} />
        <textarea className="field" rows={2} aria-label="Reverso" placeholder="Reverso" value={back} onChange={(e) => setBack(e.target.value)} />
        <button className="btn btn--ghost">Agregar</button>
      </form>
      {msg && <p className="muted small" role="status">{msg}</p>}
    </section>
  );
}

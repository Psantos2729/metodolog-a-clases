import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSubjects } from '@/features/subjects/useSubjects';
import { Markdown } from '@/ui/Markdown';
import { saveReview, useDueCards, type ReviewCard } from './api';
import { GRADES, intervals, interleave, rate } from './schedule';

const SOON = 20 * 60_000; // lo que vuelve en menos de 20 min se repite en esta misma sesión

export function ReviewPage() {
  const [params, setParams] = useSearchParams();
  const subjectId = params.get('materia');
  const { subjects } = useSubjects();
  const { cards, error } = useDueCards(subjectId);
  const [queue, setQueue] = useState<ReviewCard[] | null>(null);
  const [shown, setShown] = useState(false);
  const [done, setDone] = useState(0);
  const [fail, setFail] = useState('');

  useEffect(() => {
    if (cards) setQueue(interleave(cards));
  }, [cards]);

  const card = queue?.[0];
  const subject = subjects?.find((s) => s.id === card?.subject_id);
  const spans = card && shown ? intervals(card.fsrs) : {};

  async function answer(grade: (typeof GRADES)[number]['grade']) {
    if (!card) return;
    const next = rate(card.fsrs, grade);
    if (!(await saveReview(card.id, next.fsrs, next.due))) return setFail('No se guardó. Revisa tu conexión.');
    setFail('');
    const again = new Date(next.due).getTime() - Date.now() < SOON;
    setQueue((q) => [...(q ?? []).slice(1), ...(again ? [{ ...card, fsrs: next.fsrs, due: next.due }] : [])]);
    if (!again) setDone((d) => d + 1);
    setShown(false);
  }

  return (
    <>
      <header className="page-head">
        <h1>Repaso</h1>
        <p className="muted">Mezcla materias para que tengas que reconocer el tema de cada tarjeta.</p>
      </header>
      <label className="form__field filter">
        <span className="muted small">Materia</span>
        <select className="field" value={subjectId ?? ''} onChange={(e) => setParams(e.target.value ? { materia: e.target.value } : {})}>
          <option value="">Todas, intercaladas</option>
          {subjects?.filter((s) => s.kind === 'normal').map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      {error && <p className="warn">{error}</p>}
      {!queue && !error && <p className="muted">Cargando…</p>}
      {queue && !card && (
        <section className="hero">
          <h2>{done ? `¡Listo! Repasaste ${done} tarjetas.` : 'No hay tarjetas para hoy.'}</h2>
          <p>Crea tarjetas en tus lecciones con «pregunta :: respuesta» o con huecos {'{{así}}'}, o a mano desde cada materia.</p>
        </section>
      )}
      {card && (
        <section className="card flash" aria-live="polite">
          <div className="card__head">
            <span className="small"><span className="dot dot--inline" style={{ background: subject?.color }} /> {subject?.name}</span>
            <span className="muted small">quedan {queue!.length}</span>
          </div>
          <div className="flash__face"><Markdown text={card.front} /></div>
          {shown ? (
            <>
              <div className="quiz__answer"><Markdown text={card.back} /></div>
              <div className="flash__grades">
                {GRADES.map((g) => (
                  <button key={g.grade} type="button" className={`btn ${g.grade === 3 ? 'btn--acc' : 'btn--ghost'}`} onClick={() => answer(g.grade)}>
                    {g.label}<span className="small muted"> {spans[g.grade]}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <button type="button" className="btn btn--acc" onClick={() => setShown(true)}>Mostrar respuesta</button>
          )}
          {fail && <p className="warn">{fail}</p>}
        </section>
      )}
      {subjectId && <Link to="/repaso" className="muted small">Ver todas las materias</Link>}
    </>
  );
}

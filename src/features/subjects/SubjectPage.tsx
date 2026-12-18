import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { grade, WEIGHT } from '@/features/grades/grade';
import { fmtDate } from '@/features/items/dates';
import { useItems } from '@/features/items/useItems';
import { createLesson, useSubjectLessons } from '@/features/lessons/api';
import { SubjectCards } from '@/features/cards/SubjectCards';
import { SubjectTemplates } from '@/features/templates/Templates';
import { Timer } from '@/features/journal/Timer';
import { usePeriods } from '@/features/periods/api';
import { COUNT, currentPeriod, itemPeriod } from '@/features/periods/periods';
import { PeriodTabs } from './PeriodTabs';
import { Structure } from './Structure';
import { useSubjects } from './useSubjects';

function Bar({ label, part }: { label: string; part: { earned: number; graded: number; listed: number; max: number } }) {
  const pct = (n: number) => `${(n / part.max) * 100}%`;
  return (
    <div className="bar">
      <div className="bar__head">
        <span>{label}</span>
        <span className="muted small">{part.earned} ganados · {part.graded} calificados · {part.listed} de {part.max} anotados</span>
      </div>
      <div className="bar__track" role="img" aria-label={`${label}: ${part.earned} de ${part.max}`}>
        <span className="bar__lost" style={{ width: pct(Math.min(part.graded, part.max)) }} />
        <span className="bar__got" style={{ width: pct(Math.min(part.earned, part.max)) }} />
      </div>
      {part.listed < part.max && <p className="muted small">Faltan {part.max - part.listed} de {part.max} puntos por asignar.</p>}
      {part.listed > part.max && <p className="warn small">Anotaste {part.listed} puntos y esta parte vale {part.max}. Revisa cuánto vale cada una.</p>}
    </div>
  );
}

export function SubjectPage() {
  const { id } = useParams();
  const { subjects, error: e1 } = useSubjects();
  const { items, error: e2, add } = useItems();
  const lessons = useSubjectLessons(id);
  const { periods } = usePeriods();
  const [pick, setPick] = useState<number | null>(null);
  const navigate = useNavigate();
  const subject = subjects?.find((s) => s.id === id);
  if (e1 || e2) return <p className="warn">{e1 ?? e2}</p>;
  if (!subjects || !items || !periods) return <p className="muted">Cargando…</p>;
  if (!subject) return <p>No existe. <Link to="/materias">Volver a Materias</Link></p>;

  const all = items.filter((i) => i.subject_id === subject.id);
  // Sin fechas de informes en Ajustes, la materia se ve como un solo bloque de 100.
  const usePeriodsView = periods.some((p) => p.start && p.end);
  const cur = usePeriodsView ? (pick ?? currentPeriod(periods)) : null;
  const of = (n: number) => all.filter((i) => itemPeriod(i, periods) === n);
  const mine = cur === null ? all : of(cur);
  const loose = cur === null ? [] : all.filter((i) => itemPeriod(i, periods) === null);
  const scores = usePeriodsView ? Array.from({ length: COUNT }, (_, k) => grade(of(k + 1), subject.goal).current) : [];
  const g = grade(mine, subject.goal);

  async function newLesson() {
    const lessonId = await createLesson(subject!.id);
    if (lessonId) navigate(`/lecciones/${lessonId}?editar`);
  }

  return (
    <>
      <header className="page-head">
        <Link to="/materias" className="muted small">← Materias</Link>
        <h1><span className="dot dot--big" style={{ background: subject.color }} /> {subject.name}</h1>
        <Timer subjectId={subject.id} name={subject.name} />
      </header>
      {cur === null
        ? <p className="muted small">Configura las fechas de los 6 informes en <Link to="/ajustes">Ajustes</Link> para ver la nota de cada informe y de cada mitad.</p>
        : <PeriodTabs scores={scores} current={cur} onPick={setPick} />}
      <section className="stats">
        <div className="card stat"><span className="muted small">Nota actual</span><strong>{g.current === null ? '—' : g.current.toFixed(0)}</strong><span className="muted small">sobre lo calificado</span></div>
        <div className="card stat"><span className="muted small">Meta</span><strong>{subject.goal}</strong><Link to="/materias" className="muted small">cambiar</Link></div>
        <div className={`card stat${g.needed !== null && g.needed > 100 ? ' stat--risk' : ''}`}>
          <span className="muted small">Necesitas</span>
          <strong>{g.needed === null ? '—' : `${g.needed.toFixed(0)} %`}</strong>
          <span className="muted small">
            {g.needed === null ? 'ya no queda nada por calificar' : g.needed > 100 ? `máximo posible: ${g.maxReachable.toFixed(1)}` : `en los ${100 - g.graded} puntos que quedan`}
          </span>
        </div>
      </section>
      <section className="card">
        <Bar label="Exámenes" part={{ ...g.byKind.examen, max: WEIGHT.examen }} />
        {g.examNeed !== null && g.needed !== null && (
          <p className="small">Si en tareas mantienes tu promedio, en los exámenes que faltan necesitas <strong>{g.examNeed.toFixed(0)} %</strong>.</p>
        )}
        <Bar label="Tareas" part={{ ...g.byKind.tarea, max: WEIGHT.tarea }} />
      </section>
      {subject.kind !== 'registro' && <Structure subjectId={subject.id} period={cur} items={mine} add={add} />}
      {subject.kind === 'normal' && (
        <section className="card">
          <div className="card__head"><h2>Lecciones</h2><button type="button" className="link-btn small" onClick={newLesson}>Nueva lección</button></div>
          {lessons?.length === 0 && <p className="muted">Aún no hay lecciones.</p>}
          <ul className="list list--flat">
            {lessons?.map((l) => (
              <li key={l.id} className="list__row"><Link to={`/lecciones/${l.id}`} className="list__name">{l.title}</Link></li>
            ))}
          </ul>
        </section>
      )}
      {subject.kind === 'normal' && <SubjectCards subjectId={subject.id} />}
      {subject.kind !== 'registro' && <SubjectTemplates subjectId={subject.id} />}
      <section className="card">
        <div className="card__head"><h2>Tareas y exámenes{cur && ` · Informe ${cur}`}</h2><Link to="/tareas" className="muted small">Agregar</Link></div>
        {mine.length === 0 && <p className="muted">Aún no hay nada anotado{cur && ` en el informe ${cur}`}.</p>}
        {loose.length > 0 && (
          <p className="small warn">
            Sin informe (sin fecha): {loose.map((i, k) => <span key={i.id}>{k > 0 && ', '}<Link to={`/tareas/${i.id}`}>{i.title}</Link></span>)}. Elige su informe para que cuente.
          </p>
        )}
        <ul className="list list--flat">
          {mine.map((i) => (
            <li key={i.id} className="list__row">
              <Link to={`/tareas/${i.id}`} className="list__name">
                {i.title}<span className="muted small"> · {i.kind === 'examen' ? 'Examen' : i.teacher ? 'Del profesor' : 'Tarea'}</span>
              </Link>
              <span className="muted small">{i.points_got !== null ? `${i.points_got}/${i.points_max}` : i.points_max === 0 ? <span className="warn">sin valor</span> : `${i.teacher ? 'sin fecha' : fmtDate(i.due_at)} · vale ${i.points_max}`}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}

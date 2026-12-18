import { Link } from 'react-router-dom';
import { daysUntil } from '@/features/items/dates';
import type { Item } from '@/features/items/types';
import { useTopics } from './api';
import { countdown, dayName } from './ExamTopics';
import { studyPlan } from './plan';

/** En Hoy: exámenes de las próximas dos semanas, cuenta regresiva y qué repasar hoy. */
export function ExamsCard({ items, subjectName }: { items: Item[]; subjectName: (id: string) => string }) {
  const exams = items
    .filter((i) => i.kind === 'examen' && i.points_got === null && i.due_at && daysUntil(i.due_at) >= 0 && daysUntil(i.due_at) <= 14)
    .sort((a, b) => a.due_at!.localeCompare(b.due_at!));
  const { topics } = useTopics(exams.map((e) => e.id));
  if (!exams.length) return null;

  return (
    <section className="card">
      <h2>Exámenes</h2>
      <ul className="list list--flat">
        {exams.map((e) => {
          const days = daysUntil(e.due_at!);
          const plan = studyPlan(topics?.[e.id] ?? [], days);
          const today = plan.find((d) => d.offset === 0);
          return (
            <li key={e.id} className="list__row exam-row">
              <span className="list__name">
                <span><Link to={`/tareas/${e.id}`}>{e.title}</Link><span className="muted small"> · {subjectName(e.subject_id)} · {countdown(days)}</span></span>
                <span className="small">
                  {today?.general && <>Hoy: repaso general y <Link to={`/repaso?materia=${e.subject_id}`}>tarjetas</Link>.</>}
                  {today && !today.general && <>Hoy repasa: {today.topics.map((t, i) => <span key={t.id}>{i > 0 && ', '}<Link to={`/lecciones/${t.id}`}>{t.title}</Link></span>)}</>}
                  {!today && plan[0] && <span className="muted">Empiezas a repasar: {dayName(plan[0].offset).toLowerCase()}.</span>}
                  {!today && !plan[0] && <span className="muted">Es hoy. ¡Éxitos!</span>}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

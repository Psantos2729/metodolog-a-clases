import { Link } from 'react-router-dom';
import { daysUntil } from '@/features/items/dates';
import type { Item } from '@/features/items/types';
import { useSubjectLessons } from '@/features/lessons/api';
import { setTopic, useTopics } from './api';
import { studyPlan } from './plan';

export const dayName = (offset: number) => {
  if (offset === 0) return 'Hoy';
  if (offset === 1) return 'Mañana';
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric' });
};

export const countdown = (days: number) => (days < 0 ? 'ya pasó' : days === 0 ? 'es hoy' : days === 1 ? 'es mañana' : `faltan ${days} días`);

/** En un examen: qué lecciones entran, cuenta regresiva y el plan de repaso día por día. */
export function ExamTopics({ item }: { item: Item }) {
  const lessons = useSubjectLessons(item.subject_id);
  const { topics, reload } = useTopics([item.id]);
  const chosen = topics?.[item.id] ?? [];
  const days = item.due_at ? daysUntil(item.due_at) : null;
  const plan = days === null ? [] : studyPlan(chosen, days);

  async function toggle(lessonId: string, on: boolean) {
    if (await setTopic(item.id, lessonId, on)) reload();
  }

  return (
    <section className="card form">
      <div className="card__head">
        <h2>Modo examen</h2>
        {days !== null && <strong className={days >= 0 && days <= 3 ? 'warn' : undefined}>{countdown(days)}</strong>}
      </div>
      <fieldset className="topics">
        <legend className="muted small">¿Qué lecciones entran?</legend>
        {lessons?.length === 0 && <p className="muted small">Esta materia aún no tiene lecciones.</p>}
        {lessons?.map((l) => (
          <label key={l.id} className="topic">
            <input type="checkbox" checked={chosen.some((t) => t.id === l.id)} onChange={(e) => toggle(l.id, e.target.checked)} />
            {l.title}
          </label>
        ))}
      </fieldset>
      {days === null && <p className="muted small">Pon la fecha del examen para ver el plan de repaso.</p>}
      {plan.length > 0 && (
        <ol className="plan">
          {plan.map((d) => (
            <li key={d.offset}>
              <strong className="first-up">{dayName(d.offset)}</strong>{' '}
              {d.general ? (
                <span>Repaso general: autoexamen de {d.topics.length ? 'todos los temas' : 'lo visto'} y <Link to={`/repaso?materia=${item.subject_id}`}>tarjetas</Link>.</span>
              ) : (
                d.topics.map((t, i) => <span key={t.id}>{i > 0 && ', '}<Link to={`/lecciones/${t.id}`}>{t.title}</Link></span>)
              )}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

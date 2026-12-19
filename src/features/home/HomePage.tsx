import { Link } from 'react-router-dom';
import { useCardCounts } from '@/features/cards/api';
import { grade } from '@/features/grades/grade';
import { daysUntil, fmtDate } from '@/features/items/dates';
import { isOpen, type Item } from '@/features/items/types';
import { useItems } from '@/features/items/useItems';
import { usePeriods } from '@/features/periods/api';
import { currentPeriod, itemPeriod } from '@/features/periods/periods';
import { JournalCard } from '@/features/journal/JournalCard';
import { ExamsCard } from '@/features/exam/ExamsCard';
import { useSubjects } from '@/features/subjects/useSubjects';

const when = (d: number) => (d < 0 ? 'vencida' : d === 0 ? 'hoy' : d === 1 ? 'mañana' : `en ${d} días`);

export function HomePage() {
  const { subjects, error: e1 } = useSubjects();
  const { items, error: e2 } = useItems();
  const { periods } = usePeriods();
  const cur = periods?.some((p) => p.start && p.end) ? currentPeriod(periods) : null;
  const inCur = (i: Item) => cur === null || itemPeriod(i, periods!) === cur;
  const cards = useCardCounts();
  const today = new Date().toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });
  const byId = new Map(subjects?.map((s) => [s.id, s]) ?? []);
  const open = (items ?? []).filter(isOpen);
  const planned = open.filter((i) => i.plan_at && daysUntil(i.plan_at) <= 0);
  const soon = open.filter((i) => i.due_at && daysUntil(i.due_at) <= 7);

  const row = (i: Item, date: string | null) => (
    <li key={i.id} className="list__row">
      <span className="dot" style={{ background: byId.get(i.subject_id)?.color }} />
      <Link to={`/tareas/${i.id}`} className="list__name">
        {i.title}<span className="muted small"> · {byId.get(i.subject_id)?.name}</span>
      </Link>
      {date && <span className={`small ${daysUntil(date) < 0 ? 'warn' : 'muted'}`}>{fmtDate(date)} · {when(daysUntil(date))}</span>}
    </li>
  );

  return (
    <>
      <header className="page-head">
        <p className="muted first-up">{today}</p>
        <h1>Hoy</h1>
      </header>
      {(e1 || e2) && <p className="warn">{e1 ?? e2}</p>}
      {cards && cards.due > 0 && (
        <Link to="/repaso" className="card due">
          <strong>{cards.due}</strong> tarjetas por repasar <span className="btn btn--acc">Repasar</span>
        </Link>
      )}
      {items && <ExamsCard items={items} subjectName={(id) => byId.get(id)?.name ?? ''} />}
      <section className="hero">
        <h2>Planeado para hoy</h2>
        {planned.length === 0
          ? <p>Nada planeado. En cada tarea puedes poner «La hago el…» y aparece aquí ese día.</p>
          : <ul className="list list--flat hero__list">{planned.map((i) => row(i, null))}</ul>}
      </section>
      <section className="card">
        <div className="card__head"><h2>Próximas entregas</h2><Link to="/tareas" className="muted small">Todas</Link></div>
        {soon.length === 0 ? <p className="muted">Nada en los próximos 7 días.</p> : <ul className="list list--flat">{soon.map((i) => row(i, i.due_at))}</ul>}
      </section>
      <JournalCard />
      <section className="card">
        <div className="card__head"><h2>Notas y metas{cur && ` · Informe ${cur}`}</h2><Link to="/materias" className="muted small">Cambiar metas</Link></div>
        <ul className="goals">
          {subjects?.filter((s) => s.kind !== 'registro').map((s) => {
            const g = grade((items ?? []).filter((i) => i.subject_id === s.id && inCur(i)), s.goal);
            const risk = g.needed !== null && g.needed > 100;
            return (
              <li key={s.id}>
                <span className="dot" style={{ background: s.color }} />
                <Link to={`/materias/${s.id}`}>{s.name}</Link>
                <strong className={risk ? 'warn' : undefined} title={`Meta ${s.goal}`}>
                  {g.current === null ? '—' : g.current.toFixed(0)}<span className="muted small"> / {s.goal}</span>
                </strong>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

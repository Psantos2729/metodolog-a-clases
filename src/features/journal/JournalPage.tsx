import { useState } from 'react';
import { useItems } from '@/features/items/useItems';
import { emptyEntry, MOODS, useJournal } from './api';
import { TodayForm } from './TodayForm';
import { dayKey, weekOf } from './week';
import { WeeklyReview } from './WeeklyReview';

const fmtDay = (day: string) =>
  new Date(`${day}T12:00`).toLocaleDateString('es-GT', { weekday: 'long', day: 'numeric', month: 'long' });

export function JournalPage() {
  const now = new Date();
  const today = dayKey(now);
  const since = dayKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 20));
  const { entries, error, save } = useJournal(since);
  const { items } = useItems();
  const [review, setReview] = useState(now.getDay() === 0); // domingo
  if (error) return <p className="warn">{error}</p>;
  if (!entries) return <p className="muted">Cargando…</p>;
  const entry = entries.find((e) => e.day === today) ?? emptyEntry(today);
  const past = entries.filter((e) => e.day !== today);
  const saveToday = (patch: Parameters<typeof save>[1]) => save(today, patch);

  return (
    <>
      <header className="page-head">
        <h1>Bitácora</h1>
        <p className="muted first-up">{fmtDay(today)} · menos de 30 segundos.</p>
      </header>
      <section className="card"><TodayForm entry={entry} save={saveToday} /></section>
      {review ? (
        <WeeklyReview entries={entries.filter((e) => e.day >= weekOf(now).from)} items={items ?? []} today={entry} save={saveToday} />
      ) : (
        <button type="button" className="btn btn--ghost" onClick={() => setReview(true)}>Hacer la revisión semanal ahora</button>
      )}
      {past.length > 0 && (
        <section className="card">
          <h2>Días anteriores</h2>
          <ul className="list list--flat">
            {past.map((e) => (
              <li key={e.day} className="list__row journal-row">
                <span className="mood-mark" aria-label={e.mood ? `Ánimo ${e.mood} de 5` : 'Sin ánimo'}>{e.mood ? MOODS[e.mood - 1] : '·'}</span>
                <span className="list__name">
                  <span className="first-up small muted">{fmtDay(e.day)}{e.minutes ? ` · ${e.minutes} min` : ''}</span>
                  <span>{e.studied || '—'}</span>
                  {e.week_plan && <span className="small muted">Plan de la semana: {e.week_plan}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

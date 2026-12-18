import { Link } from 'react-router-dom';
import { MOODS, useJournal } from './api';
import { dayKey, streak } from './week';

/** En Hoy: el ánimo de un toque y el enlace a la bitácora; los domingos recuerda la revisión. */
export function JournalCard() {
  const today = dayKey(new Date());
  const { entries, save } = useJournal(dayKey(new Date(Date.now() - 60 * 864e5)));
  const run = entries ? streak(entries.map((e) => e.day), new Date()) : 0;
  const entry = entries?.find((e) => e.day === today);
  const sunday = new Date().getDay() === 0;
  return (
    <section className="card">
      <div className="card__head">
        <h2>Bitácora de hoy{run > 1 && <span className="muted small"> · {run} días seguidos</span>}</h2>
        <Link to="/bitacora" className="muted small">{entry?.studied ? 'Ver' : 'Escribir'}</Link>
      </div>
      <div className="moods" role="radiogroup" aria-label="¿Cómo te fue hoy?">
        {MOODS.map((m, i) => (
          <button key={m} type="button" role="radio" aria-checked={entry?.mood === i + 1} aria-label={`Ánimo ${i + 1} de 5`}
            className="mood" onClick={() => save(today, { mood: i + 1 })}>{m}</button>
        ))}
      </div>
      {entry?.studied && <p className="small muted">{entry.studied}</p>}
      {sunday && !entry?.week_plan && <p className="small"><Link to="/bitacora">Es domingo: haz tu revisión semanal (10 min) →</Link></p>}
    </section>
  );
}

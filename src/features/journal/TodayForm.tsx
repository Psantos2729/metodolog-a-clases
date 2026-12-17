import { useState } from 'react';
import { MOODS, type Entry } from './api';

/** Bitácora de hoy: cada campo se guarda al salir de él, el ánimo al tocarlo. */
export function TodayForm({ entry, save }: { entry: Entry; save: (patch: Partial<Entry>) => Promise<boolean> }) {
  const [studied, setStudied] = useState(entry.studied);
  const [tomorrow, setTomorrow] = useState(entry.tomorrow);
  const [minutes, setMinutes] = useState(entry.minutes === null ? '' : String(entry.minutes));
  const [msg, setMsg] = useState('');

  async function put(patch: Partial<Entry>) {
    setMsg((await save(patch)) ? 'Guardado' : 'No se guardó');
  }
  function saveMinutes() {
    const n = minutes.trim() === '' ? null : Math.round(Number(minutes));
    if (n !== null && !(n >= 0 && n <= 1440)) return setMsg('Minutos entre 0 y 1440');
    if (n !== entry.minutes) void put({ minutes: n });
  }

  return (
    <form className="form" onSubmit={(e) => e.preventDefault()}>
      <label className="form__field">
        <span className="muted small">¿Qué estudié hoy?</span>
        <textarea className="field" rows={2} value={studied} onChange={(e) => setStudied(e.target.value)}
          onBlur={() => studied !== entry.studied && put({ studied })} />
      </label>
      <div className="form__field">
        <span className="muted small">¿Cómo me fue?</span>
        <div className="moods" role="radiogroup" aria-label="Ánimo">
          {MOODS.map((m, i) => (
            <button key={m} type="button" role="radio" aria-checked={entry.mood === i + 1} aria-label={`Ánimo ${i + 1} de 5`}
              className="mood" onClick={() => put({ mood: i + 1 })}>{m}</button>
          ))}
        </div>
      </div>
      <div className="form__pair">
        <label className="form__field">
          <span className="muted small">Pendiente para mañana</span>
          <textarea className="field" rows={2} value={tomorrow} onChange={(e) => setTomorrow(e.target.value)}
            onBlur={() => tomorrow !== entry.tomorrow && put({ tomorrow })} />
        </label>
        <label className="form__field">
          <span className="muted small">Minutos de estudio (opcional)</span>
          <input className="field" inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} onBlur={saveMinutes} />
        </label>
      </div>
      <span className="muted small" role="status">{msg}</span>
    </form>
  );
}

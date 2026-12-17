import { useState } from 'react';
import type { Item } from '@/features/items/types';
import { MOODS, type Entry } from './api';
import { summarize } from './week';

const PROMPTS: [keyof Entry & `week_${string}`, string][] = [
  ['week_good', '¿Qué funcionó esta semana?'],
  ['week_bad', '¿Qué no funcionó o qué evité?'],
  ['week_plan', '¿Qué voy a hacer distinto la próxima semana?'],
];

/** Revisión de 10 minutos: el resumen de la semana y tres preguntas. Se guarda en el día de hoy. */
export function WeeklyReview({ entries, items, today, save }: {
  entries: Entry[];
  items: Item[];
  today: Entry;
  save: (patch: Partial<Entry>) => Promise<boolean>;
}) {
  const s = summarize(entries, items, new Date());
  const [text, setText] = useState({ week_good: today.week_good, week_bad: today.week_bad, week_plan: today.week_plan });
  const [msg, setMsg] = useState('');
  const list = (l: Item[]) => (l.length ? l.map((i) => i.title).join(', ') : 'ninguna');

  return (
    <section className="card form">
      <h2>Revisión semanal</h2>
      <ul className="week">
        <li><strong>{s.days}</strong> de 7 días con bitácora{s.minutes > 0 && <> · <strong>{Math.round(s.minutes / 6) / 10}</strong> h de estudio</>}</li>
        <li>Ánimo promedio: {s.mood === null ? '—' : `${MOODS[Math.round(s.mood) - 1]} ${s.mood.toFixed(1)}`}</li>
        <li>Entregadas: {list(s.done as Item[])}</li>
        {s.late.length > 0 && <li className="warn">Vencidas sin entregar: {list(s.late as Item[])}</li>}
        <li>Próximos 7 días: {list(s.next as Item[])}</li>
      </ul>
      {PROMPTS.map(([k, label]) => (
        <label key={k} className="form__field">
          <span className="muted small">{label}</span>
          <textarea className="field" rows={2} value={text[k]} onChange={(e) => setText({ ...text, [k]: e.target.value })}
            onBlur={async () => text[k] !== today[k] && setMsg((await save({ [k]: text[k] })) ? 'Guardado' : 'No se guardó')} />
        </label>
      ))}
      <span className="muted small" role="status">{msg}</span>
    </section>
  );
}

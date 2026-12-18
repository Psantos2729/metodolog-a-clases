import { useEffect, useState } from 'react';
import { useJournal } from './api';
import { dayKey } from './week';

const KEY = 'cronometro';
interface Running { subjectId: string; start: number }
const read = (): Running | null => JSON.parse(localStorage.getItem(KEY) ?? 'null');

/** Cronómetro de una materia: al parar suma los minutos (y la materia) a la bitácora de hoy. */
export function Timer({ subjectId, name }: { subjectId: string; name: string }) {
  const today = dayKey(new Date());
  const { entries, save } = useJournal(today);
  const [run, setRun] = useState(read);
  const [now, setNow] = useState(Date.now());
  const mine = run?.subjectId === subjectId;

  useEffect(() => {
    if (!mine) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [mine]);

  function start() {
    const r = { subjectId, start: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(r)); // sobrevive a recargar o cerrar la pestaña
    setRun(r);
    setNow(r.start);
  }

  async function stop() {
    const min = Math.round((Date.now() - run!.start) / 60000);
    const old = entries?.find((e) => e.day === today);
    const studied = [old?.studied, `${name} (${min} min)`].filter(Boolean).join(' · ').slice(0, 2000);
    if (min === 0 || (await save(today, { minutes: Math.min(1440, (old?.minutes ?? 0) + min), studied }))) {
      localStorage.removeItem(KEY);
      setRun(null);
    }
  }

  const secs = mine ? Math.floor((now - run!.start) / 1000) : 0;
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  return (
    <div className="tools">
      {mine
        ? <button type="button" className="btn btn--acc" onClick={stop}>Parar · {clock}</button>
        : <button type="button" className="btn btn--ghost" onClick={start} disabled={Boolean(run)} title={run ? 'Hay otro cronómetro corriendo' : undefined}>
            ▶ Estudiar {name}
          </button>}
    </div>
  );
}

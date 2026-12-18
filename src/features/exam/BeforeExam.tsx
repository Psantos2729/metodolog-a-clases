import { useEffect, useState } from 'react';

const TEN = 10 * 60;

/** Antes del examen: 10 minutos para escribir lo que te preocupa (Ramirez y Beilock, 2011). No se guarda. */
export function BeforeExam() {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);

  return (
    <section className="card form">
      <h2>Antes del examen</h2>
      <p className="small muted">Escribe 10 minutos lo que te preocupa del examen. Sacarlo de la cabeza ayuda a rendir mejor. No se guarda.</p>
      {left === null
        ? <button type="button" className="btn btn--acc" onClick={() => setLeft(TEN)}>Empezar 10 min</button>
        : <>
            <p className="small" role="timer">{left > 0 ? `Quedan ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}` : 'Listo. Respira y a darle.'}</p>
            <textarea className="field" rows={8} aria-label="Lo que me preocupa" autoFocus />
          </>}
    </section>
  );
}

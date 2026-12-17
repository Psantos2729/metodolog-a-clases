import { useState } from 'react';
import { Markdown } from '@/ui/Markdown';
import type { QuizItem } from './api';

/** Autoexamen: intentas responder de memoria, ves la respuesta y dices si la sabías. */
export function SelfQuiz({ quiz }: { quiz: QuizItem[] }) {
  const [step, setStep] = useState(-1); // -1: sin empezar
  const [shown, setShown] = useState(false);
  const [missed, setMissed] = useState<number[]>([]);
  if (quiz.length === 0) return null;

  const start = () => {
    setStep(0);
    setShown(false);
    setMissed([]);
  };
  const answer = (knew: boolean) => {
    if (!knew) setMissed((m) => [...m, step]);
    setStep(step + 1);
    setShown(false);
  };

  return (
    <section className="card quiz" aria-live="polite">
      <div className="card__head">
        <h2>Autoexamen</h2>
        <span className="muted small">{step >= 0 && step < quiz.length ? `${step + 1} de ${quiz.length}` : `${quiz.length} preguntas`}</span>
      </div>
      {step === -1 && (
        <>
          <p className="muted">Responde de memoria, en voz alta o en papel, antes de ver la respuesta.</p>
          <button type="button" className="btn btn--acc" onClick={start}>Empezar</button>
        </>
      )}
      {step >= 0 && step < quiz.length && (
        <>
          <Markdown text={quiz[step].q} />
          {shown ? (
            <>
              <div className="quiz__answer"><Markdown text={quiz[step].a} /></div>
              <div className="quiz__row">
                <button type="button" className="btn btn--acc" onClick={() => answer(true)}>La sabía</button>
                <button type="button" className="btn btn--ghost" onClick={() => answer(false)}>No la sabía</button>
              </div>
            </>
          ) : (
            <button type="button" className="btn btn--ghost" onClick={() => setShown(true)}>Ver respuesta</button>
          )}
        </>
      )}
      {step >= quiz.length && (
        <>
          <p><strong>Supiste {quiz.length - missed.length} de {quiz.length}.</strong></p>
          {missed.length > 0 && (
            <>
              <p className="muted small">Vuelve a leer:</p>
              <ul>{missed.map((i) => <li key={i}><Markdown text={quiz[i].q} /></li>)}</ul>
            </>
          )}
          <button type="button" className="btn btn--ghost" onClick={start}>Otra vez</button>
        </>
      )}
    </section>
  );
}

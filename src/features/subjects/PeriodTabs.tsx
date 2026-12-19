import { COUNT, halves } from '@/features/periods/periods';

const fmt = (x: number | null) => (x === null ? '—' : x.toFixed(0));

/** Pestañas de los 6 informes con su nota, y la nota de cada mitad y la final. */
export function PeriodTabs({ scores, current, onPick }: { scores: (number | null)[]; current: number; onPick: (n: number) => void }) {
  const { half, final } = halves(scores);
  return (
    <section className="card form">
      <div className="tabs" role="tablist" aria-label="Informes">
        {Array.from({ length: COUNT }, (_, i) => (
          <button key={i} type="button" role="tab" aria-selected={current === i + 1} className="tab" onClick={() => onPick(i + 1)}>
            Informe {i + 1} · {fmt(scores[i])}
          </button>
        ))}
      </div>
      <div className="halves small">
        <div><span className="muted">Mitad 1 (40-40-20)</span><strong>{fmt(half[0])}</strong></div>
        <div><span className="muted">Mitad 2 (40-40-20)</span><strong>{fmt(half[1])}</strong></div>
        <div><span className="muted">Final del año</span><strong>{fmt(final)}</strong></div>
      </div>
      <p className="muted small">Notas sobre lo ya calificado; los informes sin nota aún no cuentan.</p>
    </section>
  );
}

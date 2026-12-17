import { useState } from 'react';
import { grade } from '@/features/grades/grade';
import type { Item } from './types';

/** «Si sacas X»: cómo queda la materia con una nota hipotética en este punto. */
export function Simulator({ item, siblings, goal }: { item: Item; siblings: Item[]; goal: number }) {
  const [x, setX] = useState(item.points_max);
  const after = grade(
    siblings.map((i) => (i.id === item.id ? { ...i, points_got: x } : i)),
    goal,
  );
  return (
    <section className="card sim">
      <h2>Si sacas…</h2>
      <label className="sim__row">
        <input type="range" min={0} max={item.points_max} step={0.5} value={x} onChange={(e) => setX(Number(e.target.value))} />
        <strong>{x} de {item.points_max}</strong>
      </label>
      <p>
        Llevarías <strong>{after.earned.toFixed(1)}</strong> de {after.graded} puntos calificados
        {after.current !== null && <> ({after.current.toFixed(0)} %)</>}.{' '}
        {after.needed === null
          ? after.earned >= goal ? 'Llegas a tu meta.' : 'No llegas a tu meta.'
          : after.needed > 100
            ? <span className="warn">Tu meta de {goal} ya no se alcanza (máximo {after.maxReachable.toFixed(1)}).</span>
            : <>Para tu meta de {goal} necesitarías {after.needed.toFixed(0)} % en lo que queda.</>}
      </p>
    </section>
  );
}

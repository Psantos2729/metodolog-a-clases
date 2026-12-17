import { useRef, useState } from 'react';

const LIMIT = 200; // cada estado es la lista de trazos (comparte los trazos con los demás): ocupa muy poco

/** Deshacer y rehacer: se guarda el estado de antes de cada trazo, texto, hoja nueva o borrado. */
export function useHistory<S>(current: () => S, apply: (s: S) => void) {
  const back = useRef<S[]>([]);
  const fwd = useRef<S[]>([]);
  const [, bump] = useState(0); // solo para que los botones se activen o apaguen
  /** `before`: el estado de antes, si ya cambió (la goma solo cuenta si borró algo). */
  const record = (before: S = current()) => {
    back.current = [...back.current.slice(1 - LIMIT), before];
    fwd.current = [];
    bump((n) => n + 1);
  };
  const move = (from: typeof back, to: typeof back) => {
    const s = from.current.pop();
    if (s === undefined) return;
    to.current.push(current());
    apply(s);
    bump((n) => n + 1);
  };
  return {
    record,
    undo: () => move(back, fwd),
    redo: () => move(fwd, back),
    canUndo: back.current.length > 0,
    canRedo: fwd.current.length > 0,
  };
}

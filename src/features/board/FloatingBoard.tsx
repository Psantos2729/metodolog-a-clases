import { useLocation } from 'react-router-dom';
import { Board } from './Board';
import { boardForPath, parseKey } from './target';

/** Botón ✎ en todas las páginas, ligado a la lección o materia que estás viendo, o la pizarra libre. */
export function FloatingBoard() {
  const { pathname } = useLocation();
  const id = boardForPath(pathname);
  return (
    <div className="board-fab" title={`Pizarra: ${parseKey(id).kind}`}>
      <Board key={id} problemId={id} floating />
    </div>
  );
}

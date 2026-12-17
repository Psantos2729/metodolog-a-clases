import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BoardCanvas } from './BoardCanvas';
import { Menu } from './BoardBar';
import { openBoardWindow } from './target';

type Mode = 'cerrada' | 'aqui' | 'lado';

/**
 * Pizarra de un problema o lección: debajo del enunciado, en un panel fijo a la derecha (computadora) o en
 * otra ventana. Las tres muestran el mismo dibujo y se sincronizan. Dónde abrirla se elige en un menú.
 */
export function Board({ problemId, floating = false }: { problemId: string; floating?: boolean }) {
  const [mode, setMode] = useState<Mode>('cerrada');
  useEffect(() => {
    document.body.classList.toggle('has-dock', mode === 'lado');
    return () => document.body.classList.remove('has-dock');
  }, [mode]);

  const places = (
    <>
      {mode !== 'aqui' && !floating && <button type="button" onClick={() => setMode('aqui')}>▤ Aquí abajo</button>}
      {mode !== 'lado' && <button type="button" className="dock-only" onClick={() => setMode('lado')}>◧ A un lado</button>}
      <button type="button" onClick={() => { openBoardWindow(problemId); setMode('cerrada'); }}>↗ En otra ventana</button>
    </>
  );
  if (mode === 'cerrada')
    return <Menu label={floating ? '✎' : '✎ Pizarra ▾'} className={floating ? 'menu--fab' : 'menu--open-btn'}>{places}</Menu>;

  const body = (
    <>
      <div className="row between">
        <strong className="small">✎ Pizarra</strong>
        <span className="row">
          <Menu label="Mover ▾" className="menu--right">{places}</Menu>
          <button type="button" className="bt" aria-label="Cerrar la pizarra" title="Cerrar" onClick={() => setMode('cerrada')}>✕</button>
        </span>
      </div>
      <BoardCanvas id={problemId} />
    </>
  );
  return mode === 'lado' ? (
    <aside className="board-dock panel enter" aria-label="Pizarra a un lado">
      {body}
      <Link to="/pizarras" className="small muted">Todas tus pizarras →</Link>
    </aside>
  ) : (
    <section className="panel enter board-panel">{body}</section>
  );
}

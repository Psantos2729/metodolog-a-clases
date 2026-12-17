import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { boardStore, listBoards, type BoardRow } from './store';
import { render, type Scene } from './scene';
import { SHEET, W } from './draw';
import { openBoardWindow, parseKey } from './target';
import './board.css';

/** Todas tus pizarras, la más reciente primero, con miniatura y enlaces. */
export function BoardsPage() {
  const [all, setAll] = useState<BoardRow[] | null>(null);
  const [error, setError] = useState('');
  const [tick, refresh] = useState(0);
  useEffect(() => {
    listBoards().then(setAll, (e: Error) => setError(e.message));
  }, [tick]);
  const remove = (key: string, title: string) => {
    if (!window.confirm(`¿Borrar la pizarra de «${title}»? No se puede deshacer.`)) return;
    void boardStore().del(key).then(() => refresh((n) => n + 1));
  };
  return (
    <>
      <header className="page-head">
        <h1>Pizarras</h1>
        <p className="muted">
          Cada lección y cada materia tiene su pizarra, y hay una libre. Ábrela con el botón ✎ desde cualquier página: aquí
          abajo, a un lado o en otra ventana. Se guarda sola en tu cuenta.
        </p>
      </header>
      {error && <p className="warn">{error}</p>}
      {all?.length === 0 && <p className="muted">Aún no has dibujado en ninguna pizarra.</p>}
      <ul className="card list">
        {all?.map((b) => {
          const t = parseKey(b.key);
          const title = b.lessons?.title ?? b.subjects?.name ?? 'Pizarra libre';
          return (
            <li key={b.key} className="list__row board-row">
              <Thumb scene={b.scene} title={title} />
              <span className="list__name">
                <span className="muted small">{t.kind} · </span><Link to={t.path}>{title}</Link>
              </span>
              <button type="button" className="btn btn--ghost" onClick={() => openBoardWindow(b.key)}>Abrir ↗</button>
              <button type="button" className="link-btn small" onClick={() => remove(b.key, title)}>Borrar</button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

const THUMB = 0.15;
/** Miniatura: la primera hoja, pintada de los trazos. */
function Thumb({ scene, title }: { scene: Scene; title: string }) {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (c.current) render(c.current, scene, THUMB);
  }, [scene]);
  return <canvas ref={c} className="board-thumb" width={W * THUMB} height={SHEET * THUMB} role="img" aria-label={`Pizarra de ${title}`} />;
}

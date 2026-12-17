import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BoardCanvas } from './BoardCanvas';
import { boardTitle } from './store';
import { parseKey } from './target';

/** La pizarra sola, para su propia ventana: título y enlace a la lección o materia. */
export function BoardPage() {
  const { id = '' } = useParams();
  const t = parseKey(id);
  const [title, setTitle] = useState('');
  useEffect(() => {
    boardTitle(id).then(setTitle, () => setTitle(t.kind));
  }, [id, t.kind]);
  useEffect(() => {
    document.title = `Pizarra · ${title}`;
  }, [title]);
  const href = `${import.meta.env.BASE_URL}${t.path.slice(1)}`;
  // Si la abrió la app, el enlace lleva la otra ventana a la lección en vez de abrir una tercera.
  const goBack = (e: React.MouseEvent) => {
    if (!window.opener || window.opener.closed) return;
    e.preventDefault();
    window.opener.location.href = href;
    window.opener.focus();
  };
  return (
    <main className="board-page">
      <div className="row between">
        <span><span className="tag">{t.kind}</span> <strong>{title}</strong></span>
        <span className="row small">
          {t.path !== '/' && <a href={href} onClick={goBack}>Ir a la {t.kind.toLowerCase()} ↗</a>}
          <a href={`${import.meta.env.BASE_URL}pizarras`}>Todas tus pizarras</a>
        </span>
      </div>
      <BoardCanvas id={id} fit />
    </main>
  );
}

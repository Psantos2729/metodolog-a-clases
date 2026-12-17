import { useState, type ReactNode } from 'react';

export const COLORS = ['#ece6d4', '#ffd166', '#8be08b', '#ff6b6b'];
export type Tool = 'lapiz' | 'recta' | 'circulo' | 'punto' | 'texto' | 'goma';
export type Grid = 'nada' | 'cuadricula' | 'ejes';

const TOOLS: [Tool, string, string][] = [
  ['lapiz', '✎', 'Lápiz'], ['recta', '／', 'Regla: arrastra de un punto a otro'], ['circulo', '◯', 'Compás: toca el centro y arrastra'],
  ['punto', '•A', 'Punto con nombre: toca donde va'], ['texto', 'Aa', 'Texto: toca donde quieras escribir'], ['goma', '⌫', 'Goma: quita los trazos que toca'],
];
const WIDTHS: [number, string][] = [[3, 'Fino'], [5, 'Normal'], [10, 'Grueso']];

/** Menú desplegable con <details>: se cierra solo al elegir una opción. */
export function Menu({ label, children, className = '' }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <details className={`menu ${className}`}>
      <summary className="bt" aria-label={typeof label === 'string' ? label : undefined}>{label}</summary>
      <div className="menu__list" onClick={(e) => ((e.currentTarget.parentElement as HTMLDetailsElement).open = false)}>{children}</div>
    </details>
  );
}

interface Props {
  tool: Tool; setTool: (t: Tool) => void; color: string; setColor: (c: string) => void;
  width: number; setWidth: (w: number) => void; grid: Grid; setGrid: (g: Grid) => void;
  clear: () => void; zoom: number; step: (d: 1 | -1) => void; nextPoint: string;
  history: { undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean };
  download: () => void; copy: () => Promise<boolean>;
}

/** Barra compacta de la pizarra: deshacer, herramientas, grosor, colores, fondo, zoom y más opciones. */
export function BoardBar(p: Props) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async () => {
    setCopied((await p.copy()) ? '¡Copiada! Pégala con Ctrl+V' : 'Este navegador no deja copiar: usa Descargar');
    setTimeout(() => setCopied(null), 2500);
  };
  return (
    <div className="board-bar" role="toolbar" aria-label="Herramientas de la pizarra">
      <span className="board-bar__group">
        <button type="button" className="bt" title="Deshacer (Ctrl+Z)" aria-label="Deshacer" disabled={!p.history.canUndo} onClick={p.history.undo}>↶</button>
        <button type="button" className="bt" title="Rehacer (Ctrl+Y)" aria-label="Rehacer" disabled={!p.history.canRedo} onClick={p.history.redo}>↷</button>
      </span>
      <span className="board-bar__group">
        {TOOLS.map(([t, icon, name]) => (
          <button key={t} type="button" className={`bt ${p.tool === t ? 'bt--on' : ''}`} aria-pressed={p.tool === t}
            title={t === 'punto' ? `${name} (sigue: ${p.nextPoint})` : name} aria-label={name.split(':')[0]} onClick={() => p.setTool(t)}>{icon}</button>
        ))}
      </span>
      <span className="board-bar__group">
        {WIDTHS.map(([w, name]) => (
          <button key={w} type="button" className={`bt bt--width ${p.width === w ? 'bt--on' : ''}`} title={`Trazo ${name.toLowerCase()}`}
            aria-label={`Trazo ${name.toLowerCase()}`} aria-pressed={p.width === w} onClick={() => p.setWidth(w)}>
            <i style={{ height: w, background: 'currentColor' }} />
          </button>
        ))}
      </span>
      <span className="board-bar__group">
        {COLORS.map((c) => (
          <button key={c} type="button" className={`swatch ${p.tool !== 'goma' && c === p.color ? 'swatch--on' : ''}`} style={{ background: c }}
            aria-label={`Color ${c}`} onClick={() => { p.setColor(c); if (p.tool === 'goma') p.setTool('lapiz'); }} />
        ))}
      </span>
      <select className="bt bt--select" aria-label="Fondo" value={p.grid} onChange={(e) => p.setGrid(e.target.value as Grid)}
        title="Con cuadrícula o ejes, los puntos, la regla y el compás se pegan a las intersecciones">
        <option value="nada">Fondo liso</option>
        <option value="cuadricula">Cuadrícula</option>
        <option value="ejes">Ejes</option>
      </select>
      <span className="board-bar__group" title="Zoom (Ctrl + rueda). Arrastra con clic derecho para moverte.">
        <button type="button" className="bt" aria-label="Alejar" onClick={() => p.step(-1)} disabled={p.zoom === 1}>−</button>
        <span className="bt bt--label">{Math.round(p.zoom * 100)}%</span>
        <button type="button" className="bt" aria-label="Acercar" onClick={() => p.step(1)} disabled={p.zoom === 3}>＋</button>
      </span>
      <Menu label="⋯" className="menu--right">
        <button type="button" onClick={p.download}>⤓ Descargar imagen (PNG)</button>
        <button type="button" onClick={() => void copy()}>⧉ Copiar imagen</button>
        <button type="button" onClick={() => window.confirm('¿Borrar todo lo de esta pizarra? Puedes deshacerlo.') && p.clear()}>🗑 Borrar todo</button>
      </Menu>
      {copied && <span role="status" className="small muted">{copied}</span>}
    </div>
  );
}

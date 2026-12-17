import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { BoardBar, COLORS, type Grid, type Tool } from './BoardBar';
import { boardChannel, boardStore } from './store';
import { MAX_SHEETS, persist, SHEET, snapTo, W, type Pt } from './draw';
import { drawShape, EMPTY, exportPng, hits, nextLetter, render, scaleFor, type Scene, type Shape } from './scene';
import { useHistory } from './history';
import { usePan } from './pan';
import './board.css';

let active: object | null = null; // la última pizarra que tocaste: a ella le llegan Ctrl+Z y Ctrl+Y
const half = (n: number) => Math.round(n * 2) / 2; // medio punto de precisión basta y achica lo guardado

/**
 * Superficie de la pizarra: lápiz, regla, compás, puntos con nombre, texto y goma (quita trazos enteros), con
 * deshacer y rehacer. Guarda trazos, no una imagen: se repinta nítida con cualquier zoom. Crece hacia abajo por
 * hojas. El fondo es CSS. Si la misma pizarra está abierta en otra ventana, se avisan por BroadcastChannel.
 */
export function BoardCanvas({ id, fit = false }: { id: string; fit?: boolean }) {
  const [color, setColor] = useState(COLORS[0]);
  const [tool, setTool] = useState<Tool>('lapiz');
  const [width, setWidth] = useState(5);
  const [grid, setGrid] = useState<Grid>('nada');
  const [scene, setSceneState] = useState<Scene>(EMPTY);
  const [full, setFull] = useState(false);
  const [text, setText] = useState<{ p: Pt; value: string } | null>(null);
  const pan = usePan();
  const me = useRef({});
  const canvas = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef(scene); // los eventos del puntero llegan antes de que React vuelva a pintar
  const drawing = useRef<Shape | null>(null); // trazo, recta o círculo a medio hacer
  const erasing = useRef<{ before: Scene; last: Pt } | null>(null);
  const textBox = useRef<HTMLTextAreaElement>(null);
  const snapOn = grid !== 'nada';
  const { h } = scene;
  const scale = scaleFor(pan.zoom, h);

  const setScene = (s: Scene) => {
    sceneRef.current = s;
    setSceneState(s);
  };
  const save = (s: Scene) => void persist(id, s).then((ok) => setFull(!ok)); // sin espacio: sigue en pantalla y se avisa
  const commit = (next: Scene, before = sceneRef.current) => {
    history.record(before);
    setScene(next);
    save(next);
  };
  const add = (s: Shape) => commit({ ...sceneRef.current, shapes: [...sceneRef.current.shapes, s] });
  const history = useHistory(() => sceneRef.current, (s: Scene) => {
    setScene(s);
    save(s);
  });

  useLayoutEffect(() => {
    if (canvas.current) render(canvas.current, scene, scale);
  }, [scene, scale]);
  const load = useCallback(async () => {
    const s = await boardStore().get(id).catch(() => undefined);
    sceneRef.current = s ?? EMPTY;
    setSceneState(sceneRef.current);
  }, [id]);
  useEffect(() => {
    void load();
    const ch = boardChannel(); // solo llega de OTRAS ventanas: la propia no se recarga
    const sync = (e: MessageEvent) => e.data === id && !drawing.current && !erasing.current && void load();
    ch.addEventListener('message', sync);
    return () => ch.removeEventListener('message', sync);
  }, [id, load]);

  const addSheet = () => commit({ ...sceneRef.current, h: Math.min(h + SHEET, SHEET * MAX_SHEETS) });
  const clear = () => commit(EMPTY);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (active !== me.current || !(e.ctrlKey || e.metaKey) || (e.target as HTMLElement).closest?.('input, textarea')) return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) history.undo();
      else if (k === 'y' || (k === 'z' && e.shiftKey)) history.redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  const download = async () => {
    const url = URL.createObjectURL(await exportPng(scene, snapOn));
    Object.assign(document.createElement('a'), { href: url, download: `pizarra-${id}.png` }).click();
    URL.revokeObjectURL(url);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': exportPng(scene, snapOn) })]);
      return true;
    } catch {
      return false; // el navegador no deja copiar imágenes: queda la descarga
    }
  };

  const at = (e: PointerEvent<HTMLCanvasElement>): Pt => {
    const r = e.currentTarget.getBoundingClientRect();
    return [half(((e.clientX - r.left) / r.width) * W), half(((e.clientY - r.top) / r.height) * h)];
  };
  const textRef = useRef(text);
  useEffect(() => {
    textRef.current = text;
    if (text) textBox.current?.focus();
  }, [text]);
  // El blur del cuadro y el clic que lo provoca llaman los dos: el ref evita escribir el texto dos veces.
  const writeText = () => {
    const t = textRef.current;
    textRef.current = null;
    if (t?.value.trim()) add({ t: 'text', c: color, p: t.p, s: t.value });
    setText(null);
  };
  /** Quita los trazos que toca la goma en el tramo de `a` a `b` (por tramos, para no saltarse líneas finas). */
  const erase = (a: Pt, b: Pt) => {
    const r = width * 3.5, steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (r / 2)));
    const pts = Array.from({ length: steps + 1 }, (_, i): Pt => [a[0] + ((b[0] - a[0]) * i) / steps, a[1] + ((b[1] - a[1]) * i) / steps]);
    const shapes = sceneRef.current.shapes.filter((s) => !pts.some((p) => hits(s, p, r)));
    if (shapes.length !== sceneRef.current.shapes.length) setScene({ ...sceneRef.current, shapes });
  };
  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    if (e.button !== 0) return; // clic derecho o de en medio: navegar (lo toma la caja, ver usePan)
    if (e.pointerType === 'touch' && pan.fingers() > 0) return cancel(); // segundo dedo: navegar, no dibujar
    active = me.current;
    const p = at(e);
    if (tool === 'texto') {
      e.preventDefault(); // sin esto el clic quita el foco del cuadro de texto recién abierto
      if (textRef.current) writeText();
      else setText({ p, value: '' });
      return;
    }
    if (tool === 'punto') return add({ t: 'point', c: color, p: snapTo(p, snapOn), name: nextLetter(sceneRef.current.shapes) });
    e.currentTarget.setPointerCapture(e.pointerId);
    if (tool === 'goma') {
      erasing.current = { before: sceneRef.current, last: p };
      return erase(p, p);
    }
    const q = snapTo(p, snapOn);
    drawing.current = tool === 'lapiz' ? { t: 'pen', c: color, w: width, pts: [...p] } : { t: tool === 'recta' ? 'line' : 'circle', c: color, w: width, a: q, b: q };
  };
  /** Deshace lo que empezó el primer dedo cuando llega el segundo. */
  const cancel = () => {
    if (erasing.current) setScene(erasing.current.before);
    drawing.current = erasing.current = null;
    if (canvas.current) render(canvas.current, sceneRef.current, scale);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    if (pan.panning()) return;
    const p = at(e), d = drawing.current, ctx = canvas.current?.getContext('2d');
    if (erasing.current) {
      erase(erasing.current.last, p);
      erasing.current.last = p;
    } else if (d?.t === 'pen' && ctx) {
      const n = d.pts.length, x = d.pts[n - 2], y = d.pts[n - 1];
      if (n > 2 && Math.hypot(p[0] - x, p[1] - y) < 1.5) return;
      d.pts.push(...p);
      drawShape(ctx, { ...d, pts: [x, y, ...p] }); // solo el tramo nuevo: no repinta todo en cada movimiento
    } else if ((d?.t === 'line' || d?.t === 'circle') && canvas.current && ctx) {
      d.b = snapTo(p, snapOn);
      render(canvas.current, sceneRef.current, scale); // shortcut: repinta todo en la vista previa; cachear si va lento con miles de trazos
      drawShape(ctx, d);
    }
  };
  const up = () => {
    const d = drawing.current, er = erasing.current;
    drawing.current = erasing.current = null;
    if (er && er.before !== sceneRef.current) {
      history.record(er.before);
      save(sceneRef.current);
    }
    const empty = (d?.t === 'line' || d?.t === 'circle') && d.a[0] === d.b[0] && d.a[1] === d.b[1]; // un clic sin arrastrar
    if (d && !empty) add(d);
  };

  return (
    <div className={`board-box ${fit ? 'board-box--fit' : ''}`}>
      <BoardBar tool={tool} setTool={(t) => { writeText(); setTool(t); }} color={color} setColor={setColor}
        width={width} setWidth={setWidth} grid={grid} setGrid={setGrid} clear={clear} zoom={pan.zoom} step={pan.step}
        history={history} nextPoint={nextLetter(scene.shapes)} download={() => void download()} copy={copy} />
      {full && (
        <p role="alert" className="warn small">
          No se pudo guardar el último trazo. Revisa tu conexión: sigue en pantalla y se guarda con el próximo trazo.
        </p>
      )}
      <div className="board-scroll" ref={pan.box} {...pan.handlers}>
        <div className={`board-wrap board--${grid}`}
          style={{ '--rows': h / 50, '--axis': `${(360 / h) * 100}%`, width: `${pan.zoom * 100}%` } as React.CSSProperties}>
          <canvas ref={canvas} className={`board board--${tool}`} width={Math.round(W * scale)} height={Math.round(h * scale)}
            aria-label="Pizarra para dibujar" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
          {text && (
            <textarea ref={textBox} className="board-text" rows={1} value={text.value} aria-label="Texto para la pizarra"
              placeholder="Escribe y presiona Enter" style={{ left: `${(text.p[0] / W) * 100}%`, top: `${(text.p[1] / h) * 100}%`, color }}
              onChange={(e) => setText({ ...text, value: e.target.value })} onBlur={writeText}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setText(null);
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); writeText(); }
              }} />
          )}
        </div>
        {h < SHEET * MAX_SHEETS && (
          <button type="button" className="board-more" onClick={addSheet}>＋ Más espacio abajo ({h / SHEET}/{MAX_SHEETS} hojas)</button>
        )}
      </div>
    </div>
  );
}

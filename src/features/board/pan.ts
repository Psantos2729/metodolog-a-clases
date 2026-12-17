import { useEffect, useRef, useState, type PointerEvent } from 'react';

export const ZOOMS = [1, 1.5, 2, 3];

/**
 * Navegar la pizarra: arrastrar con clic derecho (o el botón de en medio) mueve la vista, y el zoom agranda
 * el dibujo dentro de su caja (Ctrl + rueda o los botones). El lápiz sigue en el clic izquierdo.
 * En el teléfono: dos dedos arrastran la vista y pellizcar cambia el zoom; un dedo dibuja.
 */
export function usePan() {
  const [zoom, setZoom] = useState(1);
  const drag = useRef<{ x: number; y: number; left: number; top: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const touches = useRef(new Map<number, [number, number]>());
  const pinch = useRef<{ mid: [number, number]; dist: number } | null>(null);

  const zoomTo = (z: number) => {
    const el = box.current;
    if (!el) return setZoom(z);
    // Mantiene el centro de la vista al cambiar el zoom.
    const cx = (el.scrollLeft + el.clientWidth / 2) / zoom, cy = (el.scrollTop + el.clientHeight / 2) / zoom;
    setZoom(z);
    requestAnimationFrame(() => el.scrollTo(cx * z - el.clientWidth / 2, cy * z - el.clientHeight / 2));
  };
  const step = (dir: 1 | -1) => zoomTo(ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, ZOOMS.indexOf(zoom) + dir))]);
  const stepRef = useRef(step);
  useEffect(() => {
    stepRef.current = step;
  });
  useEffect(() => {
    // Ctrl + rueda (y pellizcar en el trackpad, que llega igual): escucha nativa no pasiva, si no el navegador
    // hace su propio zoom de página. Dos dedos en el trackpad sin pellizcar = scroll normal de la caja.
    const el = box.current;
    let acc = 0; // el trackpad manda muchos pasitos: se juntan para no saltar de 100 % a 300 % de golpe
    const wheel = (e: globalThis.WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      acc += e.deltaY;
      if (Math.abs(acc) < 40) return;
      stepRef.current(acc < 0 ? 1 : -1);
      acc = 0;
    };
    el?.addEventListener('wheel', wheel, { passive: false });
    return () => el?.removeEventListener('wheel', wheel);
  }, []);

  const twoFingers = () => {
    const [a, b] = [...touches.current.values()];
    return { mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] as [number, number], dist: Math.hypot(a[0] - b[0], a[1] - b[1]) };
  };
  const touchMove = (e: PointerEvent<HTMLDivElement>) => {
    touches.current.set(e.pointerId, [e.clientX, e.clientY]);
    const p = pinch.current;
    if (!p || touches.current.size < 2) return;
    const now = twoFingers();
    e.currentTarget.scrollBy(p.mid[0] - now.mid[0], p.mid[1] - now.mid[1]);
    p.mid = now.mid;
    if (now.dist > p.dist * 1.35 || now.dist < p.dist / 1.35) {
      stepRef.current(now.dist > p.dist ? 1 : -1);
      p.dist = now.dist;
    }
  };
  const touchEnd = (e: PointerEvent<HTMLDivElement>) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size < 2) pinch.current = null;
  };

  const handlers = {
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') {
        touches.current.set(e.pointerId, [e.clientX, e.clientY]);
        if (touches.current.size === 2) pinch.current = twoFingers();
        return;
      }
      if (e.button !== 2 && e.button !== 1) return;
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, y: e.clientY, left: e.currentTarget.scrollLeft, top: e.currentTarget.scrollTop };
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (e.pointerType === 'touch') return touchMove(e);
      const d = drag.current;
      if (d) e.currentTarget.scrollTo(d.left - (e.clientX - d.x), d.top - (e.clientY - d.y));
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      drag.current = null;
      touchEnd(e);
    },
    onPointerCancel: touchEnd,
  };
  /** Dedos en la pizarra antes de este toque: si ya había uno, el segundo empieza a navegar. */
  return { zoom, step, box, handlers, fingers: () => touches.current.size, panning: () => drag.current !== null || pinch.current !== null };
}

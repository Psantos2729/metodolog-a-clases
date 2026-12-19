import { W } from '@/features/board/draw';
import type { Scene } from '@/features/board/scene';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** La pizarra como SVG (mismo fondo verde), para verla dentro de Obsidian. */
export function sceneToSvg(scene: Scene): string {
  const body = scene.shapes.map((s) => {
    const stroke = `stroke="${s.c}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
    if (s.t === 'pen') return `<polyline ${stroke} stroke-width="${s.w}" points="${s.pts.join(' ')}"/>`;
    if (s.t === 'line') return `<line ${stroke} stroke-width="${s.w}" x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.b[0]}" y2="${s.b[1]}"/>`;
    if (s.t === 'circle') return `<circle ${stroke} stroke-width="${s.w}" cx="${s.a[0]}" cy="${s.a[1]}" r="${Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1])}"/>`;
    if (s.t === 'point') return `<circle fill="${s.c}" cx="${s.p[0]}" cy="${s.p[1]}" r="7"/><text fill="${s.c}" font-style="italic" font-size="34" x="${s.p[0] + 10}" y="${s.p[1] - 6}">${esc(s.name)}</text>`;
    return s.s.split('\n').map((line, i) => `<text fill="${s.c}" font-size="34" dominant-baseline="middle" x="${s.p[0]}" y="${s.p[1] + i * 40}">${esc(line)}</text>`).join('');
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${scene.h}" font-family="Georgia, serif"><rect width="100%" height="100%" fill="#17342c"/>${body.join('')}</svg>\n`;
}

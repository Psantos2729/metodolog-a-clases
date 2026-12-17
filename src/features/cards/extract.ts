/** Tarjetas escritas dentro de una lección: «frente :: reverso» o huecos {{así}}. */
export interface Extracted {
  key: string; // = frente; identifica la tarjeta para no perder su avance al editar
  front: string;
  back: string;
}

const HOLE = /\{\{(.+?)\}\}/g;

export function extractCards(body: string): Extracted[] {
  const out = new Map<string, Extracted>();
  let inCode = false;
  for (const raw of body.split('\n')) {
    if (raw.trim().startsWith('```')) inCode = !inCode;
    if (inCode) continue;
    const line = raw.replace(/^\s*(?:[-*+]|\d+\.)\s+/, '').trim();
    const sep = line.indexOf('::');
    if (sep > 0) {
      const front = line.slice(0, sep).trim().slice(0, 2000);
      const back = line.slice(sep + 2).trim().slice(0, 4000);
      if (front && back && !out.has(front)) out.set(front, { key: front, front, back });
      continue;
    }
    const holes = [...line.matchAll(HOLE)];
    holes.forEach((hole, k) => {
      let i = 0;
      const front = line.replace(HOLE, (_, text: string) => (i++ === k ? '[…]' : text)).slice(0, 2000);
      if (!out.has(front)) out.set(front, { key: front, front, back: hole[1].trim().slice(0, 4000) });
    });
  }
  return [...out.values()];
}

/** Para leer la lección: los huecos se ven resaltados, sin llaves. */
export const showHoles = (body: string) => body.replace(HOLE, '**$1**');

/** Leer el calendario .ics que exporta Moodle y escribir uno con tus entregas. */
export interface IcsEvent {
  uid: string;
  summary: string;
  description: string;
  start: Date | null;
  category: string; // en Moodle, el código del curso (p. ej. HIST-101)
}

const unescape = (s: string) => s.replace(/\\([\\;,nN])/g, (_, c: string) => (c === 'n' || c === 'N' ? '\n' : c));

function readDate(v: string): Date | null {
  const m = v.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z?))?$/);
  if (!m) return null;
  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];
  if (!m[4]) return new Date(y, mo, d, 23, 59); // día completo: vence al final del día
  const [h, mi, s] = [Number(m[4]), Number(m[5]), Number(m[6])];
  return m[7] ? new Date(Date.UTC(y, mo, d, h, mi, s)) : new Date(y, mo, d, h, mi, s);
}

export function parseIcs(text: string): IcsEvent[] {
  const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/); // desdobla líneas largas
  const out: IcsEvent[] = [];
  let ev: Record<string, string> | null = null;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') ev = {};
    else if (line === 'END:VEVENT' && ev) {
      if (ev.UID) out.push({
        uid: ev.UID,
        summary: unescape(ev.SUMMARY ?? '').trim(),
        description: unescape(ev.DESCRIPTION ?? ''),
        start: readDate(ev.DTSTART ?? ''),
        category: unescape(ev.CATEGORIES ?? '').trim(),
      });
      ev = null;
    } else if (ev) {
      const i = line.indexOf(':');
      if (i > 0) ev[line.slice(0, i).split(';')[0].toUpperCase()] = line.slice(i + 1);
    }
  }
  return out;
}

/** «Entrega: Ensayo Final» → «Ensayo Final»; también quita «is due», «vence», etc. */
export const cleanTitle = (s: string) =>
  s.replace(/^(entrega|apertura|cierre|vence|vencimiento|due|opens|closes)\s*:\s*/i, '')
    .replace(/\s+(is due|vence|se cierra|closes|opens|se abre)$/i, '')
    .trim().slice(0, 200) || 'Sin título';

/** Nombre del curso si Moodle lo puso en la descripción («Curso: Historia Contemporánea»). */
export const courseName = (e: IcsEvent) => e.description.match(/^\s*curso\s*:\s*(.+)$/im)?.[1].trim() ?? '';

const esc = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
// Líneas de máximo 75 caracteres, como pide el formato.
const fold = (l: string) => l.match(/.{1,74}/gu)!.join('\r\n ');

export function buildIcs(events: { uid: string; title: string; due: Date; description?: string }[], now = new Date()): string {
  const body = events.flatMap((e) => [
    'BEGIN:VEVENT',
    `UID:${e.uid}`,
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${stamp(e.due)}`,
    `DTEND:${stamp(e.due)}`,
    `SUMMARY:${esc(e.title)}`,
    ...(e.description ? [`DESCRIPTION:${esc(e.description)}`] : []),
    'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT18H', `DESCRIPTION:${esc(e.title)}`, 'END:VALARM',
    'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Metodologia//ES', ...body, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}

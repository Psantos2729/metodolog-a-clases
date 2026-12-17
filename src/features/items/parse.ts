/** Lee la entrada rápida: «informe física vie 10 pts» → materia, título, fecha y puntos. */
export interface Quick {
  subjectId: string | null;
  kind: 'tarea' | 'examen';
  title: string;
  due: Date | null;
  points: number | null;
}

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const ALIASES: Record<string, string[]> = {
  matematica: ['mate', 'mat', 'matematicas'],
  'matematica aplicada': ['mate aplicada', 'aplicada'],
  fisica: ['fis'],
  biologia: ['bio'],
  computacion: ['comp', 'compu'],
  programacion: ['prog', 'progra'],
  laboratorio: ['lab'],
  seminario: ['sem'],
  estadistica: ['estad', 'esta'],
  literatura: ['lit', 'lite'],
  ingles: ['ing', 'english'],
  quimica: ['quim', 'qui'],
  deporte: ['dep', 'ef'],
};

const DAY = new Map<string, number>();
['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'].forEach((d, i) => {
  DAY.set(d, i);
  DAY.set(d.slice(0, 3), i);
});
const EXAM = /^(examen|parcial|quiz|prueba|test|final)$/;

function dueOn(base: Date, addDays: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + addDays, 23, 59);
}

function readDate(t: string, now: Date): Date | null {
  if (t === 'hoy') return dueOn(now, 0);
  if (t === 'manana') return dueOn(now, 1);
  const day = DAY.get(t);
  if (day !== undefined) return dueOn(now, (day - now.getDay() + 7) % 7);
  const m = t.match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
  if (!m) return null;
  const [d, mo, y] = [Number(m[1]), Number(m[2]) - 1, m[3] ? Number(m[3]) : now.getFullYear()];
  if (mo > 11 || d < 1 || d > 31) return null;
  const date = new Date(y, mo, d, 23, 59);
  // «15/2» en diciembre es del año que viene.
  if (!m[3] && date < dueOn(now, 0)) date.setFullYear(y + 1);
  return date;
}

export function parseQuick(text: string, subjects: { id: string; name: string }[], now = new Date()): Quick {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const keys = words.map(norm);
  const used = new Set<number>();
  const out: Quick = { subjectId: null, kind: 'tarea', title: '', due: null, points: null };

  // Materia: primero frases de dos palabras («mate aplicada»), luego una.
  const lookup = new Map<string, string>();
  for (const s of subjects) {
    const n = norm(s.name);
    lookup.set(n, s.id);
    for (const a of ALIASES[n] ?? []) lookup.set(a, s.id);
  }
  for (const span of [2, 1]) {
    for (let i = 0; i + span <= keys.length && !out.subjectId; i++) {
      out.subjectId = lookup.get(keys.slice(i, i + span).join(' ')) ?? null;
      if (out.subjectId) for (let j = i; j < i + span; j++) used.add(j);
    }
  }

  keys.forEach((k, i) => {
    if (used.has(i)) return;
    const pts = k.match(/^(\d+(?:[.,]\d+)?)(pts?|puntos?)?$/);
    const unit = /^(pts?|puntos?)$/.test(keys[i + 1] ?? '');
    if (pts && out.points === null && (pts[2] || unit)) {
      out.points = Number(pts[1].replace(',', '.'));
      used.add(i);
      if (unit) used.add(i + 1);
      return;
    }
    const due = out.due ? null : readDate(k, now);
    if (due) {
      out.due = due;
      used.add(i);
    } else if (EXAM.test(k)) out.kind = 'examen';
  });

  const title = words.filter((_, i) => !used.has(i)).join(' ');
  out.title = title.charAt(0).toUpperCase() + title.slice(1);
  return out;
}

import { parseQuick } from '@/features/items/parse';
import { cleanTitle, courseName, type IcsEvent } from './ics';

interface SubjectRef { id: string; name: string }
interface Existing { id: string; moodle_uid: string | null; due_at: string | null }

export interface NewItem { subject_id: string; kind: 'tarea' | 'examen'; title: string; due_at: string; moodle_uid: string }
export interface Unmatched { code: string; name: string; count: number }
export interface ImportPlan { insert: NewItem[]; update: { id: string; due_at: string }[]; unmatched: Unmatched[] }

/**
 * Qué hacer con los eventos de Moodle: agregar los nuevos, mover la fecha de los que ya están
 * (sin tocar lo que editaste) y listar los cursos que aún no sabe a qué materia van.
 * El curso se busca por el mapa guardado y si no, por su código o nombre («Física 5to» → Física).
 */
export function planImport(events: IcsEvent[], subjects: SubjectRef[], map: Record<string, string>, existing: Existing[]): ImportPlan {
  const byUid = new Map(existing.filter((e) => e.moodle_uid).map((e) => [e.moodle_uid!, e]));
  const valid = new Set(subjects.map((s) => s.id));
  const plan: ImportPlan = { insert: [], update: [], unmatched: [] };
  const missing = new Map<string, Unmatched>();
  for (const e of events) {
    if (!e.start) continue;
    const due_at = e.start.toISOString();
    const old = byUid.get(e.uid);
    if (old) {
      if (old.due_at === null || new Date(old.due_at).getTime() !== e.start.getTime()) plan.update.push({ id: old.id, due_at });
      continue;
    }
    const code = e.category || courseName(e) || 'Sin curso';
    const mapped = valid.has(map[code]) ? map[code] : null;
    const subject_id = mapped ?? parseQuick(`${e.category} ${courseName(e)}`.replace(/[-_./]+/g, ' '), subjects).subjectId; // «FIS-5» → «FIS 5»
    if (!subject_id) {
      const m = missing.get(code) ?? { code, name: courseName(e), count: 0 };
      m.count++;
      missing.set(code, m);
      continue;
    }
    const title = cleanTitle(e.summary);
    plan.insert.push({ subject_id, kind: parseQuick(title, []).kind, title, due_at, moodle_uid: e.uid });
  }
  plan.unmatched = [...missing.values()];
  return plan;
}

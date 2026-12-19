import type { Scene } from '@/features/board/scene';
import { grade } from '@/features/grades/grade';
import type { Item } from '@/features/items/types';
import { lessonToMd, mdFileName } from '@/features/lessons/exportMd';
import type { QuizItem } from '@/features/lessons/api';
import { COUNT, halves, itemPeriod, periodOf, type Period } from '@/features/periods/periods';
import { sceneToSvg } from './svg';

export const ROOT = 'Colegio';

export interface VaultData {
  subjects: { id: string; name: string; goal: number }[];
  lessons: { id: string; subject_id: string; title: string; body: string; quiz: QuizItem[]; created_at: string }[];
  items: Item[];
  boards: { key: string; scene: Scene }[];
  periods: Period[];
}

const clean = (s: string) => mdFileName(s).slice(0, -3); // sin «.md»
const short = (d: string) => new Date(`${d}T12:00`).toLocaleDateString('es-GT', { day: 'numeric', month: 'short' });
const fmt = (x: number | null) => (x === null ? '—' : x.toFixed(0));
const front = (props: Record<string, string | number>) =>
  `---\n${Object.entries(props).map(([k, v]) => `${k}: ${typeof v === 'string' ? JSON.stringify(v) : v}`).join('\n')}\ntags: [colegio]\n---\n\n`;

/** Nombre de la carpeta de un informe: «Informe 2 (14 sep – 23 oct)». */
export function periodFolder(n: number | null, periods: Period[]): string {
  if (n === null) return 'Sin informe';
  const p = periods[n - 1];
  return p?.start && p.end ? clean(`Informe ${n} (${short(p.start)} – ${short(p.end)})`) : `Informe ${n}`;
}

/** Todos los archivos de la bóveda: ruta → contenido. La página es la fuente; Obsidian recibe la copia. */
export function buildVault(v: VaultData): Map<string, string> {
  const files = new Map<string, string>();
  const put = (path: string, text: string) => {
    let p = path, k = 2;
    while (files.has(p)) p = path.replace(/(\.\w+)$/, ` (${k++})$1`); // títulos repetidos no se pisan
    files.set(p, text);
    return p;
  };
  const board = new Map(v.boards.map((b) => [b.key, b.scene]));
  const home: string[] = [];

  for (const s of v.subjects) {
    const dir = `${ROOT}/${clean(s.name)}`;
    const mine = v.items.filter((i) => i.subject_id === s.id);
    const scores = Array.from({ length: COUNT }, (_, k) => grade(mine.filter((i) => itemPeriod(i, v.periods) === k + 1), s.goal).current);
    const { half, final } = halves(scores);

    for (const l of v.lessons.filter((x) => x.subject_id === s.id)) {
      const n = periodOf(l.created_at, v.periods);
      const base = `${dir}/${periodFolder(n, v.periods)}/${clean(l.title)}`;
      const scene = board.get(`leccion:${l.id}`);
      const svg = scene?.shapes.length ? put(`${base}.svg`, sceneToSvg(scene)) : null;
      const embed = svg ? `\n![[${svg.split('/').pop()}]]\n` : '';
      put(`${base}.md`, front({ materia: s.name, informe: n ?? 'sin informe', fecha: l.created_at.slice(0, 10) }) + lessonToMd(l) + embed);
    }

    for (let n = 1; n <= COUNT; n++) {
      const list = mine.filter((i) => itemPeriod(i, v.periods) === n);
      if (!list.length) continue;
      const rows = list.map((i) => {
        const done = i.status === 'entregada' || i.points_got !== null;
        const due = i.due_at ? ` · vence ${short(i.due_at.slice(0, 10))}` : '';
        const pts = i.points_got !== null ? `${i.points_got}/${i.points_max}` : `vale ${i.points_max}`;
        return `- [${done ? 'x' : ' '}] ${i.title} · ${i.kind === 'examen' ? 'examen' : i.teacher ? 'del profesor' : 'tarea'}${due} · ${pts}`;
      });
      put(`${dir}/${periodFolder(n, v.periods)}/Tareas y exámenes.md`, front({ materia: s.name, informe: n }) + `# Tareas y exámenes · Informe ${n}\n\nNota: ${fmt(scores[n - 1])}\n\n${rows.join('\n')}\n`);
    }

    const sb = board.get(`materia:${s.id}`);
    const sbFile = sb?.shapes.length ? put(`${dir}/Pizarra de ${clean(s.name)}.svg`, sceneToSvg(sb)) : null;
    const table = scores.map((x, k) => `| Informe ${k + 1} | ${fmt(x)} |`).join('\n');
    put(`${dir}/${clean(s.name)}.md`, front({ materia: s.name, meta: s.goal }) +
      `# ${s.name}\n\nMeta: ${s.goal}\n\n| Informe | Nota |\n| --- | --- |\n${table}\n\nMitad 1: ${fmt(half[0])} · Mitad 2: ${fmt(half[1])} · **Final: ${fmt(final)}**\n` +
      (sbFile ? `\n![[${sbFile.split('/').pop()}]]\n` : ''));
    home.push(`- [[${clean(s.name)}]] · final ${fmt(final)} (meta ${s.goal})`);
  }

  const free = board.get('libre');
  if (free?.shapes.length) put(`${ROOT}/Pizarra libre.svg`, sceneToSvg(free));
  put(`${ROOT}/Inicio.md`, `# Colegio\n\nCopia de la página Metodología: lo que edites aquí se reemplaza al sincronizar. Tus notas propias en otros archivos no se tocan.\n\n${home.join('\n')}\n`);
  return files;
}

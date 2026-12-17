import type { Lesson } from './api';

/** La lección como .md para Obsidian: título, apuntes y el autoexamen al final. */
export function lessonToMd(l: Pick<Lesson, 'title' | 'body' | 'quiz'>): string {
  const quiz = l.quiz.filter((x) => x.q.trim());
  const tail = quiz.length ? `\n\n## Autoexamen\n\n${quiz.map((x) => `- ${x.q.trim()}\n  - ${x.a.trim().replace(/\n/g, '\n    ')}`).join('\n')}` : '';
  return `# ${l.title}\n\n${l.body.trim()}${tail}\n`;
}

/** Nombre de archivo sin caracteres que Windows o Obsidian no aceptan. */
export const mdFileName = (title: string) => `${title.replace(/[\\/:*?"<>|#^[\]]/g, '').trim() || 'leccion'}.md`;

export function downloadMd(l: Pick<Lesson, 'title' | 'body' | 'quiz'>) {
  const url = URL.createObjectURL(new Blob([lessonToMd(l)], { type: 'text/markdown' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: mdFileName(l.title) });
  a.click();
  URL.revokeObjectURL(url);
}

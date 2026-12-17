import katex from 'katex';
import { marked } from 'marked';

/**
 * Markdown con fórmulas ($...$ en línea, $$...$$ en bloque), de prep-olimpiadas.
 * Las fórmulas se sacan antes de marked (que rompería los _ y *) y se devuelven ya dibujadas.
 * Se escapa el HTML escrito a mano y solo quedan enlaces https, obsidian y mailto.
 */
export function renderMarkdown(text: string): string {
  const math: string[] = [];
  const keep = (tex: string, displayMode: boolean) => {
    math.push(katex.renderToString(tex, { displayMode, throwOnError: false }));
    return `@@MATH${math.length - 1}@@`;
  };
  const stashed = text
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex: string) => keep(tex.trim(), true))
    .replace(/(^|[^\\])\$([^$\n]+?)\$/g, (_, pre: string, tex: string) => pre + keep(tex, false))
    .replace(/\\\$/g, '$');
  const safe = stashed.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = marked
    .parse(safe, { async: false })
    .replace(/(href|src)="(?!https:\/\/|obsidian:\/\/|mailto:|#)[^"]*"/gi, '$1="#"');
  return html.replace(/@@MATH(\d+)@@/g, (_, k: string) => math[Number(k)]);
}

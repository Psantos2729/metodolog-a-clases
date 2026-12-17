import { describe, expect, it } from 'vitest';
import { lessonToMd, mdFileName } from './exportMd';

describe('lessonToMd', () => {
  it('pone título, apuntes y autoexamen, sin preguntas vacías', () => {
    const md = lessonToMd({ title: 'Ley de Ohm', body: '$V = IR$\n', quiz: [{ q: '¿Qué es R?', a: 'Resistencia' }, { q: ' ', a: '' }] });
    expect(md).toBe('# Ley de Ohm\n\n$V = IR$\n\n## Autoexamen\n\n- ¿Qué es R?\n  - Resistencia\n');
  });

  it('sin autoexamen no agrega la sección', () => {
    expect(lessonToMd({ title: 'A', body: 'b', quiz: [] })).toBe('# A\n\nb\n');
  });

  it('limpia el nombre de archivo', () => {
    expect(mdFileName('Ondas: parte 1/2?')).toBe('Ondas parte 12.md');
    expect(mdFileName('???')).toBe('leccion.md');
  });
});

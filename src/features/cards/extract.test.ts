import { describe, expect, it } from 'vitest';
import { extractCards, showHoles } from './extract';

describe('extractCards', () => {
  it('lee «frente :: reverso» en listas y sin repetir', () => {
    const cards = extractCards('- ¿Unidad de fuerza? :: Newton\n1. ¿Unidad de fuerza? :: otra\nTexto normal\n:: sin frente');
    expect(cards).toEqual([{ key: '¿Unidad de fuerza?', front: '¿Unidad de fuerza?', back: 'Newton' }]);
  });

  it('cada hueco es una tarjeta y los otros huecos se muestran', () => {
    const cards = extractCards('La {{mitocondria}} produce {{ATP}}.');
    expect(cards.map((c) => [c.front, c.back])).toEqual([
      ['La […] produce ATP.', 'mitocondria'],
      ['La mitocondria produce […].', 'ATP'],
    ]);
  });

  it('ignora bloques de código', () => {
    expect(extractCards('```\na :: b\n```\nc :: d')).toHaveLength(1);
  });

  it('showHoles quita las llaves', () => {
    expect(showHoles('La {{célula}}')).toBe('La **célula**');
  });
});

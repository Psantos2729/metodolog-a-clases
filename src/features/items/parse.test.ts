import { describe, expect, it } from 'vitest';
import { parseQuick } from './parse';

const subjects = [
  { id: 'mat', name: 'Matemática' },
  { id: 'map', name: 'Matemática aplicada' },
  { id: 'fis', name: 'Física' },
  { id: 'lit', name: 'Literatura' },
];
const lunes = new Date(2027, 1, 8, 10, 0); // lunes 8 de febrero de 2027

describe('parseQuick', () => {
  it('materia, día de la semana y puntos', () => {
    const q = parseQuick('informe física vie 10 pts', subjects, lunes);
    expect(q).toMatchObject({ subjectId: 'fis', kind: 'tarea', title: 'Informe', points: 10 });
    expect(q.due).toEqual(new Date(2027, 1, 12, 23, 59));
  });

  it('frase de dos palabras gana a una y reconoce exámenes', () => {
    const q = parseQuick('parcial mate aplicada 15/2 20pts', subjects, lunes);
    expect(q).toMatchObject({ subjectId: 'map', kind: 'examen', title: 'Parcial', points: 20 });
    expect(q.due).toEqual(new Date(2027, 1, 15, 23, 59));
  });

  it('hoy, mañana y sin materia', () => {
    expect(parseQuick('leer cap 3 hoy', subjects, lunes).due).toEqual(new Date(2027, 1, 8, 23, 59));
    const q = parseQuick('Ensayo argumentativo mañana', subjects, lunes);
    expect(q).toMatchObject({ subjectId: null, title: 'Ensayo argumentativo' });
    expect(q.due?.getDate()).toBe(9);
  });

  it('el mismo día de la semana es hoy y una fecha pasada es del año siguiente', () => {
    expect(parseQuick('guía lunes', subjects, lunes).due?.getDate()).toBe(8);
    expect(parseQuick('guía 3/1', subjects, lunes).due).toEqual(new Date(2028, 0, 3, 23, 59));
  });

  it('un número suelto se queda en el título', () => {
    expect(parseQuick('leer capítulo 3 lit', subjects, lunes)).toMatchObject({ title: 'Leer capítulo 3', points: null, subjectId: 'lit' });
  });
});

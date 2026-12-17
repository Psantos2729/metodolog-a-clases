import { describe, expect, it } from 'vitest';
import { letter, snapTo } from './draw';
import { boardForPath, parseKey } from './target';

describe('puntos de la pizarra', () => {
  it('se pegan a la cuadrícula solo si está puesta', () => {
    expect(snapTo([74, 126], true)).toEqual([50, 150]);
    expect(snapTo([74, 126], false)).toEqual([74, 126]);
  });
  it('nombra A…Z y luego con prima', () => {
    expect([letter(0), letter(25), letter(26), letter(53)]).toEqual(['A', 'Z', 'A′', 'B′′']);
  });
});
describe('pizarra de cada página', () => {
  it('liga la pizarra a lo que estás viendo', () => {
    expect(boardForPath('/lecciones/abc')).toBe('leccion:abc');
    expect(boardForPath('/materias/xyz')).toBe('materia:xyz');
    expect(boardForPath('/')).toBe('libre');
    expect(boardForPath('/tareas/123')).toBe('libre');
  });
});
describe('clave de la pizarra', () => {
  it('dice a qué lección o materia pertenece', () => {
    expect(parseKey('leccion:abc')).toEqual({ lesson_id: 'abc', path: '/lecciones/abc', kind: 'Lección' });
    expect(parseKey('materia:xyz')).toEqual({ subject_id: 'xyz', path: '/materias/xyz', kind: 'Materia' });
    expect(parseKey('libre')).toEqual({ path: '/', kind: 'Pizarra libre' });
  });
});

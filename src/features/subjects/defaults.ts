export type SubjectKind = 'normal' | 'especial' | 'registro';

export interface Subject {
  id: string;
  name: string;
  kind: SubjectKind;
  color: string;
  goal: number;
  position: number;
}

/** Las 13 materias con las que empieza cada cuenta (colores de la maqueta). */
export const DEFAULT_SUBJECTS: Omit<Subject, 'id'>[] = (
  [
    ['Matemática', 'normal', '#3B6FE0'],
    ['Física', 'normal', '#E07A2E'],
    ['Biología', 'normal', '#3E9B5B'],
    ['Computación', 'normal', '#7A5AD6'],
    ['Programación', 'normal', '#1E9AA8'],
    ['Laboratorio', 'especial', '#8C6D4F'],
    ['Seminario', 'especial', '#B0478A'],
    ['Estadística', 'normal', '#D4A21F'],
    ['Matemática aplicada', 'normal', '#4F5FB0'],
    ['Literatura', 'normal', '#C2453D'],
    ['Inglés', 'normal', '#2F8FD6'],
    ['Química', 'normal', '#9C4FB8'],
    ['Deporte', 'registro', '#6B7A86'],
  ] as const
).map(([name, kind, color], position) => ({ name, kind, color, goal: 85, position }));

export const KIND_LABEL: Record<SubjectKind, string> = {
  normal: '',
  especial: 'Clase especial',
  registro: 'Solo registro',
};

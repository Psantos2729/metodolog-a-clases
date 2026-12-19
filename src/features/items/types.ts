export type ItemKind = 'tarea' | 'examen';
export type ItemStatus = 'pendiente' | 'en_progreso' | 'entregada';

export interface Item {
  id: string;
  subject_id: string;
  kind: ItemKind;
  title: string;
  due_at: string | null;
  plan_at: string | null;
  points_max: number;
  points_got: number | null;
  status: ItemStatus;
  doc_url: string | null;
  notes: string;
  teacher: boolean;
  period: number | null; // informe fijado a mano; si no, sale de due_at // rubro que pone el profesor: sin fecha ni entrega
}

/** Lo que aún hay que hacer: ni entregado, ni calificado, ni rubro del profesor. */
export const isOpen = (i: Item) => !i.teacher && i.status !== 'entregada' && i.points_got === null;

export const STATUS_LABEL: Record<ItemStatus, string> = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  entregada: 'Entregada',
};

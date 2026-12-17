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
}

export const STATUS_LABEL: Record<ItemStatus, string> = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  entregada: 'Entregada',
};

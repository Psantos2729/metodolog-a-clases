/** «vie 19 dic» o «vie 19 dic, 15:00» si no es la hora por defecto (23:59). */
export function fmtDate(iso: string | null): string {
  if (!iso) return 'Sin fecha';
  const d = new Date(iso);
  const day = d.toLocaleDateString('es-GT', { weekday: 'short', day: 'numeric', month: 'short' });
  const late = d.getHours() === 23 && d.getMinutes() === 59;
  return late ? day : `${day}, ${d.toLocaleTimeString('es-GT', { hour: '2-digit', minute: '2-digit' })}`;
}

/** Días enteros desde hoy hasta la fecha (0 = hoy, negativo = vencida). */
export function daysUntil(iso: string, now = new Date()): number {
  const d = new Date(iso);
  const a = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}

/** ISO ↔ valor de <input type="datetime-local"> en hora local. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const fromLocalInput = (v: string): string | null => (v ? new Date(v).toISOString() : null);

/**
 * Plan de repaso antes de un examen: reparte los temas en los días que quedan y deja el
 * último día para un repaso general (autoexamen de todo + tarjetas). Con un solo día, todo junto.
 */
export interface StudyDay<T> { offset: number; topics: T[]; general: boolean } // offset 0 = hoy

export function studyPlan<T>(topics: T[], daysLeft: number): StudyDay<T>[] {
  if (daysLeft <= 0) return [];
  if (daysLeft === 1 || topics.length === 0) return [{ offset: daysLeft - 1, topics, general: true }];
  const spread = Math.min(daysLeft - 1, 7, topics.length); // como mucho una semana de anticipación
  const start = daysLeft - 1 - spread;
  const days: StudyDay<T>[] = Array.from({ length: spread }, (_, i) => ({ offset: start + i, topics: [], general: false }));
  topics.forEach((t, i) => days[Math.floor((i * spread) / topics.length)].topics.push(t));
  return [...days, { offset: daysLeft - 1, topics, general: true }];
}

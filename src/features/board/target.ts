// A qué pertenece cada pizarra: «leccion:<id>», «materia:<id>» o la libre.

export interface BoardKey { lesson_id?: string; subject_id?: string; path: string; kind: string }

export function parseKey(key: string): BoardKey {
  const [scope, id] = key.split(':');
  if (scope === 'leccion' && id) return { lesson_id: id, path: `/lecciones/${id}`, kind: 'Lección' };
  if (scope === 'materia' && id) return { subject_id: id, path: `/materias/${id}`, kind: 'Materia' };
  return { path: '/', kind: 'Pizarra libre' };
}

/** La pizarra de la página que estás viendo: la de esa lección o materia, o la libre. */
export function boardForPath(path: string): string {
  const [, page, id] = path.split('/');
  if (page === 'lecciones' && id) return `leccion:${id}`;
  if (page === 'materias' && id) return `materia:${id}`;
  return 'libre';
}

/** Abre la pizarra en su propia ventana; si ya estaba abierta, la trae al frente. */
export const openBoardWindow = (id: string) => {
  const w = Math.round(screen.availWidth * 0.96), h = Math.round(screen.availHeight * 0.94); // casi toda la pantalla
  window.open(`${import.meta.env.BASE_URL}pizarra/${encodeURIComponent(id)}`, `pizarra-${id}`, `popup,width=${w},height=${h},left=0,top=0`)?.focus();
};

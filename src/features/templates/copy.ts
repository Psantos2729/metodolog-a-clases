/** Enlace que crea una copia del documento de Google: …/document/d/<id>/copy. */
export function copyUrl(url: string): string | null {
  const id = url.match(/^https:\/\/docs\.google\.com\/document\/d\/([A-Za-z0-9_-]+)/)?.[1];
  return id ? `https://docs.google.com/document/d/${id}/copy` : null;
}

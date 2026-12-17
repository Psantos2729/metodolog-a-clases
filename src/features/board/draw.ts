// Medidas, nombres de puntos y guardado de la pizarra, sin React.
import { boardChannel, boardStore } from './store';
import type { Scene } from './scene';

export const W = 1200, SHEET = 720, MAX_SHEETS = 20, CELL = 50; // coordenadas fijas: se escala con CSS sin deformar
export type Pt = [number, number];


/** Guarda la escena y avisa a las otras ventanas; false si no se pudo (sin conexión). */
export async function persist(id: string, scene: Scene): Promise<boolean> {
  try {
    await boardStore().set(id, scene);
    boardChannel().postMessage(id);
    return true;
  } catch {
    return false;
  }
}

/** Con cuadrícula, los puntos caen en la intersección más cercana. */
export const snapTo = (p: Pt, on: boolean): Pt => (on ? [Math.round(p[0] / CELL) * CELL, Math.round(p[1] / CELL) * CELL] : p);

/** Letra n-ésima: A…Z, luego A′…Z′. */
export const letter = (n: number) => String.fromCharCode(65 + (n % 26)) + '′'.repeat(Math.floor(n / 26));

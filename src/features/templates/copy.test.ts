import { expect, it } from 'vitest';
import { copyUrl } from './copy';

it('convierte un enlace de Google Docs en uno que hace copia', () => {
  expect(copyUrl('https://docs.google.com/document/d/1AbC_d-9/edit?usp=sharing')).toBe('https://docs.google.com/document/d/1AbC_d-9/copy');
  expect(copyUrl('https://drive.google.com/file/d/1AbC/view')).toBeNull();
  expect(copyUrl('javascript:alert(1)')).toBeNull();
});

import { describe, expect, it } from 'vitest';
import { renderMarkdown } from './markdown';

describe('renderMarkdown', () => {
  it('dibuja fórmulas sin que marked toque los _', () => {
    const html = renderMarkdown('Sea $a_1 + a_2$ y **listo**\n\n$$\\sum_{i=1}^n i$$');
    expect(html).toContain('class="katex"');
    expect(html).toContain('katex-display');
    expect(html).toContain('<strong>listo</strong>');
    expect(html).not.toContain('<em>');
  });

  it('escapa HTML y quita enlaces peligrosos', () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)> [a](javascript:alert(1)) [b](https://x.org) $x<y$');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('href="https://x.org"');
    expect(html).not.toContain('&amp;lt;');
  });
});

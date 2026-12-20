import { describe, it, expect } from 'vitest';
import { bucketsOf, paletteFrom, hslHex, rgbHsl } from '../palette.js';
import { sectionBlocks, templateBlocks, setTextSize, normalize, siteBody, SECTIONS, TEMPLATES } from '../site.js';

const px = (list) => new Uint8ClampedArray(list.flatMap(([r, g, b, n]) => Array.from({ length: n }, () => [r, g, b, 255]).flat()));

describe('palette from pictures', () => {
  it('round-trips colours through HSL', () => {
    const { h, s, l } = rgbHsl(255, 0, 0);
    expect(hslHex(h, s, l)).toBe('#ff0000');
  });
  it('takes the page hue from the most common colour and the accent from a colourful one', () => {
    const b = bucketsOf(px([[20, 30, 60, 80], [240, 150, 20, 20]]), 1);
    const p = paletteFrom(b, true);
    expect(Object.keys(p).sort()).toEqual(['accent', 'bg', 'card', 'muted', 'text']);
    const bg = rgbHsl(...p.bg.slice(1).match(/../g).map((x) => parseInt(x, 16)));
    expect(bg.l).toBeLessThan(0.1);
    const ac = rgbHsl(...p.accent.slice(1).match(/../g).map((x) => parseInt(x, 16)));
    expect(ac.h).toBeGreaterThan(25); expect(ac.h).toBeLessThan(45);
  });
  it('keeps a light page light', () => {
    const p = paletteFrom(bucketsOf(px([[200, 200, 210, 10]]), 1), false);
    expect(rgbHsl(...p.bg.slice(1).match(/../g).map((x) => parseInt(x, 16))).l).toBeGreaterThan(0.9);
  });
  it('returns null with no pixels', () => { expect(paletteFrom([])).toBe(null); });
});

describe('sections and templates', () => {
  it('turns every section kind into blocks', () => {
    for (const k of SECTIONS) expect(sectionBlocks(k, ['a']).length).toBeGreaterThan(0);
  });
  it('builds every template from real block types and renders it', () => {
    for (const id of TEMPLATES) {
      const c = normalize({ pages: [{ id: 'p', name: 'Home', blocks: templateBlocks(id, ['a', 'b']) }] });
      expect(c.pages[0].blocks.length).toBe(templateBlocks(id, ['a', 'b']).length);
      expect(siteBody(c, [])).toContain('data-p="p"');
    }
  });
  it('scales text sizes and back', () => {
    const c = normalize({});
    const big = { ...c, ...setTextSize(c, 'XL') };
    expect(big.type.title.size).toBe(Math.round(c.type.title.size * 1.4));
    expect({ ...big, ...setTextSize(big, 'M') }.type.body.size).toBe(c.type.body.size);
  });
  it('writes focus point, zoom and fit on a card', () => {
    const c = normalize({ cards: { a: { fx: 20, fy: 80, zoom: 1.5, fit: 'contain' } }, pages: [{ id: 'p', name: 'H', blocks: [{ id: 'g', t: 'gallery', files: null }] }] });
    const html = siteBody(c, [{ id: 'a', kind: 'image', name: 'A', src: 'a.jpg' }]);
    expect(html).toContain('--fx:20%'); expect(html).toContain('--fy:80%'); expect(html).toContain('--zm:1.5'); expect(html).toContain('ofc');
  });
});

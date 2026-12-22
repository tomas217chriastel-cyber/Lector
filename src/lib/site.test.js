import { describe, it, expect } from 'vitest';
import { normalize, newPage, newItem, toFreePage, isFreePage, siteBody, siteCss, siteHtml, usedIds, pageLabel, targetsOf, baseSize, phoneSize, DW } from './site.js';

const items = [
  { id: 'a', kind: 'image', name: 'Night drive', src: 'a.jpg' },
  { id: 'b', kind: 'image', name: 'Poster', src: 'b.jpg' },
  { id: 'c', kind: 'image', name: 'Cover', src: 'c.jpg' }
];
const cfg = (blocks, more = {}) => normalize({ pages: [{ id: 'home', name: 'Home', blocks }], ...more });
const free = (its, more = {}) => ({ id: 'f', t: 'free', full: true, items: its, ...more });

describe('free pages', () => {
  it('a new page is one free canvas named after the page', () => {
    const p = newPage('Work');
    expect(isFreePage(p)).toBe(true);
    expect(p.blocks[0].items.map((x) => x.role)).toEqual(['h1', 'lead']);
    expect(pageLabel({ ...p, name: '' })).toBe('Work');
  });

  it('turns an old page into a free canvas in the same order, nothing overlapping', () => {
    const old = { id: 'p', name: 'Home', blocks: [
      { id: 'h', t: 'heading', text: 'Hi, I am Tom', level: 1, anchor: 'top' },
      { id: 't', t: 'text', text: 'Motion and sound.', style: 'lead' },
      { id: 'l', t: 'links', items: [{ label: 'Work', page: 'p2' }, { label: 'Mail', url: 'mailto:x@y.z' }] },
      { id: 'g', t: 'gallery', files: ['a', 'b', 'c', 'a'] },
      { id: 'd', t: 'divider' },
      { id: 'x', t: 'text', text: 'hidden', hide: true }
    ] };
    const p = toFreePage(old, ['a', 'b', 'c']);
    expect(isFreePage(p)).toBe(true);
    const its = p.blocks[0].items;
    expect(its.map((x) => x.k)).toEqual(['text', 'text', 'btn', 'btn', 'file', 'file', 'file', 'file', 'shape']);
    expect(its[0]).toMatchObject({ role: 'h1', anchor: 'top' });
    expect(its[2].link).toEqual({ page: 'p2', to: '' });
    expect(its[3].link).toEqual({ url: 'mailto:x@y.z' });
    // each row starts below the one before
    expect(its[1].y).toBeGreaterThan(its[0].y);
    expect(its[2].y).toBeGreaterThan(its[1].y);
    expect(its[4].y).toBeGreaterThan(its[2].y);
    expect(its[7].y).toBeGreaterThan(its[4].y);
    expect(its[8].y).toBeGreaterThan(its[7].y);
    expect(its.some((x) => x.text === 'hidden')).toBe(false);
    expect(toFreePage(p)).toBe(p);
  });

  it('renders a free page as one scalable canvas with font sizes in canvas widths', () => {
    const c = cfg([free([{ id: 't1', k: 'text', role: 'h1', text: 'Hello', x: 0.1, y: 0.05, w: 0.5, s: { size: 117 } }])]);
    const html = siteBody(c, items);
    expect(html).toContain('class="b fs full"');
    expect(html).toContain('--fz:10'); // 117px on a 1170px canvas = 10% of its width
    expect(html).toContain('--pf:' + phoneSize(117) + 'px');
    const css = siteCss(c);
    expect(css).toContain('.fs.full .ft>div,.fs.full .fb a{font-size:calc(var(--fz)*1cqw)}');
    // the own size is not written twice: only through --fz
    expect(css).not.toMatch(/\.ft\[data-id="t1"\]>div\{[^}]*font-size/);
  });

  it('a button links to a page, to an element on it, or to a web address', () => {
    const c = normalize({ pages: [
      { id: 'home', name: 'Home', blocks: [free([
        newItem('btn', { id: 'b1', text: 'See work', link: { page: 'p2', to: 'reel' } }),
        newItem('btn', { id: 'b2', text: 'Instagram', link: { url: 'https://instagram.com/x' }, look: 'outline' })
      ])] },
      { id: 'p2', name: 'Work', blocks: [] }
    ] });
    const html = siteBody(c, items);
    expect(html).toContain('href="#/work/reel"');
    expect(html).toMatch(/href="https:\/\/instagram\.com\/x" target="_blank" rel="noopener"/);
    expect(html).toContain('class="fb bl-fill"');
    expect(html).toContain('class="fb"');
    expect(targetsOf(c.pages[0]).filter((x) => x.iid).map((x) => x.label)).toEqual(['See work', 'Instagram']);
  });

  it('phones stack in reading order until the phone layout is changed', () => {
    const its = [newItem('text', { id: 'low', y: 0.5 }), newItem('text', { id: 'top', y: 0.1 })];
    let html = siteBody(cfg([free(its)]), items);
    expect(html).toMatch(/data-id="low"[^>]*--o:1/);
    expect(html).toMatch(/data-id="top"[^>]*--o:0/);
    expect(html).not.toContain(' php');
    its[0].ph = { x: 0, y: 0.3, w: 1, size: 30 };
    its[1].ph = { x: 0, y: 0.05, w: 1 };
    html = siteBody(cfg([free(its, { php: true })]), items);
    expect(html).toContain('class="b fs full php"');
    expect(html).toMatch(/data-id="low"[^>]*--pf:30px;--qx:0;--qy:0.3;--qw:1/);
  });

  it('renders the carousel, the gallery with a lightbox, before/after and tabs', () => {
    const c = cfg([free([
      newItem('carousel', { id: 'k1', auto: true }, ['a', 'b', 'c']),
      newItem('hero', { id: 'k2' }, ['a', 'b']),
      newItem('ba', { id: 'k3' }, ['a', 'b']),
      newItem('tabs', { id: 'k4' })
    ])]);
    const html = siteBody(c, items);
    expect(html).toContain('aria-roledescription="carousel"');
    expect((html.match(/class="sl/g) || []).length).toBe(3);
    expect(html).toContain('data-auto="1"');
    expect(html).toContain('aria-label="Next picture"');
    expect(html).toContain('class="gi" data-i="1"');
    expect(html).toMatch(/class="fx fba"[\s\S]*type="range"/);
    expect((html.match(/role="tab"/g) || []).length).toBe(3);
    expect(html).toMatch(/role="tabpanel" id="tp-k4-1" aria-labelledby="tb-k4-1" hidden/);
    expect(usedIds(c, [])).toEqual(['a', 'b', 'c']);
  });

  it('an empty carousel asks for pictures only inside the editor', () => {
    const html = siteBody(cfg([free([newItem('carousel', { id: 'e' })])]), items);
    expect(html).toContain('<span class="p0 ed-only">');
  });

  it('a whole exported page still builds and keeps the runtime', () => {
    const html = siteHtml(cfg([free([newItem('tabs')])]), items);
    expect(html.startsWith('<!DOCTYPE html>')).toBe(true);
    expect(html).toContain('function carousel(f)');
    expect(html).toContain('function draw(e)');
  });

  it('default sizes follow the site type settings', () => {
    const c = normalize({});
    expect(baseSize(c, { k: 'text', role: 'h1' })).toBe(Math.round(c.type.title.size * 0.75));
    expect(baseSize(c, { k: 'btn' })).toBe(c.type.button.size);
    expect(phoneSize(10)).toBe(14);
    expect(DW).toBe(1170);
  });
});

import { describe, it, expect } from 'vitest';
import { normalize, pageSlugs, siteBody, siteCss, usedIds, newPage, folderFiles, ownCss, fontsHrefs } from '../site.js';
import { makeZip, crc32 } from '../zip.js';

const items = [
  { id: 'a', kind: 'image', name: 'one.png', src: 'a.png', poster: '', meta: '' },
  { id: 'b', kind: 'audio', name: 'beat.wav', src: 'b.wav', poster: '', meta: '140 BPM' }
];

describe('portfolio site', () => {
  it('turns a design saved before pages existed into one page', () => {
    const c = normalize({ title: 'Tomas', tagline: 'Motion', bio: 'Hi', links: [{ label: 'IG', url: 'https://instagram.com/x' }], files: ['b'], layout: 'grid' });
    expect(c.pages).toHaveLength(1);
    const ts = c.pages[0].blocks.map((b) => b.t);
    expect(ts).toEqual(['heading', 'text', 'text', 'links', 'gallery']);
    expect(c.pages[0].blocks[0].text).toBe('Tomas');
    expect(c.pages[0].blocks[4].files).toEqual(['b']);
    expect(c.bio).toBeUndefined();
    expect(c.files).toBeUndefined();
  });

  it('keeps "all pieces" for old designs that never picked any', () => {
    const c = normalize({});
    const g = c.pages[0].blocks.find((b) => b.t === 'gallery');
    expect(g.files).toBeNull();
    expect(usedIds(c, ['a', 'b'])).toEqual(['a', 'b']);
  });

  it('gives pages unique link names', () => {
    expect(pageSlugs([{ name: 'Home' }, { name: 'Práca' }, { name: 'Práca' }, { name: '' }])).toEqual(['', 'praca', 'praca-2', 'page']);
  });

  it('renders pages, navigation and per-gallery layouts', () => {
    const c = normalize({});
    c.pages.push({ ...newPage('About'), id: 'p2' });
    c.pages[1].blocks.push({ id: 'g2', t: 'gallery', files: ['a'], layout: 'bento' });
    const html = siteBody(c, items);
    expect(html).toContain('href="#/about"');
    expect(html).toContain('data-p="p2" data-s="about" hidden');
    expect(html).toContain('L-bento');
    expect(html).toContain('L-masonry');
    const css = siteCss(c);
    expect(css).toContain('.L-bento{');
    expect(css).toContain('.L-masonry{');
    expect(css).not.toContain('.L-editorial{');
  });

  it('escapes text and keeps **bold** formatting', () => {
    const c = normalize({});
    c.pages[0].blocks[0].text = '<b>x</b> **big**';
    const html = siteBody(c, items);
    expect(html).toContain('&lt;b&gt;x&lt;/b&gt; <strong>big</strong>');
  });

  it('lists media and fonts for the folder export with clean names', () => {
    const blob = (type) => ({ type, size: 3 });
    const out = folderFiles([{ id: 'a', kind: 'image', name: 'My Shot.PNG', blob: blob('image/png') }, { id: 'b', kind: 'video', name: 'clip.mp4', blob: blob('video/mp4'), thumb: blob('image/jpeg') }], null, []);
    expect(out.items[0].src).toBe('media/my-shot.png');
    expect(out.items[1].poster).toBe('media/clip-cover.jpg');
    expect(out.files.map((f) => f.name)).toEqual(['media/my-shot.png', 'media/clip.mp4', 'media/clip-cover.jpg']);
  });
});

describe('zip writer', () => {
  it('computes the standard CRC-32', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });

  it('writes a readable archive', async () => {
    const z = await makeZip([{ name: 'index.html', data: '<h1>Hi</h1>' }, { name: 'media/a.bin', data: new Uint8Array([1, 2, 3]) }]);
    const u = new Uint8Array(await z.arrayBuffer());
    const dv = new DataView(u.buffer);
    expect(dv.getUint32(0, true)).toBe(0x04034b50);
    const end = u.length - 22;
    expect(dv.getUint32(end, true)).toBe(0x06054b50);
    expect(dv.getUint16(end + 10, true)).toBe(2);
    const cd = dv.getUint32(end + 16, true);
    expect(dv.getUint32(cd, true)).toBe(0x02014b50);
  });
});

describe('albums and audio', () => {
  it('turns music links into embeddable players', async () => {
    const { embedUrl } = await import('../site.js');
    expect(embedUrl('https://open.spotify.com/intl-de/album/4aawyAB9vmqN3uQ7FjRGTy?si=x')).toBe('https://open.spotify.com/embed/album/4aawyAB9vmqN3uQ7FjRGTy');
    expect(embedUrl('https://soundcloud.com/artist/sets/my-ep?si=1')).toBe('https://w.soundcloud.com/player/?url=https%3A%2F%2Fsoundcloud.com%2Fartist%2Fsets%2Fmy-ep&visual=true&show_comments=false&hide_related=true');
    expect(embedUrl('https://example.com/x')).toBe('');
  });

  it('renders an album card with hidden tracks and exports its files', () => {
    const c = normalize({});
    c.albums = [{ id: 'al-1', name: 'EP', cover: 'a', tracks: ['b'], embed: '' }];
    c.pages[0].blocks.find((b) => b.t === 'gallery').files = ['al-1'];
    const html = siteBody(c, items);
    expect(html).toContain('data-k="album"');
    expect(html).toContain('class="pl"');
    expect(html).toMatch(/<audio data-i="0" data-n="beat"/);
    expect(usedIds(c, ['a', 'b', 'al-1'])).toEqual(['a', 'b']);
  });

  it('gives single audio files a playhead and volume, not a play button', () => {
    const c = normalize({});
    c.cards = { b: { vol: 0.5 } };
    const html = siteBody(c, items);
    const fig = html.slice(html.indexOf('data-k="audio"'));
    expect(fig).toContain('class="ph"');
    expect(fig).toContain('class="vol"');
    expect(fig).toContain('data-vol="0.5"');
    expect(fig.slice(0, fig.indexOf('</figure>'))).not.toContain('class="pl"');
  });

  it('gives one element its own text and box settings', () => {
    const c = normalize({});
    const h = c.pages[0].blocks[0];
    h.s = { size: 120, color: '#ff0000', font: 'syne', fill: '#111111', radius: 12, pl: 40 };
    const css = ownCss(c);
    expect(css).toContain('[data-b="' + h.id + '"] [data-t]{');
    expect(css).toContain('color:#ff0000');
    expect(css).toContain('border-radius:12px');
    expect(siteCss(c)).toContain(css);
    expect(fontsHrefs(c).some((u) => /Syne/.test(u))).toBe(true);
  });

  it('leaves hidden sections out and marks locked ones', () => {
    const c = normalize({});
    const [a, b] = c.pages[0].blocks;
    a.hide = true; b.lock = true;
    const html = siteBody(c, items);
    expect(html).not.toContain('data-b="' + a.id + '"');
    expect(html).toMatch(new RegExp('class="b lk[^>]*data-b="' + b.id));
  });
});

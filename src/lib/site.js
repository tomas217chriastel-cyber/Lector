// The portfolio page builder. One config (texts, typography, colours, cards, layout,
// motion, media) turns into a standalone HTML page. The editor previews the same page
// in an iframe and sends it new CSS (and new markup only when content changes), so
// sliders update live without reloading.

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// **bold**, *italic* and ==accent== inside any text
export const fmt = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/==(.+?)==/g, '<mark>$1</mark>');
const plain = (s) => String(s == null ? '' : s).replace(/\*\*|\*|==/g, '');
const dataUrl = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(blob); });
const MAX_EMBED = 40 * 1024 * 1024; // bigger videos are exported as their preview image
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Google Fonts. w: weight range, ital: has italics, wdth: width axis range.
const GF = (id, name, g, css, w, ital, wdth) => ({ id, name, g, css, w, ital: !!ital, wdth });
export const FONTS = [
  GF('inter', 'Inter Tight', 'Inter+Tight:ital,wght@0,100..900;1,100..900', "'Inter Tight', system-ui, sans-serif", [100, 900], true),
  GF('dmsans', 'DM Sans', 'DM+Sans:ital,opsz,wght@0,9..40,100..1000;1,9..40,100..1000', "'DM Sans', system-ui, sans-serif", [100, 1000], true),
  GF('grotesk', 'Space Grotesk', 'Space+Grotesk:wght@300..700', "'Space Grotesk', system-ui, sans-serif", [300, 700]),
  GF('manrope', 'Manrope', 'Manrope:wght@200..800', "'Manrope', system-ui, sans-serif", [200, 800]),
  GF('outfit', 'Outfit', 'Outfit:wght@100..900', "'Outfit', system-ui, sans-serif", [100, 900]),
  GF('montserrat', 'Montserrat', 'Montserrat:ital,wght@0,100..900;1,100..900', "'Montserrat', system-ui, sans-serif", [100, 900], true),
  GF('syne', 'Syne', 'Syne:wght@400..800', "'Syne', system-ui, sans-serif", [400, 800]),
  GF('unbounded', 'Unbounded', 'Unbounded:wght@200..900', "'Unbounded', system-ui, sans-serif", [200, 900]),
  GF('archivo', 'Archivo (stretch)', 'Archivo:ital,wdth,wght@0,62..125,100..900;1,62..125,100..900', "'Archivo', system-ui, sans-serif", [100, 900], true, [62, 125]),
  GF('anybody', 'Anybody (stretch)', 'Anybody:ital,wdth,wght@0,50..150,100..900;1,50..150,100..900', "'Anybody', system-ui, sans-serif", [100, 900], true, [50, 150]),
  GF('bricolage', 'Bricolage Grotesque', 'Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800', "'Bricolage Grotesque', system-ui, sans-serif", [200, 800], false, [75, 100]),
  GF('shoulders', 'Big Shoulders', 'Big+Shoulders+Display:wght@100..900', "'Big Shoulders Display', system-ui, sans-serif", [100, 900]),
  GF('bebas', 'Bebas Neue', 'Bebas+Neue', "'Bebas Neue', Impact, sans-serif", [400, 400]),
  GF('rubikmono', 'Rubik Mono One', 'Rubik+Mono+One', "'Rubik Mono One', system-ui, sans-serif", [400, 400]),
  GF('playfair', 'Playfair Display', 'Playfair+Display:ital,wght@0,400..900;1,400..900', "'Playfair Display', Georgia, serif", [400, 900], true),
  GF('fraunces', 'Fraunces', 'Fraunces:ital,opsz,wght@0,9..144,100..900;1,9..144,100..900', "'Fraunces', Georgia, serif", [100, 900], true),
  GF('cormorant', 'Cormorant Garamond', 'Cormorant+Garamond:ital,wght@0,300..700;1,300..700', "'Cormorant Garamond', Georgia, serif", [300, 700], true),
  GF('instrument', 'Instrument Serif', 'Instrument+Serif:ital@0;1', "'Instrument Serif', Georgia, serif", [400, 400], true),
  GF('dmserif', 'DM Serif Display', 'DM+Serif+Display:ital@0;1', "'DM Serif Display', Georgia, serif", [400, 400], true),
  GF('mono', 'JetBrains Mono', 'JetBrains+Mono:ital,wght@0,100..800;1,100..800', "'JetBrains Mono', ui-monospace, monospace", [100, 800], true),
  GF('system', 'System', '', "system-ui, -apple-system, 'Segoe UI', sans-serif", [100, 900], true)
];
// custom fonts: [{ id, name, faces: [{ url, weight (0 = variable), style, ext }] }]
export function fontInfo(id, custom = []) {
  if (String(id).startsWith('u-')) {
    const f = custom.find((x) => 'u-' + x.id === id);
    const ws = f ? f.faces.map((x) => x.weight).filter(Boolean) : [];
    const variable = !f || f.faces.some((x) => !x.weight) || !ws.length;
    return { id, name: f ? f.name : 'Custom', css: `'Lu-${String(id).slice(2)}', system-ui, sans-serif`, w: variable ? [100, 900] : [Math.min(...ws), Math.max(...ws)], ital: !f || f.faces.some((x) => x.style === 'italic'), custom: true };
  }
  return FONTS.find((f) => f.id === id) || FONTS[0];
}

export const ROLES = ['title', 'tagline', 'body', 'caption', 'button'];
export const LAYOUTS = ['grid', 'masonry', 'bento', 'golden', 'editorial', 'column', 'slideshow', 'free'];
export const ENTERS = ['fade', 'rise', 'zoom', 'blur', 'none'];
export const HOVERS = ['lift', 'zoom', 'tilt', 'glow', 'none'];
export const CLICKS = ['ripple', 'pop', 'none'];
export const BGS = ['solid', 'linear', 'radial', 'image', 'video'];
export const BSTYLES = ['solid', 'dashed', 'dotted', 'double'];
export const SHADOWS = ['none', 'soft', 'float', 'hard', 'glow'];
export const RATIOS = ['auto', '1/1', '4/5', '4/3', '16/9', '9/16'];
export const CASES = ['none', 'uppercase', 'lowercase', 'capitalize'];
export const SPANS = ['11', '21', '12', '22'];
export const BLOCKS = ['heading', 'text', 'links', 'gallery', 'free', 'spacer', 'divider'];
export const NAVS = ['bar', 'pill', 'center'];
export const TEXT_STYLES = ['lead', 'body', 'small'];
export const FREE_ROLES = ['h1', 'h2', 'lead', 'body'];
export const BENTO = ['22', '11', '11', '21', '12', '11'];
// free shapes: drawn in code, so they stay sharp at any size and take any colour
export const SHAPES = ['square', 'rect', 'circle', 'triangle'];
export const SHAPE_SHADOWS = { soft: 'drop-shadow(0 10px 14px rgba(0,0,0,.28))', float: 'drop-shadow(0 26px 30px rgba(0,0,0,.42))', hard: 'drop-shadow(6px 6px 0 currentColor)', glow: 'drop-shadow(0 0 18px var(--ac))' };
export const shapeLocked = (sh) => sh === 'square' || sh === 'circle';
export function newShape(shape, at = {}) {
  const w = shape === 'rect' ? 0.3 : 0.16;
  const h = shape === 'rect' ? 0.18 : shape === 'triangle' ? 0.14 : w;
  return { id: uid(), k: 'shape', shape, x: 0.42, y: 0.04, w, h, ...at };
}

// ---- v4: a page can be one free canvas, where every element is placed by hand ----
// Positions and widths are fractions of the canvas width (y too, so things keep their proportions).
// Font sizes are px as they look on a computer, where the canvas is DW px wide; they scale with it.
export const DW = 1170;
export const PIECES = ['carousel', 'hero', 'ba', 'tabs'];
export const isFreePage = (p) => !!p && (p.blocks || []).length === 1 && p.blocks[0].t === 'free' && !!p.blocks[0].full;
export function newItem(k, at = {}, fids = []) {
  const it = { id: uid(), k, x: 0.06, y: 0.06 };
  if (k === 'text') Object.assign(it, { text: 'Your words here', role: 'body', w: 0.4 });
  else if (k === 'btn') Object.assign(it, { text: 'Get in touch', link: { url: 'mailto:' }, look: 'fill', w: 0.17 });
  else if (k === 'file') Object.assign(it, { fid: fids[0] || null, w: 0.32 });
  else if (k === 'carousel') Object.assign(it, { fids: fids.slice(0, 6), mode: 'slide', auto: false, w: 0.88 });
  else if (k === 'hero') Object.assign(it, { fids: fids.slice(0, 5), w: 0.88 });
  else if (k === 'ba') Object.assign(it, { a: fids[0] || null, b: fids[1] || fids[0] || null, w: 0.6 });
  else if (k === 'tabs') Object.assign(it, { tabs: [{ label: 'About', text: 'A few words about you and your work.' }, { label: 'Services', text: 'What you make for people.' }, { label: 'Contact', text: 'How to reach you.' }], w: 0.6 });
  return Object.assign(it, at);
}
// The px size an element's text has on a computer when it has no size of its own.
export function baseSize(c, x) {
  const T = (c && c.type) || BASE.type;
  if (x.k === 'btn') return T.button.size;
  return x.role === 'h1' ? Math.round(T.title.size * 0.75) : x.role === 'h2' ? Math.round(T.title.size * 0.45) : x.role === 'lead' ? T.tagline.size : T.body.size;
}
// light text means a dark page: scrollbars and form controls follow it
const isLight = (hex) => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(hex || ''); return !m || 0.2126 * parseInt(m[1], 16) + 0.7152 * parseInt(m[2], 16) + 0.0722 * parseInt(m[3], 16) > 140; };
// On phones text gets smaller, but never below a size that still reads.
export const phoneSize = (px) => Math.max(14, Math.round(px * 0.62));
const TEXT_PICK = ['font', 'weight', 'size', 'lead', 'track', 'case', 'italic', 'color'];
const pickText = (s) => { if (!s) return undefined; const o = {}; for (const k of TEXT_PICK) if (s[k] != null && s[k] !== '') o[k] = s[k]; return Object.keys(o).length ? o : undefined; };
// A rough height (in canvas widths) of an element, to stack things without overlapping.
export function itemHeight(c, x) {
  const w = x.w || 0.4;
  if (x.k === 'shape') return x.h || w;
  if (x.k === 'text' || x.k === 'btn') {
    const px = (x.s && x.s.size) || baseSize(c, x), lead = (x.s && x.s.lead) || 1.3;
    if (x.k === 'btn') return (px * 2.9) / DW;
    const perLine = Math.max(4, Math.floor((w * DW) / (px * 0.52)));
    const lines = String(x.text || '').split('\n').reduce((n, l) => n + Math.max(1, Math.ceil(l.length / perLine)), 0);
    return (lines * px * lead) / DW;
  }
  if (x.k === 'tabs') return w * 0.3;
  if (x.k === 'carousel') return w * 0.82 * 0.625 + 0.04;
  if (x.k === 'hero') return w * 0.5;
  return w * 0.75;
}
// An old page (sections one under another) becomes one free canvas that looks the same.
export function toFreePage(p, allIds = [], c = BASE) {
  if (isFreePage(p)) return p;
  const items = [];
  let y = 0.03;
  const L = 0.04, gap = 0.024;
  const push = (it) => { const x = { id: uid(), x: L, y: +y.toFixed(4), ...it }; items.push(x); y += itemHeight(c, x) + gap; return x; };
  for (const b of p.blocks || []) {
    if (b.hide) continue;
    const anchor = b.anchor ? { anchor: b.anchor } : {};
    const own = pickText(b.s) ? { s: pickText(b.s) } : {};
    if (b.t === 'heading') push({ k: 'text', role: (b.level || 2) === 1 ? 'h1' : 'h2', text: b.text || '', w: 0.84, ...anchor, ...own });
    else if (b.t === 'text') push({ k: 'text', role: b.style === 'lead' ? 'lead' : 'body', text: b.text || '', w: 0.6, ...anchor, ...own });
    else if (b.t === 'links') {
      const ls = (b.items || []).filter((l) => l.label);
      ls.forEach((l, i) => items.push({ id: uid(), k: 'btn', text: l.label, link: l.page ? { page: l.page, to: l.to || '' } : { url: l.url || '' }, look: b.look || 'outline', ...(b.corner ? { corner: b.corner } : {}), x: +(L + i * 0.19).toFixed(4), y: +y.toFixed(4), w: 0.17, ...(i === 0 ? anchor : {}) }));
      if (ls.length) y += (((c.type && c.type.button.size) || 14) * 2.9) / DW + gap;
    } else if (b.t === 'gallery') {
      const ids = (b.files == null ? allIds : b.files).slice(0, 24);
      const cw = 0.29, ch = cw * 0.75, cg = 0.025;
      ids.forEach((id, i) => items.push({ id: uid(), k: 'file', fid: id, x: +(L + (i % 3) * (cw + cg)).toFixed(4), y: +(y + Math.floor(i / 3) * (ch + cg)).toFixed(4), w: cw }));
      if (ids.length) y += Math.ceil(ids.length / 3) * (ch + cg) + gap;
    } else if (b.t === 'free') {
      let bottom = 0;
      for (const x of b.items || []) { items.push({ ...structuredClone(x), id: uid(), y: +((x.y || 0) + y).toFixed(4) }); bottom = Math.max(bottom, (x.y || 0) + itemHeight(c, x)); }
      y += bottom + gap;
    } else if (b.t === 'spacer') y += (b.h || 55) / DW;
    else if (b.t === 'divider') push({ k: 'shape', shape: 'rect', w: 0.92, h: 0.0015, s: { fill: c.muted || '#8b8b95' } });
  }
  return { ...p, blocks: [{ id: uid(), t: 'free', full: true, items }] };
}

export const uid = () => Math.random().toString(36).slice(2, 9);
export const slugify = (s) => plain(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// SoundCloud / Spotify / Apple Music links -> their embeddable player URL ('' if unknown)
export function embedUrl(u) {
  const s = String(u || '').trim();
  let m = s.match(/^https?:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(album|playlist|track|artist|episode|show)\/([A-Za-z0-9]+)/);
  if (m) return `https://open.spotify.com/embed/${m[1]}/${m[2]}`;
  if (/^https?:\/\/(www\.|m\.)?soundcloud\.com\/[^\s]+/.test(s) || /^https?:\/\/on\.soundcloud\.com\//.test(s)) return 'https://w.soundcloud.com/player/?url=' + encodeURIComponent(s.split('?')[0]) + '&visual=true&show_comments=false&hide_related=true';
  m = s.match(/^https?:\/\/music\.apple\.com\/(.+)/);
  if (m) return 'https://embed.music.apple.com/' + m[1];
  if (/^https:\/\/(w\.soundcloud\.com\/player|open\.spotify\.com\/embed|embed\.music\.apple\.com)\//.test(s)) return s;
  return '';
}
export const newAlbum = (name) => ({ id: 'al-' + uid(), name, cover: null, tracks: [], embed: '' });

// page slugs for links: first page is '', the rest from their names (kept unique)
export function pageSlugs(pages) {
  const seen = new Set(['']);
  return pages.map((p, i) => {
    if (i === 0) return '';
    const nm = slugify(p.name && p.name.trim() ? p.name : headingOf(p)) || 'page'; let s = nm, n = 2;
    while (seen.has(s)) s = nm + '-' + n++;
    seen.add(s); return s;
  });
}

// A button's address: its own URL, or another page (and an element on it, by its anchor name).
export const LOOKS = ['fill', 'outline', 'soft', 'text'];
export function linkHref(l, pages, slugs) {
  if (!l.page) return l.url || '';
  const i = pages.findIndex((p) => p.id === l.page);
  if (i < 0) return '';
  return '#/' + (slugs || pageSlugs(pages))[i] + (l.to ? '/' + slugify(l.to) : '');
}
// What a page is called when it has no name of its own: its first heading.
function headingOf(p) {
  const h = (p.blocks || []).find((b) => b.t === 'heading' && b.text);
  const f = !h && (p.blocks || []).find((b) => b.t === 'free');
  const x = f && (f.items || []).filter((y) => y.k === 'text' && (y.role === 'h1' || y.role === 'h2') && y.text).sort((a, b) => (a.y || 0) - (b.y || 0))[0];
  const s = h ? h.text : x ? x.text : '';
  return s ? String(s).replace(/\*\*|\*|==/g, '').split('\n')[0].trim().slice(0, 32) : '';
}
export function pageLabel(p, i = 0) {
  if (p.name && p.name.trim()) return p.name.trim();
  return headingOf(p) || 'Page ' + (i + 1);
}
// Everything on a page a button can point at: [{ id, anchor, label, kind, bid, iid }]
export function targetsOf(p) {
  const out = [];
  const pl = (x) => String(x || '').replace(/\*\*|\*|==/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
  for (const b of p.blocks || []) {
    if (b.hide) continue;
    const label = b.t === 'heading' || b.t === 'text' ? pl(b.text) : b.t === 'links' ? (b.items || []).map((l) => pl(l.label)).filter(Boolean).join(' · ') : '';
    out.push({ bid: b.id, iid: null, kind: b.t, anchor: b.anchor ? slugify(b.anchor) : '', label });
    if (b.t === 'free') for (const x of b.items || []) if (x.k === 'text' || x.k === 'btn' || x.anchor) out.push({ bid: b.id, iid: x.id, kind: x.k === 'btn' ? 'links' : x.k === 'text' ? 'text' : 'free', anchor: x.anchor ? slugify(x.anchor) : '', label: pl(x.text) });
  }
  return out;
}
// A new anchor name from an element's words, not used yet on the page.
export function suggestAnchor(label, taken) {
  const base = slugify(label || '').split('-').slice(0, 3).join('-') || 'part';
  let s = base, n = 2;
  while (taken.includes(s)) s = base + '-' + n++;
  return s;
}

// New blocks, ready to drop on a page.
export function newBlock(t, extra = {}) {
  const b = { id: uid(), t };
  if (t === 'heading') Object.assign(b, { text: 'New heading', level: 2 });
  if (t === 'text') Object.assign(b, { text: 'Write something here. Use **bold**, *italic* or ==accent== for single words.', style: 'body' });
  if (t === 'links') b.items = [{ label: 'Instagram', url: 'https://instagram.com/' }, { label: 'Email', url: 'mailto:' }];
  if (t === 'gallery') Object.assign(b, { files: [], layout: '' });
  if (t === 'free') b.items = [{ id: uid(), k: 'text', text: 'Drag me anywhere', role: 'h2', x: 0.04, y: 0.04, w: 0.5 }];
  if (t === 'spacer') b.h = 55;
  return Object.assign(b, extra);
}
// Ready-made sections: each adds one or more blocks.
export const SECTIONS = ['heading', 'text', 'links', 'gallery', 'showreel', 'about', 'credits', 'quote', 'split', 'contact', 'free', 'spacer', 'divider'];
export function sectionBlocks(kind, ids = []) {
  if (BLOCKS.includes(kind)) return [newBlock(kind)];
  if (kind === 'showreel') return [newBlock('heading', { text: 'Showreel', level: 2 }), newBlock('gallery', { files: ids.slice(0, 1), layout: 'column' })];
  if (kind === 'about') return [newBlock('heading', { text: 'About', level: 2 }), newBlock('text', { text: 'Who you are, what you make and who you make it for. Two or three sentences are enough.', style: 'lead' })];
  if (kind === 'credits') return [newBlock('heading', { text: 'Credits', level: 3 }), newBlock('text', { text: 'Edit · Project name · Year\nMotion design · Project name · Year\nSound · Project name · Year', style: 'small' })];
  if (kind === 'quote') return [newBlock('text', { text: '“A short line from a client or collaborator.”\n— Name, role', style: 'lead', align: 'center', pt: 34, pb: 34 })];
  if (kind === 'split') return [newBlock('free', { items: [...(ids[0] ? [{ id: uid(), k: 'file', fid: ids[0], x: 0, y: 0.02, w: 0.46 }] : []), { id: uid(), k: 'text', text: 'Project title', role: 'h2', x: 0.52, y: 0.04, w: 0.42 }, { id: uid(), k: 'text', text: 'What you did, the tools you used and what came out of it.', role: 'body', x: 0.52, y: 0.14, w: 0.4 }] })];
  if (kind === 'contact') return [newBlock('heading', { text: 'Let’s work together', level: 2 }), newBlock('links', { items: [{ label: 'Email', url: 'mailto:' }, { label: 'Instagram', url: 'https://instagram.com/' }] })];
  return [];
}
// Whole-page starting points. ids: the pieces to show, newest first.
export const TEMPLATES = ['showreel', 'grid', 'case', 'music'];
export function templateBlocks(id, ids = [], name = 'Your name') {
  const H = newBlock('heading', { text: name, level: 1 });
  const lead = (text) => newBlock('text', { text, style: 'lead' });
  if (id === 'showreel') return [H, lead('Editor and motion designer.'), newBlock('gallery', { files: ids.slice(0, 1), layout: 'column' }), newBlock('gallery', { files: ids.slice(1), layout: 'grid' }), ...sectionBlocks('contact')];
  if (id === 'case') return [H, lead('One project, start to finish.'), newBlock('gallery', { files: ids.slice(0, 1), layout: 'column' }), ...sectionBlocks('about'), newBlock('gallery', { files: ids.slice(1), layout: 'editorial' }), ...sectionBlocks('credits'), ...sectionBlocks('contact')];
  if (id === 'music') return [H, lead('Producer. Beats, mixes and sound design.'), newBlock('links', { items: [{ label: 'SoundCloud', url: 'https://soundcloud.com/' }, { label: 'Email', url: 'mailto:' }] }), newBlock('gallery', { files: null, layout: 'masonry' }), ...sectionBlocks('about')];
  return [H, lead('Motion, edits and sound.'), newBlock('links', { items: [{ label: 'Email', url: 'mailto:' }] }), newBlock('gallery', { files: null, layout: 'grid' })];
}
// Font pairs: [title font, everything else].
export const PAIRS = [['inter', 'inter'], ['grotesk', 'inter'], ['syne', 'manrope'], ['unbounded', 'grotesk'], ['bricolage', 'dmsans'], ['archivo', 'archivo'], ['fraunces', 'manrope'], ['instrument', 'inter'], ['bebas', 'dmsans'], ['mono', 'inter']];
export const TSIZES = { S: 0.8, M: 1, L: 1.2, XL: 1.4 };
export const SPACINGS = { tight: { gap: 8, pad: 21, cpad: 8 }, normal: { gap: 21, pad: 55, cpad: 13 }, airy: { gap: 44, pad: 89, cpad: 21 } };
export const WIDTHS = { narrow: 1080, wide: 1440, full: 2200 };
// Scale every text role from one text size to another.
export function setTextSize(c, to) {
  const k = (TSIZES[to] || 1) / (TSIZES[c.tsize] || 1);
  const type = {};
  for (const r of ROLES) type[r] = { ...c.type[r], size: Math.round(c.type[r].size * k) };
  return { type, tsize: to };
}
// New pages are one free canvas.
export const newPage = (name) => ({ id: uid(), name, blocks: [newBlock('free', { full: true, items: [
  { id: uid(), k: 'text', role: 'h1', text: name, x: 0.04, y: 0.03, w: 0.8 },
  { id: uid(), k: 'text', role: 'lead', text: 'A few words about this page.', x: 0.04, y: 0.12, w: 0.5 }
] })] });

const R = (font, weight, size, track, lead, more) => ({ font, weight, italic: false, size, track, lead, case: 'none', width: 100, color: '', ...more });
export const BASE = {
  title: 'Portfolio', tagline: 'Motion, edits and sound', url: '',
  pages: null, albums: [], nav: { on: true, style: 'bar', sticky: true, logo: true, full: true },
  cards: {}, captions: true, meta: true, lightbox: true,
  bg: { type: 'solid', c1: '#0b0b0c', c2: '#1e1b4b', angle: 160, x: 50, y: 0, media: null, fit: 'cover', overlay: '#000000', dim: 0.35, blur: 0 },
  text: '#f4f4f5', muted: '#8b8b95', accent: '#c4b5fd', card: '#141417',
  type: {
    title: R('inter', 700, 96, -0.045, 0.95),
    tagline: R('inter', 400, 21, -0.01, 1.3),
    body: R('inter', 400, 16, 0, 1.55),
    caption: R('inter', 600, 15, 0, 1.35),
    button: R('inter', 500, 14, 0, 1)
  },
  align: 'left',
  layout: 'masonry', cols: 3, gap: 21, maxw: 1440, pad: 55,
  radius: 13, bw: 1, bstyle: 'solid', bcol: '', bgrad: false, bc2: '#22d3ee', bang: 135, shadow: 'none', cpad: 13, ratio: 'auto', fit: 'cover', capPos: 'below',
  enter: 'rise', hover: 'lift', click: 'ripple', speed: 1, parallax: 0,
  video: 'hover', audio: 'hover'
};

// The one page a design saved before pages existed turns into.
function firstPage(r) {
  const blocks = [newBlock('heading', { text: r.title != null ? r.title : BASE.title, level: 1 })];
  const tag = r.tagline != null ? r.tagline : BASE.tagline;
  if (tag) blocks.push(newBlock('text', { text: tag, style: 'lead' }));
  if (r.bio) blocks.push(newBlock('text', { text: r.bio, style: 'body' }));
  const links = r.links || [{ label: 'Email', url: 'mailto:' }];
  blocks.push(newBlock('links', { items: links.map((l) => ({ ...l })) }));
  blocks.push(newBlock('gallery', { files: r.files === undefined ? null : r.files, layout: '' }));
  return { id: 'home', name: 'Home', blocks };
}

// Fills in anything missing and upgrades designs saved by earlier editors.
export function normalize(raw) {
  const r = raw || {};
  const c = { ...structuredClone(BASE), ...structuredClone(r) };
  c.bg = { ...BASE.bg, ...(r.bg || {}) };
  c.nav = { ...BASE.nav, ...(r.nav || {}) };
  c.type = {};
  for (const k of ROLES) c.type[k] = { ...BASE.type[k], ...((r.type && r.type[k]) || {}) };
  if (!r.type && (r.head || r.body)) {
    if (r.head) c.type.title.font = r.head;
    if (r.body) for (const k of ['tagline', 'body', 'caption', 'button']) c.type[k].font = r.body;
    if (r.scale) c.type.title.size = Math.round(96 * r.scale);
    if (['instrument', 'dmserif', 'playfair'].includes(r.head)) Object.assign(c.type.title, { weight: 400, track: -0.01 });
  }
  if (r.border === true && r.bw == null) { c.bw = 2; c.bcol = c.text; }
  c.cards = { ...(r.cards || {}) };
  if (c.audio === 'custom') c.audio = 'hover';
  c.albums = Array.isArray(r.albums) ? structuredClone(r.albums) : [];
  c.pages = Array.isArray(r.pages) && r.pages.length ? structuredClone(r.pages) : [firstPage(r)];
  for (const p of c.pages) { p.id = p.id || uid(); p.name = typeof p.name === 'string' ? p.name : ''; p.blocks = (p.blocks || []).filter((b) => b && BLOCKS.includes(b.t)); }
  for (const k of ['head', 'body', 'scale', 'border', 'bio', 'links', 'files']) delete c[k];
  return c;
}

// Starting points. `t` sets the title font, `f` the font for everything else, `tx` extra title settings.
const P = (id, name, cfg, t, f, tx = {}) => ({ id, name, cfg, t, f, tx });
export const PRESETS = [
  P('noir', 'Noir', {}, 'inter', 'inter'),
  P('minimal', 'Minimal', { bg: { type: 'solid', c1: '#ffffff', c2: '#f4f4f5' }, text: '#111113', muted: '#71717a', accent: '#111113', card: '#f4f4f5', layout: 'grid', ratio: '4/3', radius: 4, hover: 'zoom', enter: 'fade', click: 'none' }, 'grotesk', 'grotesk', { weight: 600, track: -0.04 }),
  P('neon', 'Neon', { bg: { type: 'radial', c1: '#3b0764', c2: '#050507', x: 50, y: 0 }, text: '#fafafa', muted: '#a78bfa', accent: '#22d3ee', card: '#0f0a1f', hover: 'glow', enter: 'zoom', click: 'ripple', radius: 18, bgrad: true, bw: 1, bcol: '#a78bfa', bc2: '#22d3ee', shadow: 'glow' }, 'syne', 'manrope', { weight: 800 }),
  P('editorial', 'Editorial', { bg: { type: 'solid', c1: '#f3efe6', c2: '#e7e0d0' }, text: '#1c1917', muted: '#78716c', accent: '#b45309', card: '#ebe5d8', layout: 'editorial', radius: 2, align: 'center', enter: 'fade', hover: 'none', click: 'none', gap: 34, nav: { style: 'center' } }, 'instrument', 'manrope', { weight: 400, size: 120, track: -0.02, lead: 0.9 }),
  P('bold', 'Bold', { bg: { type: 'solid', c1: '#facc15', c2: '#fde047' }, text: '#0a0a0a', muted: '#3f3f46', accent: '#0a0a0a', card: '#fef08a', layout: 'bento', cols: 4, radius: 0, gap: 13, hover: 'tilt', enter: 'rise', click: 'pop', bw: 3, bcol: '#0a0a0a', shadow: 'hard' }, 'unbounded', 'grotesk', { weight: 900, size: 110, case: 'uppercase', track: -0.03 }),
  P('pastel', 'Pastel', { bg: { type: 'linear', c1: '#fbcfe8', c2: '#bfdbfe', angle: 135 }, text: '#1e1b4b', muted: '#6366f1', accent: '#7c3aed', card: '#ffffffaa', radius: 28, hover: 'lift', enter: 'rise', click: 'pop', bw: 0, shadow: 'soft', nav: { style: 'pill' } }, 'fraunces', 'manrope', { weight: 600, italic: true, track: -0.03 }),
  P('brutal', 'Brutal', { bg: { type: 'solid', c1: '#ffffff', c2: '#ffffff' }, text: '#000000', muted: '#000000', accent: '#ff3b00', card: '#ffffff', layout: 'grid', ratio: '1/1', radius: 0, gap: 0, hover: 'none', enter: 'none', click: 'pop', bw: 2, bcol: '#000000' }, 'mono', 'mono', { weight: 800, case: 'uppercase', track: -0.02 }),
  P('film', 'Film', { bg: { type: 'linear', c1: '#0c0a09', c2: '#292524', angle: 180 }, text: '#fafaf9', muted: '#a8a29e', accent: '#f59e0b', card: '#1c1917', layout: 'slideshow', radius: 6, enter: 'blur', hover: 'none', click: 'none', align: 'center', parallax: 0.4, nav: { style: 'center' } }, 'dmserif', 'inter', { weight: 400, track: -0.01 }),
  P('swiss', 'Swiss', { bg: { type: 'solid', c1: '#f5f5f4', c2: '#ffffff' }, text: '#0a0a0a', muted: '#57534e', accent: '#dc2626', card: '#e7e5e4', layout: 'golden', radius: 0, gap: 8, enter: 'rise', hover: 'zoom', click: 'none', bw: 0 }, 'archivo', 'archivo', { weight: 800, width: 62, size: 130, track: -0.03, lead: 0.85, case: 'uppercase' }),
  P('poster', 'Poster', { bg: { type: 'linear', c1: '#111827', c2: '#4c1d95', angle: 200 }, text: '#f9fafb', muted: '#c4b5fd', accent: '#f472b6', card: '#1f2937', layout: 'bento', cols: 3, radius: 22, gap: 13, enter: 'zoom', hover: 'tilt', click: 'ripple', shadow: 'float', bw: 0, parallax: 0.3, nav: { style: 'pill' } }, 'anybody', 'dmsans', { weight: 900, width: 150, size: 100, track: -0.04, lead: 0.9 })
];
export function presetCfg(id) {
  const pr = PRESETS.find((x) => x.id === id) || PRESETS[0];
  const c = normalize({ ...structuredClone(pr.cfg), bg: { ...BASE.bg, ...(pr.cfg.bg || {}) } });
  for (const k of ROLES) c.type[k].font = k === 'title' ? pr.t : pr.f;
  Object.assign(c.type.title, pr.tx);
  return c;
}
export const applyPreset = (cfg, id) => {
  const pc = presetCfg(id);
  const keep = { title: cfg.title, tagline: cfg.tagline, url: cfg.url, pages: cfg.pages, albums: cfg.albums, cards: cfg.cards, video: cfg.video, audio: cfg.audio, nav: { ...cfg.nav, style: pc.nav.style } };
  return { ...pc, ...keep, preset: id };
};

export const bgOf = (b) => (b.type === 'linear' ? `linear-gradient(${b.angle}deg, ${b.c1}, ${b.c2})`
  : b.type === 'radial' ? `radial-gradient(120% 90% at ${b.x}% ${b.y}%, ${b.c1}, ${b.c2})` : b.c1);
// fonts of the text styles plus any element's own font
export const usedFonts = (c) => [...new Set([...ROLES.map((k) => c.type[k].font), ...(c.pages || []).flatMap((p) => p.blocks.flatMap((b) => [b.s && b.s.font, ...(b.t === 'free' ? (b.items || []).map((x) => x.s && x.s.font) : [])]))].filter(Boolean))];
export const fontsHrefs = (c) => usedFonts(c).map((id) => fontInfo(id)).filter((f) => f.g && !f.custom)
  .map((f) => 'https://fonts.googleapis.com/css2?family=' + f.g + '&display=swap');
export const usedCustom = (c) => usedFonts(c).filter((id) => String(id).startsWith('u-'));

const FMT = { woff2: 'woff2', woff: 'woff', otf: 'opentype', ttf: 'truetype' };
function faceCss(c, custom) {
  const used = usedCustom(c);
  return custom.filter((f) => used.includes('u-' + f.id)).flatMap((f) => f.faces.map((x) =>
    `@font-face{font-family:'Lu-${f.id}';src:url("${x.url}") format('${FMT[x.ext] || 'truetype'}');font-weight:${x.weight || '100 900'};font-style:${x.style};font-display:swap}`)).join('');
}
// k: role; scale shrinks a title-style role for smaller headings
function typeCss(k, r, custom, scale = 1) {
  const f = fontInfo(r.font, custom);
  const w = clamp(r.weight, f.w[0], f.w[1]);
  const sz = Math.round(r.size * scale);
  const size = k === 'title' ? `clamp(${Math.max(16, Math.round(sz * 0.42))}px,${(sz / 14.4).toFixed(2)}vw,${sz}px)`
    : k === 'tagline' ? `clamp(${Math.round(sz * 0.82)}px,${(sz / 12).toFixed(2)}vw,${sz}px)` : sz + 'px';
  return `font-family:${f.css};font-weight:${w};font-style:${r.italic ? 'italic' : 'normal'};font-size:${size};letter-spacing:${r.track}em;line-height:${scale < 1 ? Math.max(r.lead, 1.05) : r.lead};text-transform:${r.case};${f.wdth ? `font-stretch:${clamp(r.width, f.wdth[0], f.wdth[1])}%;` : ''}${r.color ? `color:${r.color};` : ''}`;
}

// ---- one element's own look, on top of the text styles and section settings ----
export const TEXT_KEYS = ['font', 'weight', 'size', 'lead', 'track', 'case', 'italic', 'color'];
export const BOX_SHADOWS = { soft: '0 10px 30px -12px rgba(0,0,0,.35)', float: '0 30px 60px -20px rgba(0,0,0,.55)', hard: '6px 6px 0 currentColor' };
const cssId = (s) => String(s).replace(/[^\w-]/g, '');
const fluid = (v) => (v >= 40 ? `clamp(${Math.max(16, Math.round(v * 0.42))}px,${(v / 14.4).toFixed(2)}vw,${v}px)` : v + 'px');
// noSize: on a free canvas the size comes from the element's --fz / --pf (it scales with the canvas)
function ownText(s, custom, noSize) {
  let o = '';
  if (s.font) o += `font-family:${fontInfo(s.font, custom).css};`;
  if (s.weight) o += `font-weight:${s.weight};`;
  if (s.size && !noSize) o += `font-size:${fluid(s.size)};`;
  if (s.lead) o += `line-height:${s.lead};`;
  if (s.track != null) o += `letter-spacing:${s.track}em;`;
  if (s.case) o += `text-transform:${s.case};`;
  if (s.italic != null) o += `font-style:${s.italic ? 'italic' : 'normal'};`;
  if (s.color) o += `color:${s.color};`;
  return o;
}
function ownBox(s) {
  let o = '';
  const side = (v) => `min(${v}px,${(v / 12.8).toFixed(2)}vw)`;
  if (s.pl != null) o += `padding-left:${side(s.pl)};`;
  if (s.pr != null) o += `padding-right:${side(s.pr)};`;
  if (s.fill) o += `background:${s.fill};padding-top:34px;padding-bottom:34px;`;
  if (s.radius) o += `border-radius:${s.radius}px;`;
  if (s.bw) o += `border:${s.bw}px solid ${s.bc || 'currentColor'};`;
  if (s.shadow && BOX_SHADOWS[s.shadow]) o += `box-shadow:${BOX_SHADOWS[s.shadow]};`;
  if (s.op != null && s.op < 1) o += `opacity:${s.op};`;
  if (s.mw) o += `max-width:${s.mw}px;`;
  return o;
}
// a shape's own fill, border, corners and shadow
function shapeCss(x) {
  const s = x.s || {}, sel = `.fsh[data-id="${cssId(x.id)}"]`, out = [];
  const fx = s.shadow && SHAPE_SHADOWS[s.shadow] ? `filter:${SHAPE_SHADOWS[s.shadow]};` : '';
  if (x.shape === 'triangle') {
    let o = '';
    if (s.fill) o += `fill:${s.fill};`;
    if (s.bw) o += `stroke:${s.bc || 'currentColor'};stroke-width:${s.bw}px;`;
    if (o) out.push(`${sel} polygon{${o}}`);
    if (fx) out.push(`${sel}>svg{${fx}}`);
  } else {
    let o = fx;
    if (s.fill) o += `background:${s.fill};`;
    if (s.bw) o += `border:${s.bw}px solid ${s.bc || 'currentColor'};`;
    if (s.radius && x.shape !== 'circle') o += `border-radius:${s.radius}px;`;
    if (o) out.push(`${sel}>.sh{${o}}`);
  }
  return out.join('');
}
// CSS for every element that has its own settings (b.s on blocks, x.s on free text)
export function ownCss(c, custom = []) {
  const out = [];
  for (const p of c.pages || []) for (const b of p.blocks) {
    const sel = `[data-b="${cssId(b.id)}"]`;
    if (b.s) {
      const tx = ownText(b.s, custom);
      if (tx) out.push(`${sel} ${b.t === 'links' ? 'a' : '[data-t]'}{${tx}}`);
      const bx = ownBox(b.s);
      if (bx) out.push(`.b${sel}{${bx}}`);
    }
    if (b.t === 'free') for (const x of b.items || []) if (x.s) {
      if (x.k === 'shape') { const sh = shapeCss(x); if (sh) out.push(sh); continue; }
      if (x.k === 'btn') {
        const tx = ownText(x.s, custom, true), fill = x.s.fill ? `background:${x.s.fill};border-color:${x.s.fill};` : '';
        if (tx || fill) out.push(`.fb[data-id="${cssId(x.id)}"] a{${tx}${fill}}`);
        continue;
      }
      const tx = ownText(x.s, custom, !!b.full); if (tx) out.push(`.ft[data-id="${cssId(x.id)}"]>div{${tx}}`);
    }
  }
  return out.join('\n');
}

// all galleries' layouts, so CSS is only written for the ones in use
const layoutsUsed = (c) => [...new Set(c.pages.flatMap((p) => p.blocks.filter((b) => b.t === 'gallery').map((b) => b.layout || c.layout)))];
const FILL = ['golden', 'bento'];

export function siteCss(c, custom = []) {
  const sp = Math.max(0.3, c.speed || 1);
  const ms = (n) => Math.round(n / sp) + 'ms';
  const g = c.gap;
  const PAD = `clamp(18px,4vw,${c.pad}px)`;
  const used = layoutsUsed(c);
  const M = (s) => `${s} figure .m>img,${s} figure .m>video`;
  const lay = (L) => {
    const s = '.L-' + L;
    return {
      grid: `${s}{display:grid;grid-template-columns:repeat(${c.cols},minmax(0,1fr));gap:${g}px;align-items:start}${s}>.s21,${s}>.s22{grid-column:span 2}`,
      masonry: `${s}{columns:${c.cols} 220px;column-gap:${g}px}${s} figure{break-inside:avoid;margin-bottom:${g}px}`,
      column: `${s}{display:flex;flex-direction:column;gap:${Math.max(g, 34)}px;max-width:${Math.min(c.maxw, 900)}px}`,
      slideshow: `${s}{display:flex;gap:${g}px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:21px;scrollbar-width:thin;max-width:none}${s} figure{flex:0 0 min(78vw,900px);scroll-snap-align:center}${M(s)}{height:min(62vh,560px);object-fit:${c.fit}}${c.ratio !== 'auto' ? `${M(s)}{height:auto;aspect-ratio:${c.ratio}}` : ''}`,
      editorial: `${s}{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:${g}px;row-gap:${g * 2 + 21}px}${s}>figure:nth-of-type(4n+1){grid-column:1/span 7}${s}>figure:nth-of-type(4n+2){grid-column:9/span 4;align-self:end}${s}>figure:nth-of-type(4n+3){grid-column:2/span 4;align-self:start}${s}>figure:nth-of-type(4n+4){grid-column:7/span 6;margin-top:${g * 3}px}`,
      bento: `${s}{display:grid;grid-template-columns:repeat(${c.cols},minmax(0,1fr));grid-auto-rows:clamp(110px,${(76 / c.cols).toFixed(1)}vw,${Math.round((c.maxw / c.cols) * 0.8)}px);grid-auto-flow:dense;gap:${g}px}${s}>.s21{grid-column:span 2}${s}>.s12{grid-row:span 2}${s}>.s22{grid-column:span 2;grid-row:span 2}`,
      golden: `.gb{position:relative;display:grid;grid-template-columns:repeat(13,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));aspect-ratio:13/8;gap:${g}px;margin-bottom:${g}px}
.gb>figure:nth-of-type(1){grid-area:1/1/9/9}.gb>figure:nth-of-type(2){grid-area:1/9/6/14}.gb>figure:nth-of-type(3){grid-area:6/11/9/14}.gb>figure:nth-of-type(4){grid-area:7/9/9/11}.gb>figure:nth-of-type(5){grid-area:6/9/7/11}
.gb.r>figure:nth-of-type(1){grid-area:1/6/9/14}.gb.r>figure:nth-of-type(2){grid-area:1/1/6/6}.gb.r>figure:nth-of-type(3){grid-area:6/1/9/4}.gb.r>figure:nth-of-type(4){grid-area:7/4/9/6}.gb.r>figure:nth-of-type(5){grid-area:6/4/7/6}`,
      free: ''
    }[L] || '';
  };
  const phoneLay = (L) => {
    const s = '.L-' + L;
    return {
      grid: `${s}{grid-template-columns:repeat(${Math.min(2, c.cols)},minmax(0,1fr))}`,
      masonry: `${s}{columns:2 140px}`,
      editorial: `${s}{grid-template-columns:1fr;row-gap:${g}px}${s}>figure:nth-of-type(n){grid-column:1/-1;margin-top:0}`,
      bento: `${s}{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:42vw}`,
      golden: '.gb,.gb.r{grid-template-columns:1fr 1fr;grid-template-rows:none;grid-auto-rows:42vw;aspect-ratio:auto}.gb>figure:nth-of-type(n),.gb.r>figure:nth-of-type(n){grid-area:auto}.gb>figure:first-of-type{grid-column:span 2;grid-row:span 2}'
    }[L] || '';
  };
  const fillSel = used.filter((L) => FILL.includes(L)).map((L) => '.L-' + L);
  const fillCss = fillSel.length ? `${fillSel.map((s) => s + ' figure').join(',')}{height:100%;display:flex;flex-direction:column}${fillSel.map((s) => s + ' figure .m').join(',')}{flex:1;min-height:0}${fillSel.map(M).join(',')}{position:absolute;inset:0;width:100%;height:100%;object-fit:${c.fit}}${fillSel.map((s) => s + ' .wf').join(',')}{position:absolute;inset:0;aspect-ratio:auto}${fillSel.map((s) => s + ' .emb iframe').join(',')}{position:absolute;inset:0;height:100%}` : '';
  const ratioSel = used.filter((L) => !FILL.includes(L) && L !== 'slideshow').map((L) => '.L-' + L);
  const ratio = c.ratio !== 'auto' && ratioSel.length ? `${ratioSel.map(M).join(',')}{aspect-ratio:${c.ratio};object-fit:${c.fit}}` : '';
  const enter = { fade: 'opacity:0', rise: 'opacity:0;transform:translateY(34px)', zoom: 'opacity:0;transform:scale(.92)', blur: 'opacity:0;filter:blur(13px)', none: '' }[c.enter] || '';
  const F = 'figure:not(.ft):not(.fsh):not(.fb):not(.fx)';
  const hover = {
    lift: `${F}:hover{transform:translateY(-6px)}`,
    zoom: `${F}:hover{--hz:1.06}`,
    tilt: `${F}{transform-style:preserve-3d;will-change:transform}`,
    glow: `${F}:hover{box-shadow:0 0 0 1px ${c.accent},0 0 44px -8px ${c.accent}}`,
    none: ''
  }[c.hover] || '';
  const bcol = c.bcol || 'color-mix(in srgb,var(--tx) 10%,transparent)';
  const border = !c.bw ? 'border:0;' : c.bgrad
    ? `border:${c.bw}px solid transparent;background:linear-gradient(var(--card),var(--card)) padding-box,linear-gradient(${c.bang}deg,${c.bcol || c.accent},${c.bc2}) border-box;`
    : `border:${c.bw}px ${c.bstyle} ${bcol};`;
  const hard = Math.max(4, c.bw * 2);
  const shadow = { none: '', soft: '0 13px 34px -13px rgba(0,0,0,.35)', float: '0 34px 89px -34px rgba(0,0,0,.65)', hard: `${hard}px ${hard}px 0 ${c.bcol || c.text}`, glow: `0 0 34px -6px ${c.accent}` }[c.shadow] || '';
  const over = (s) => `${s}{position:absolute;left:0;right:0;bottom:0;z-index:2;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.72));padding-top:${c.cpad * 3}px}${s} span{color:rgba(255,255,255,.75)}`;
  const capCss = c.capPos === 'below' ? (fillSel.length ? over(fillSel.map((s) => s + ' figcaption').join(',')) : '')
    : over('figcaption') + (c.capPos === 'hover' ? `figcaption{opacity:0;transform:translateY(8px);transition:opacity ${ms(300)},transform ${ms(300)}}figure:hover figcaption{opacity:1;transform:none}` : '');
  const bgMedia = c.bg.type === 'image' || c.bg.type === 'video';
  const k = clamp(c.parallax || 0, 0, 1);
  const T = c.type;
  const just = (a) => (a === 'center' ? 'center' : a === 'right' ? 'flex-end' : 'flex-start');
  const nav = c.nav || BASE.nav;
  return `${faceCss(c, custom)}:root{--bg:${c.bg.c1};--tx:${c.text};--mu:${c.muted};--ac:${c.accent};--card:${c.card};--r:${c.radius}px}
*{box-sizing:border-box}html{color-scheme:${isLight(c.text) ? 'dark' : 'light'};background:${c.bg.c1};scroll-behavior:smooth}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;background:${bgMedia ? c.bg.c1 : bgOf(c.bg)};background-attachment:fixed;color:var(--tx);${typeCss('body', T.body, custom)}-webkit-font-smoothing:antialiased}
.nav,.pg,footer{position:relative;z-index:1}.pg{flex:1}.pg[hidden]{display:none}
.bgl{position:fixed;left:0;right:0;top:${k ? '-12vh' : '0'};bottom:${k ? '-12vh' : '0'};z-index:0;overflow:hidden;background:var(--bgi) center/${c.bg.fit === 'tile' ? 'auto' : c.bg.fit} ${c.bg.fit === 'tile' ? 'repeat' : 'no-repeat'};will-change:transform}
.bgl>video{width:100%;height:100%;object-fit:${c.bg.fit === 'contain' ? 'contain' : 'cover'}}${c.bg.blur ? `.bgl{filter:blur(${c.bg.blur}px)}` : ''}.bgl::after{content:'';position:absolute;inset:0;background:${c.bg.overlay};opacity:${c.bg.dim}}
a{color:var(--ac)}strong{font-weight:${Math.min(900, T.body.weight + 300)}}mark{background:none;color:var(--ac)}
.nav{${nav.sticky ? 'position:sticky;top:0;z-index:6;' : ''}padding:13px 0;}.ni{display:flex;align-items:center;gap:21px;padding:0 ${PAD};margin:0 auto;max-width:${nav.full === false ? c.maxw + 'px' : 'none'};${nav.style === 'center' ? 'justify-content:center;' : ''}}${nav.sticky ? '.nav{backdrop-filter:blur(13px);-webkit-backdrop-filter:blur(13px);background:color-mix(in srgb,var(--bg) 72%,transparent)}' : ''}
.nav .lo{margin-right:auto;color:var(--tx);text-decoration:none;${typeCss('title', { ...T.title, size: 20, track: Math.max(-0.03, T.title.track), lead: 1 }, custom).replace(/font-size:[^;]+;/, 'font-size:20px;')}}
.nl{display:flex;gap:${nav.style === 'pill' ? 4 : 21}px;overflow-x:auto;scrollbar-width:none;${nav.style === 'pill' ? 'padding:4px;border-radius:99px;border:1px solid color-mix(in srgb,var(--tx) 16%,transparent);background:color-mix(in srgb,var(--card) 70%,transparent);' : ''}}
.nl a{flex:none;color:var(--tx);text-decoration:none;opacity:.68;transition:opacity .2s,color .2s,background-color .2s;${typeCss('button', T.button, custom)}${nav.style === 'pill' ? 'padding:.55em 1.1em;border-radius:99px;' : 'padding:.4em 0;'}}
.nl a:hover{opacity:1}.nl a.on{opacity:1;${nav.style === 'pill' ? 'background:var(--ac);color:var(--bg)' : 'color:var(--ac)'}}
.pg{padding:clamp(34px,6vw,89px) 0 55px}
.b{position:relative;max-width:${c.maxw}px;margin:0 auto;padding-left:${PAD};padding-right:${PAD};text-align:${c.align}}
.b+.b{margin-top:21px}.wfull{max-width:none}.wnar{max-width:780px}.sbg{background:var(--sbg);box-shadow:0 0 0 100vmax var(--sbg);clip-path:inset(0 -100vmax);padding-top:55px;padding-bottom:55px}.wfull.sbg{box-shadow:none;clip-path:none}
.fs>figure{rotate:var(--rt,0deg)}.fs>figure>:not(.ed-b):not(.ed-rs):not(.ed-rw):not(.ed-sb){opacity:var(--op,1)}.al-left{text-align:left}.al-center{text-align:center}.al-right{text-align:right}
h1,h2,h3{margin:0}h1{${typeCss('title', T.title, custom)}}h2{${typeCss('title', T.title, custom, 0.5)}}h3{${typeCss('title', T.title, custom, 0.3)}}
h1 strong,h2 strong,h3 strong{font-weight:${Math.min(1000, T.title.weight + 200)}}
.b-heading+.b-heading{margin-top:8px}.b+.b-heading.h2,.b+.b-heading.h3{margin-top:55px}
.lead{margin:0;color:var(--mu);${typeCss('tagline', T.tagline, custom)}}
.txt{margin:0;white-space:pre-line;max-width:680px;display:inline-block;text-align:inherit}.small{margin:0;white-space:pre-line;color:var(--mu);font-size:13px}
.links{display:flex;flex-wrap:wrap;gap:8px;justify-content:${just(c.align)}}.al-left.links{justify-content:flex-start}.al-center.links{justify-content:center}.al-right.links{justify-content:flex-end}
.links a{padding:.6em 1.2em;border-radius:99px;border:1px solid color-mix(in srgb,var(--tx) 22%,transparent);color:var(--tx);text-decoration:none;transition:background-color .2s,border-color .2s;${typeCss('button', T.button, custom)}}
.links a:hover{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}
.bl-fill a{background:var(--tx);color:var(--bg,#000);border-color:var(--tx)}.bl-fill a:hover{background:var(--ac);border-color:var(--ac)}
.bl-soft a{background:color-mix(in srgb,var(--tx) 12%,transparent);border-color:transparent}
.bl-text a{border-color:transparent;padding-left:.2em;padding-right:.2em;text-decoration:underline;text-underline-offset:.25em}
.bc-sharp a{border-radius:0}.bc-round a{border-radius:10px}
.arrived{outline:2px solid var(--ac);outline-offset:6px;border-radius:6px;transition:outline-color 1.2s}
.links a:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.gal{margin-top:34px!important;margin-bottom:34px}
.sp{height:var(--h)}.dv{padding-top:21px;padding-bottom:21px}.dv hr{height:1px;border:0;margin:0;background:color-mix(in srgb,var(--tx) 16%,transparent)}
.lf,.fs{position:relative;container-type:inline-size;min-height:120px}
.lf>figure,.fs>figure{position:absolute;left:calc(${PAD} + var(--x)*100cqw);top:calc(var(--y)*100cqw);width:calc(var(--w)*100cqw)}
.fs.full{min-height:60vh}.fs.full .ft>div,.fs.full .fb a{font-size:calc(var(--fz)*1cqw)}
.fb a{display:flex;align-items:center;justify-content:center;width:100%;min-height:2.75em;padding:.5em 1.1em;box-sizing:border-box;border-radius:99px;border:1px solid color-mix(in srgb,var(--tx) 28%,transparent);color:var(--tx);text-decoration:none;text-align:center;transition:background-color .2s,border-color .2s,filter .2s,transform .2s;${typeCss('button', T.button, custom)}}
.fb a:hover{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}.fb a:active{transform:scale(.97)}.fb a:focus-visible{outline:2px solid var(--ac);outline-offset:3px}
.fb.bl-fill a{background:var(--ac);border-color:var(--ac);color:var(--bg)}.fb.bl-fill a:hover{filter:brightness(1.08)}.fb.bl-soft a{background:color-mix(in srgb,var(--tx) 12%,transparent);border-color:transparent}.fb.bl-text a{border-color:transparent;background:none;text-decoration:underline;text-underline-offset:.25em}.fb.bc-sharp a{border-radius:0}.fb.bc-round a{border-radius:10px}
.fx img,.fx video{display:block;width:100%;height:100%;object-fit:cover}.fx .p0{display:grid;place-items:center;width:100%;height:100%;min-height:120px;background:var(--card);color:var(--mu);font-size:13px}
.fc .cv{position:relative;overflow:hidden}.fc .ct{display:flex;gap:2%;transition:transform ${ms(520)} cubic-bezier(.22,1,.36,1);touch-action:pan-y}
.fc .sl{flex:0 0 82%;aspect-ratio:16/10;border-radius:var(--r);overflow:hidden;background:var(--card);opacity:.55;transition:opacity ${ms(520)}}.fc .sl.on{opacity:1}
.fc.fade .ct{display:grid;transform:none!important}.fc.fade .sl{grid-area:1/1;width:100%;opacity:0}.fc.fade .sl.on{opacity:1}
.fc .cp,.fc .cn,.lb .lp,.lb .ln,.lb .lx{position:absolute;width:44px;height:44px;border-radius:50%;border:0;display:grid;place-items:center;background:rgba(10,10,12,.62);color:#fff;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:background-color .2s,transform .2s;padding:0}
.fc .cp,.fc .cn{top:calc(50% - 40px)}.fc .cp{left:10px}.fc .cn{right:10px}.fc .cp:hover,.fc .cn:hover,.lb .lp:hover,.lb .ln:hover,.lb .lx:hover{background:var(--ac);color:var(--bg)}
.fc .cp:focus-visible,.fc .cn:focus-visible,.fc .cd button:focus-visible,.fg .gi:focus-visible,.ftb [role=tab]:focus-visible,.lb button:focus-visible{outline:2px solid var(--ac);outline-offset:2px}
.fc .cd{display:flex;justify-content:center;gap:2px;margin-top:10px}.fc .cd button{width:24px;height:24px;border:0;padding:0;background:none;display:grid;place-items:center;cursor:pointer}.fc .cd button::after{content:'';width:8px;height:8px;border-radius:4px;background:color-mix(in srgb,var(--tx) 32%,transparent);transition:width .25s,background-color .25s}.fc .cd button[aria-current=true]::after{width:20px;background:var(--ac)}
.fg .gg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${Math.max(6, Math.round(g / 2))}px}.fg .gi{display:block;padding:0;border:0;background:var(--card);border-radius:var(--r);overflow:hidden;aspect-ratio:4/3;cursor:zoom-in}.fg .gi:first-child{grid-column:span 2;grid-row:span 2;aspect-ratio:auto}.fg .gi img{transition:transform ${ms(610)} cubic-bezier(.22,1,.36,1)}.fg .gi:hover img{transform:scale(1.04)}
.fba{position:relative;overflow:hidden;border-radius:var(--r);background:var(--card);aspect-ratio:16/10;touch-action:pan-y}.fba>div{position:absolute;inset:0}.fba .bB{clip-path:inset(0 calc(100% - var(--at,50%)) 0 0)}
.fba .bl{position:absolute;top:0;bottom:0;left:var(--at,50%);width:2px;margin-left:-1px;background:#fff;pointer-events:none;box-shadow:0 0 10px rgba(0,0,0,.4)}.fba .bl::after{content:'';position:absolute;top:50%;left:50%;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M9 6l-6 6 6 6M15 6l6 6-6 6'/%3E%3C/svg%3E") center/22px no-repeat;box-shadow:0 4px 14px rgba(0,0,0,.35)}
.fba .t1,.fba .t2{position:absolute;bottom:12px;padding:4px 10px;border-radius:99px;background:rgba(10,10,12,.62);color:#fff;font-size:12px;pointer-events:none}.fba .t1{left:12px}.fba .t2{right:12px}
.fba input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0!important;cursor:ew-resize}.fba:has(input:focus-visible){outline:2px solid var(--ac);outline-offset:3px}
.ftb [role=tablist]{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid color-mix(in srgb,var(--tx) 16%,transparent)}
.ftb [role=tab]{flex:none;min-height:44px;padding:0 16px;margin-bottom:-1px;border:0;border-bottom:2px solid transparent;background:none;color:var(--mu);cursor:pointer;transition:color .2s,border-color .2s;${typeCss('button', T.button, custom)}}.ftb [role=tab]:hover{color:var(--tx)}.ftb [role=tab][aria-selected=true]{color:var(--tx);border-bottom-color:var(--ac)}
.ftb [role=tabpanel]{padding:18px 0 4px}.ftb [role=tabpanel] p{margin:0;white-space:pre-line;max-width:62ch}
.lb .lp,.lb .ln{top:calc(50% - 22px)}.lb .lp{left:16px}.lb .ln{right:16px}.lb .lx{top:16px;right:16px}
figure{position:relative;margin:0}
${F}{border-radius:var(--r);overflow:hidden;background:var(--card);${border}${shadow ? `box-shadow:${shadow};` : ''}transition:transform ${ms(420)} cubic-bezier(.22,1,.36,1),box-shadow ${ms(420)},opacity ${ms(700)},filter ${ms(700)};cursor:${c.lightbox ? 'zoom-in' : 'default'}}
.fsh .sh,.fsh>svg{display:block;width:100%;height:100%;box-sizing:border-box;background:var(--ac)}.fsh>svg{background:none;overflow:visible}.fsh polygon{fill:var(--ac);vector-effect:non-scaling-stroke;stroke-linejoin:round}.fsh[data-sh=circle] .sh{border-radius:50%}.ft{text-align:left}.ft>div{white-space:pre-line}.ft .h1{${typeCss('title', T.title, custom, 0.75)}}.ft .h2{${typeCss('title', T.title, custom, 0.45)}}.ft .lead{display:block}
figure .m{display:block;position:relative;overflow:hidden}figure .m>img,figure .m>video{display:block;width:100%;height:auto;object-position:var(--fx,50%) var(--fy,50%);transform-origin:var(--fx,50%) var(--fy,50%);transform:translateY(var(--py,0px)) scale(calc(${(1 + 0.16 * k).toFixed(3)} * var(--hz,1) * var(--zm,1)));transition:transform ${ms(610)} cubic-bezier(.22,1,.36,1)}
figcaption{padding:${c.cpad}px ${c.cpad + 2}px;display:${c.captions || c.meta ? 'flex' : 'none'};flex-direction:column;gap:2px;text-align:left}
figcaption b{display:${c.captions ? 'block' : 'none'};${typeCss('caption', T.caption, custom)}}figcaption span{color:var(--mu);font-size:13px;display:${c.meta ? 'block' : 'none'}}
${capCss}
.wv{cursor:pointer;touch-action:pan-y}.wv::after{content:'';position:absolute;top:0;bottom:0;left:0;width:var(--p,0%);background:color-mix(in srgb,var(--ac) 24%,transparent);pointer-events:none;z-index:2}
.wf{display:block;width:100%;aspect-ratio:2/1;background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--tx) 45%,transparent) 0 2px,transparent 2px 6px);-webkit-mask:linear-gradient(transparent 18%,#000 34%,#000 66%,transparent 82%);mask:linear-gradient(transparent 18%,#000 34%,#000 66%,transparent 82%)}
.wf.al{aspect-ratio:1;-webkit-mask:none;mask:none;background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--ac) 70%,transparent),transparent 60%),linear-gradient(135deg,var(--card),color-mix(in srgb,var(--ac) 35%,var(--card)))}
.ph{position:absolute;top:0;bottom:0;left:var(--p,0%);z-index:3;width:2px;margin-left:-1px;background:var(--ac);cursor:ew-resize;touch-action:none;opacity:0;transition:opacity .2s}
.ph::before{content:'';position:absolute;top:0;bottom:0;left:-10px;right:-10px}.ph b{position:absolute;top:8px;left:50%;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--ac);box-shadow:0 0 0 4px color-mix(in srgb,var(--ac) 30%,transparent)}
figure:hover .ph,figure.st .ph{opacity:1}
.vol{position:absolute;top:8px;left:8px;z-index:4;display:flex;align-items:center;gap:6px;padding:5px 10px;border-radius:99px;background:rgba(10,10,12,.6);color:#fff;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0;transition:opacity .2s;cursor:default}
figure:hover .vol,figure.on .vol{opacity:1}.vol input{width:64px;margin:0;accent-color:var(--ac);cursor:pointer}
.alc{position:absolute;left:12px;bottom:12px;z-index:4;display:flex;align-items:center;gap:6px}
.alc button{border:0;cursor:pointer;display:grid;place-items:center;border-radius:50%;transition:transform .2s,opacity .2s}.alc button:hover{transform:scale(1.08)}
.pl{width:48px;height:48px;background:var(--ac);color:var(--bg);box-shadow:0 10px 26px -10px rgba(0,0,0,.6)}
.pl::before{content:'';margin-left:4px;border-style:solid;border-width:9px 0 9px 14px;border-color:transparent transparent transparent currentColor}
figure.on .pl::before{margin:0;width:14px;height:16px;border:0;border-left:5px solid;border-right:5px solid;box-sizing:border-box}
.pv,.nx{width:32px;height:32px;background:rgba(10,10,12,.6);color:#fff;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);opacity:0}
figure:hover .pv,figure:hover .nx,figure.on .pv,figure.on .nx{opacity:1}figure[data-embed]:not(.multi) .pv,figure[data-embed]:not(.multi) .nx,figure:not(.multi) .pv,figure:not(.multi) .nx{display:none}
.pv::before,.nx::before{content:'';border-style:solid;border-width:5px 0 5px 8px;border-color:transparent transparent transparent currentColor}.pv::before{transform:scaleX(-1)}
.emb iframe{display:block;width:100%;height:352px;border:0;background:var(--card)}figure.emb-on .alc,figure.emb-on .vol{display:none}
.na .wv::before{content:'';position:absolute;left:50%;top:50%;z-index:4;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:var(--ac) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 7v10l8-5z' fill='%23000'/%3E%3C/svg%3E") center/26px no-repeat;opacity:.92}
@media (hover:none){.ph,.pv,.nx{opacity:1}figure:not(.on) .vol{opacity:0;pointer-events:none}}
figure>audio[controls]{display:block;width:calc(100% - 16px);margin:8px;position:relative;z-index:3}figure>audio:not([controls]){display:none}
${used.map(lay).join('\n')}
${fillCss}
${ratio}
${enter ? `.js figure:not(.in){${enter}}` : ''}
${hover}
.ofc .m>img,.ofc .m>video{object-fit:contain!important}.ofv .m>img,.ofv .m>video{object-fit:cover!important}
.rp{position:absolute;z-index:3;border-radius:50%;background:color-mix(in srgb,var(--ac) 45%,transparent);transform:scale(0);animation:rp ${ms(650)} ease-out forwards;pointer-events:none}
@keyframes rp{to{transform:scale(1);opacity:0}}
.pop{animation:pop ${ms(380)} cubic-bezier(.34,1.56,.64,1)}@keyframes pop{40%{transform:scale(.95)}}
.lb{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:4vw;background:color-mix(in srgb,${c.bg.c1} 90%,transparent);backdrop-filter:blur(13px);animation:lb .3s ease}
.lb img,.lb video{max-width:100%;max-height:88vh;border-radius:var(--r)}@keyframes lb{from{opacity:0}}
footer{padding:34px ${PAD} 55px;color:var(--mu);font-size:13px;text-align:${c.align};max-width:${c.maxw}px;margin:0 auto;width:100%}
.empty{padding:34px 0;color:var(--mu)}.ed-only{display:none!important}.ed .ed-only{display:block!important}
@media (min-width:641px){.hide-dt{display:none!important}}
@media (max-width:640px){.hide-ph{display:none!important}${used.map(phoneLay).join('')}.vol input{width:52px}.pl{width:42px;height:42px}.emb iframe{height:152px}.lf,.fs:not(.php){height:auto!important;display:flex;flex-direction:column;gap:${g}px}.lf>figure,.fs:not(.php)>figure{position:relative;left:auto;top:auto;width:100%}.fs:not(.php)>.fsh{width:calc(var(--w)*100%)}.fs.full>figure{order:var(--o,0)}.fs.full:not(.php)>.fb{width:auto;min-width:50%;align-self:flex-start}.fs.full .ft>div,.fs.full .fb a{font-size:var(--pf)}.fs.full.php>figure{left:calc(${PAD} + var(--qx)*100cqw);top:calc(var(--qy)*100cqw);width:calc(var(--qw)*100cqw)}.fs.full{min-height:0}.nav{gap:13px}.nav .lo{font-size:17px}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.js figure:not(.in){opacity:1;transform:none;filter:none}}
${ownCss(c, custom)}`;
}

const VOL = (v) => `<label class="vol" title="Volume"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg><input type="range" min="0" max="1" step="0.05" value="${v}" aria-label="Volume"></label>`;

// items: every piece the site may show, [{ id, kind, name, src, poster, meta }], in library order.
// bgSrc: URL of the background image/video.
export function siteBody(c, items, bgSrc = '') {
  const byId = new Map(items.map((x) => [x.id, x]));
  for (const a of c.albums || []) {
    const cover = a.cover && byId.get(a.cover);
    const tracks = (a.tracks || []).map((id) => byId.get(id)).filter((x) => x && x.kind === 'audio' && x.src).map((x) => ({ src: x.src, name: plain(x.name).replace(/\.[a-z0-9]{2,5}$/i, '') }));
    byId.set(a.id, { id: a.id, kind: 'album', name: a.name || 'Album', poster: cover ? cover.src || cover.poster : '', tracks, embed: embedUrl(a.embed), meta: tracks.length ? tracks.length + (tracks.length === 1 ? ' track' : ' tracks') : '' });
  }
  const allIds = [...items.map((x) => x.id), ...(c.albums || []).map((a) => a.id)];
  const slugs = pageSlugs(c.pages);
  const al = (b) => (b.align ? ` al-${b.align}` : '');
  const card = (it, i, L, did, pos) => {
    const cd = (c.cards || {})[it.id] || {};
    const span = cd.span || (L === 'bento' ? BENTO[i % BENTO.length] : '11');
    const name = cd.name != null && cd.name !== '' ? cd.name : it.name;
    let style = `--d:${Math.min(i, 12) * 60}ms`;
    if (cd.fx != null) style += `;--fx:${clamp(cd.fx, 0, 100)}%`;
    if (cd.fy != null) style += `;--fy:${clamp(cd.fy, 0, 100)}%`;
    if (cd.zoom && cd.zoom !== 1) style += `;--zm:${clamp(cd.zoom, 1, 3)}`;
    const ofc = cd.fit === 'contain' ? ' ofc' : cd.fit === 'cover' ? ' ofv' : '';
    if (pos) style += `;--x:${pos.x};--y:${pos.y};--w:${pos.w}`;
    let m;
    if (it.kind === 'video') {
      const attrs = c.video === 'controls' ? 'controls playsinline preload="metadata"' : c.video === 'auto' ? 'autoplay muted loop playsinline' : 'muted loop playsinline preload="metadata"';
      m = it.src ? `<span class="m"><video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ''} ${attrs}></video></span>` : `<span class="m"><img src="${esc(it.poster)}" alt="${esc(plain(name))}"></span>`;
    } else if (it.kind === 'audio') {
      const vol = cd.vol != null ? cd.vol : 1;
      const art = it.poster ? `<img src="${esc(it.poster)}" alt="">` : '<i class="wf"></i>';
      m = !it.src ? `<span class="m">${art}</span>` : c.audio === 'native' ? `<span class="m">${art}</span><audio src="${esc(it.src)}" controls preload="none" data-vol="${vol}"></audio>`
        : `<span class="m wv">${art}<i class="ph"><b></b></i></span><audio src="${esc(it.src)}" preload="metadata" data-vol="${vol}"></audio>${VOL(vol)}`;
    } else if (it.kind === 'album') {
      const vol = cd.vol != null ? cd.vol : 1;
      const art = it.poster ? `<img src="${esc(it.poster)}" alt="${esc(plain(name))}">` : '<i class="wf al"></i>';
      const tr = it.tracks || [];
      if (!tr.length && it.embed && !it.poster) m = `<span class="m emb"><iframe src="${esc(it.embed)}" loading="lazy" title="${esc(plain(name))}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe></span>`;
      else m = `<span class="m wv">${art}${tr.length ? '<i class="ph"><b></b></i>' : ''}<span class="alc"><button class="pv" aria-label="Previous"></button><button class="pl" aria-label="Play"></button><button class="nx" aria-label="Next"></button></span></span>${tr.map((x, j) => `<audio data-i="${j}" data-n="${esc(x.name)}" src="${esc(x.src)}" preload="none" data-vol="${vol}"></audio>`).join('')}${tr.length ? VOL(vol) : ''}`;
    } else m = `<span class="m"><img src="${esc(it.src || it.poster)}" alt="${esc(plain(name))}" loading="lazy"></span>`;
    if (pos && pos.rt) style += `;--rt:${pos.rt}deg`;
    if (pos && pos.op != null && pos.op !== 1) style += `;--op:${pos.op}`;
    if (pos && pos.z) style += `;z-index:${pos.z}`;
    const emb = it.kind === 'album' && it.embed && (it.poster || (it.tracks || []).length) ? ` data-embed="${esc(it.embed)}"` : '';
    return `<figure data-id="${esc(did || it.id)}" data-f="${esc(it.id)}" data-k="${it.kind}"${emb}${(span !== '11' && !pos) || ofc ? ` class="${(span !== '11' && !pos ? 's' + span : '') + ofc}"` : ''} style="${style}">${m}<figcaption><b>${fmt(name)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}</figcaption></figure>`;
  };
  const block = (b) => {
    const st = [b.t === 'spacer' ? `--h:${clamp(b.h || 55, 4, 400)}px` : '', b.pt != null ? `padding-top:${b.pt}px` : '', b.pb != null ? `padding-bottom:${b.pb}px` : '', b.bgc ? `--sbg:${b.bgc}` : ''].filter(Boolean).join(';');
    const cls = (b.vis === 'desktop' ? ' hide-ph' : b.vis === 'phone' ? ' hide-dt' : '') + (b.w === 'full' ? ' wfull' : b.w === 'narrow' ? ' wnar' : '') + (b.bgc ? ' sbg' : '') + (b.lock ? ' lk' : '');
    const at = `${b.anchor ? ` id="${esc(slugify(b.anchor))}"` : ''} data-b="${esc(b.id)}"${st ? ` style="${esc(st)}"` : ''}`;
    return block1(b, at).replace(/^<([a-z]+) class="b/, `<$1 class="b${cls}`);
  };
  const block1 = (b, at) => {
    if (b.t === 'heading') { const h = 'h' + clamp(b.level || 2, 1, 3); return `<div class="b b-heading ${h}${al(b)}"${at}><${h} data-t="${esc(b.id)}">${fmt(b.text)}</${h}></div>`; }
    if (b.t === 'text') { const cl = b.style === 'lead' ? 'lead' : b.style === 'small' ? 'small' : 'txt'; return `<div class="b b-text${al(b)}"${at}><p class="${cl}" data-t="${esc(b.id)}">${fmt(b.text)}</p></div>`; }
    if (b.t === 'links') {
      const ls = (b.items || []).map((l) => ({ ...l, url: linkHref(l, c.pages, slugs) })).filter((l) => l.label && l.url && l.url !== 'mailto:');
      const look = (LOOKS.includes(b.look) && b.look !== 'outline' ? ' bl-' + b.look : '') + (b.corner === 'sharp' || b.corner === 'round' ? ' bc-' + b.corner : '');
      return `<nav class="b links${look}${al(b)}"${at}>${ls.map((l) => `<a href="${esc(l.url)}"${/^(https?:)?\/\//.test(l.url) ? ' target="_blank" rel="noopener"' : ''}>${fmt(l.label)}</a>`).join('') || '<span class="empty ed-only">Add buttons in the editor.</span>'}</nav>`;
    }
    if (b.t === 'spacer') return `<div class="b sp"${at}></div>`;
    if (b.t === 'divider') return `<div class="b dv"${at}><hr></div>`;
    if (b.t === 'free') {
      const its = b.items || [];
      // on a free canvas: the font size scales with it, phones get their own order and (once moved) positions
      const order = b.full ? [...its].sort((p, q) => (p.y || 0) - (q.y || 0) || (p.x || 0) - (q.x || 0)).map((x) => x.id) : [];
      const fullVars = (x) => {
        if (!b.full) return '';
        let o = `;--o:${order.indexOf(x.id)}`;
        if (x.k === 'text' || x.k === 'btn') {
          const px = (x.s && x.s.size) || baseSize(c, x);
          o += `;--fz:${+((px / DW) * 100).toFixed(3)};--pf:${(x.ph && x.ph.size) || phoneSize(px)}px`;
        }
        if (b.php && x.ph) o += `;--qx:${x.ph.x};--qy:${x.ph.y};--qw:${x.ph.w}`;
        return o;
      };
      const idA = (x) => (x.anchor ? ` id="${esc(slugify(x.anchor))}"` : '');
      const lk = (x) => (x.lock ? ' lk' : '');
      const pic = (id) => {
        const it = id && byId.get(id); if (!it) return '<span class="p0 ed-only">Pick a picture</span>';
        const src = it.kind === 'image' ? it.src || it.poster : it.poster || '';
        if (!src && it.kind === 'video' && it.src) return `<video src="${esc(it.src)}" muted loop playsinline preload="metadata"></video>`;
        return src ? `<img src="${esc(src)}" alt="${esc(plain(((c.cards || {})[it.id] || {}).name || it.name))}" loading="lazy" draggable="false">` : '<span class="p0"></span>';
      };
      const figs = its.map((x, i) => {
        const pos = { x: x.x != null ? x.x : 0, y: x.y != null ? x.y : 0, w: x.w || 0.4, rt: x.rt || 0, op: x.op != null ? x.op : 1, z: x.z || 0 };
        const ex = (pos.rt ? `;--rt:${pos.rt}deg` : '') + (pos.op !== 1 ? `;--op:${pos.op}` : '') + (pos.z ? `;z-index:${pos.z}` : '') + fullVars(x);
        const st = `--x:${pos.x};--y:${pos.y};--w:${pos.w}${ex}`;
        const da = `${idA(x)} data-id="${esc(x.id)}" data-k="${x.k}" style="${st}"`;
        if (x.k === 'btn') {
          const href = linkHref(x.link || {}, c.pages, slugs), look = LOOKS.includes(x.look) ? x.look : 'fill';
          const cls = (look !== 'outline' ? ' bl-' + look : '') + (x.corner === 'sharp' || x.corner === 'round' ? ' bc-' + x.corner : '') + lk(x);
          return `<figure class="fb${cls}"${da}><a href="${esc(href || '#')}"${/^(https?:)?\/\//.test(href) ? ' target="_blank" rel="noopener"' : ''} data-t="${esc(b.id + ':' + x.id)}">${fmt(x.text || '')}</a></figure>`;
        }
        if (x.k === 'carousel') {
          const ids = x.fids || [], n = ids.length;
          const slides = ids.map((id, j) => `<div class="sl${j ? '' : ' on'}" role="group" aria-roledescription="slide" aria-label="${j + 1} / ${n}">${pic(id)}</div>`).join('') || `<div class="sl on">${pic(null)}</div>`;
          const ctl = n > 1 ? `<button class="cp" aria-label="Previous picture"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><button class="cn" aria-label="Next picture"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button><div class="cd">${ids.map((_, j) => `<button aria-label="Picture ${j + 1}" aria-current="${j ? 'false' : 'true'}"></button>`).join('')}</div>` : '';
          return `<figure class="fx fc${x.mode === 'fade' ? ' fade' : ''}${lk(x)}"${da} role="region" aria-roledescription="carousel" aria-label="Pictures"${x.auto ? ' data-auto="1"' : ''}><div class="cv"><div class="ct">${slides}</div></div>${ctl}</figure>`;
        }
        if (x.k === 'hero') return `<figure class="fx fg${lk(x)}"${da}><div class="gg">${(x.fids || []).map((id, j) => `<button class="gi" data-i="${j}" aria-label="Open picture ${j + 1}">${pic(id)}</button>`).join('') || pic(null)}</div></figure>`;
        if (x.k === 'ba') return `<figure class="fx fba${lk(x)}"${da}><div class="bA">${pic(x.b)}</div><div class="bB">${pic(x.a)}</div><i class="bl" aria-hidden="true"></i><span class="t1">${esc(x.la || 'Before')}</span><span class="t2">${esc(x.lb || 'After')}</span><input type="range" min="0" max="100" value="50" aria-label="${esc((x.la || 'Before') + ' / ' + (x.lb || 'After'))}"></figure>`;
        if (x.k === 'tabs') {
          const tb = x.tabs && x.tabs.length ? x.tabs : [{ label: 'Tab', text: '' }], key = esc(x.id);
          return `<figure class="fx ftb${lk(x)}"${da}><div role="tablist">${tb.map((q, j) => `<button role="tab" id="tb-${key}-${j}" aria-controls="tp-${key}-${j}" aria-selected="${j ? 'false' : 'true'}" tabindex="${j ? -1 : 0}">${fmt(q.label || '')}</button>`).join('')}</div>${tb.map((q, j) => `<div role="tabpanel" id="tp-${key}-${j}" aria-labelledby="tb-${key}-${j}"${j ? ' hidden' : ''}><p>${fmt(q.text || '')}</p></div>`).join('')}</figure>`;
        }
        if (x.k === 'shape') {
          const sh = SHAPES.includes(x.shape) ? x.shape : 'square';
          const h = shapeLocked(sh) ? pos.w : x.h || pos.w;
          const inner = sh === 'triangle' ? '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="50,0 100,100 0,100"/></svg>' : '<i class="sh"></i>';
          return `<figure class="fsh${lk(x)}" data-id="${esc(x.id)}" data-k="shape" data-sh="${sh}" aria-hidden="true" style="--x:${pos.x};--y:${pos.y};--w:${pos.w};aspect-ratio:${+pos.w.toFixed(4)}/${+h.toFixed(4)}${ex}">${inner}</figure>`;
        }
        if (x.k === 'text') return `<figure class="ft${lk(x)}"${idA(x)} data-id="${esc(x.id)}" data-k="text" style="${st}"><div class="${x.role === 'h1' || x.role === 'h2' ? x.role : x.role === 'lead' ? 'lead' : 'txt'}" data-t="${esc(b.id + ':' + x.id)}">${fmt(x.text)}</div></figure>`;
        const it = byId.get(x.fid);
        return it ? card(it, i, 'free', x.id, pos).replace(/style="([^"]*)"/, (m0, s0) => `style="${s0}${fullVars(x)}"`) : '';
      });
      return `<section class="b fs${b.full ? ' full' : ''}${b.full && b.php ? ' php' : ''}"${at}>${figs.join('')}</section>`;
    }
    if (b.t === 'gallery') {
      const L = b.layout || c.layout;
      const list = (b.files == null ? allIds : b.files).map((id) => byId.get(id)).filter(Boolean);
      const cardsOf = list.map((it, i) => {
        if (L !== 'free') return card(it, i, L);
        const cd = (c.cards || {})[it.id] || {};
        return card(it, i, L, null, { x: cd.x != null ? cd.x : (i % 3) * 0.34, y: cd.y != null ? cd.y : Math.floor(i / 3) * 0.3, w: cd.w || 0.32 });
      });
      let figs = cardsOf;
      if (L === 'golden') { figs = []; for (let i = 0; i < cardsOf.length; i += 5) figs.push(`<div class="gb${(i / 5) % 2 ? ' r' : ''}">${cardsOf.slice(i, i + 5).join('')}</div>`); }
      return `<section class="b gal L-${L}${L === 'free' ? ' lf' : ''}"${at}>${figs.join('') || '<p class="empty ed-only">No pieces in this gallery yet.</p>'}</section>`;
    }
    return '';
  };
  const bg = c.bg.type === 'image' && bgSrc ? `<div class="bgl" aria-hidden="true" style="--bgi:url('${esc(bgSrc)}')"></div>`
    : c.bg.type === 'video' && bgSrc ? `<div class="bgl" aria-hidden="true"><video src="${esc(bgSrc)}" autoplay muted loop playsinline></video></div>` : '';
  const nav = c.nav && c.nav.on ? `<header class="nav"><div class="ni">${c.nav.logo && c.nav.style !== 'center' ? `<a class="lo" href="#/">${fmt(c.title)}</a>` : ''}${c.pages.length > 1 ? `<nav class="nl">${c.pages.map((p, i) => `<a href="#/${slugs[i]}" data-p="${esc(p.id)}"${i === 0 ? ' class="on"' : ''}>${esc(pageLabel(p, i))}</a>`).join('')}</nav>` : ''}</div></header>` : '';
  const pages = c.pages.map((p, i) => `<main class="pg" data-p="${esc(p.id)}" data-s="${slugs[i]}"${i ? ' hidden' : ''}>${p.blocks.filter((b) => !b.hide).map(block).join('')}</main>`).join('');
  return `${bg}${nav}${pages}<footer>© ${new Date().getFullYear()} ${esc(plain(c.title))}</footer>`;
}

export const runtimeCfg = (c) => ({ hover: c.hover, click: c.click, lightbox: c.lightbox, video: c.video, parallax: c.parallax || 0, gap: c.gap });

// The page's own script, written as a plain function and shipped as its source text.
// Pages (#/slug), entrance on scroll, tilt, ripple/pop, lightbox, video hover-play,
// audio player, parallax, free-section height. In the editor it also takes live
// updates and adds the editing tools (blocks, inline text, delete, resize, drag,
// grid overlay) that never reach exports.
function runtime() {
  var d = document, de = d.documentElement; de.classList.add('js');
  var cfg = window.__S || {}, ui = {}, io = null, ticking = false, cur = null, lastSel = null, editing = null, dragNow = false, lastType = 0, tap = null, timers = [];
  var DW = 1170, phoneNow = function () { return matchMedia('(max-width:640px)').matches; };
  var all = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var page = function () { return d.querySelector('.pg:not([hidden])') || d.querySelector('.pg'); };
  var figs = function () { return all('.gal figure,.fs figure'); };
  var post = function (m) { if (parent !== window) parent.postMessage(m, '*'); };
  function reveal(keep) {
    if (io) io.disconnect();
    var fs = figs();
    if (keep || !('IntersectionObserver' in window)) { fs.forEach(function (f) { f.classList.add('in'); }); return; }
    fs.forEach(function (f) { f.classList.remove('in'); });
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var f = e.target; setTimeout(function () { f.classList.add('in'); }, parseInt(getComputedStyle(f).getPropertyValue('--d')) || 0); io.unobserve(f); } }); }, { threshold: 0.08 });
    fs.forEach(function (f) { io.observe(f); });
  }
  function show(id, top) {
    var ps = all('.pg'); if (!ps.length) return;
    var p = ps.filter(function (x) { return x.dataset.p === id; })[0] || ps[0];
    var changed = cur !== p.dataset.p; cur = p.dataset.p;
    ps.forEach(function (x) { x.hidden = x !== p; });
    all('.nl a').forEach(function (a) { a.classList.toggle('on', a.dataset.p === cur); });
    if (changed && top) scrollTo(0, 0);
    freeHeight(); overlay(); scroll();
  }
  function go(s) {
    var parts = String(s).split('/'), ps = parts[0], el = parts[1] || '';
    var p = all('.pg').filter(function (x) { return x.dataset.s === ps; })[0];
    if (!p && s) { if (!el && focusOn(ps)) return true; return false; } // an ordinary #anchor
    show(p ? p.dataset.p : null, !el);
    if (ui.edit) post({ lectorSiteEd: 'page', id: cur });
    if (el) setTimeout(function () { focusOn(el); }, 30);
    return true;
  }
  // scroll to an element on the page shown, focus it (or its first link) and mark it for a moment
  function focusOn(id) {
    var pg = all('.pg').filter(function (x) { return !x.hidden; })[0] || d;
    var t = pg.querySelector('[id="' + id.replace(/"/g, '') + '"]'); if (!t) return false;
    var real = function (x) { return x.offsetParent !== null && !(x.closest && x.closest('.ed-k,.ed-b,.ed-rs,.ed-only,[class*="ed-"]')); };
    var f = t.matches('a,button,input,textarea,select') && real(t) ? t : [].filter.call(t.querySelectorAll('a,button,input,textarea,select'), real)[0];
    if (!f) { f = t; if (!t.hasAttribute('tabindex')) t.setAttribute('tabindex', '-1'); }
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
    try { f.focus({ preventScroll: true }); } catch { f.focus(); }
    t.classList.add('arrived'); setTimeout(function () { t.classList.remove('arrived'); }, 1600);
    return true;
  }
  function route() { go(decodeURIComponent(location.hash.replace(/^#\/?/, ''))); }
  // page links; inside the editor's preview nothing navigates away
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href');
    if (h.charAt(0) === '#') {
      var s = decodeURIComponent(h.replace(/^#\/?/, ''));
      // in the editor only the menu changes pages; a button there is for selecting
      if (ui.edit && a.closest('.links,.fs')) { e.preventDefault(); return; }
      if (location.protocol === 'about:' || ui.edit) { e.preventDefault(); go(s); }
    } else if (ui.edit) e.preventDefault();
  });
  function freeHeight() {
    all('.lf,.fs').forEach(function (m) {
      if (phoneNow() && !m.classList.contains('php')) { m.style.height = ''; return; }
      var h = 0; all(':scope>figure', m).forEach(function (f) { h = Math.max(h, f.offsetTop + f.offsetHeight); });
      // in the editor a free page keeps room below its last element, to draw something new there
      m.style.height = Math.max(120, h + (ui.edit && m.classList.contains('full') ? 260 : 34)) + 'px';
    });
  }
  function scroll() {
    ticking = false;
    var k = cfg.parallax || 0, vh = innerHeight;
    figs().forEach(function (f) {
      if (!k || f.dataset.k === 'audio' || f.dataset.k === 'text' || f.dataset.k === 'shape') { f.style.removeProperty('--py'); return; }
      var r = f.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      f.style.setProperty('--py', (-((r.top + r.height / 2 - vh / 2) / vh) * 60 * k).toFixed(1) + 'px');
    });
    var b = d.querySelector('.bgl'); if (b) b.style.transform = k ? 'translateY(' + (-scrollY * 0.15 * k).toFixed(1) + 'px)' : '';
  }
  // ---- editor only ----
  var SV = function (p) { return '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></svg>'; };
  var IC = { x: SV('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'), s: SV('M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7'), up: SV('M12 19V5M5 12l7-7 7 7'), dn: SV('M12 5v14M19 12l-7 7-7-7'), dup: SV('M8 8h12v12H8zM4 16V4h12'), mv: SV('M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20') };
  var EDCSS = '.ed .b{outline:1px solid transparent;outline-offset:4px;transition:outline-color .12s,opacity .15s}.ed .b:not(.lk){cursor:grab}.ed .b:hover{outline-color:rgba(139,92,246,.6)}.ed .b.sel{outline:2px solid #8b5cf6;outline-offset:-2px}.ed .b.lk{cursor:default}.ed [data-t]{outline:none;border-radius:4px}.ed [data-t][contenteditable=true]{cursor:text;box-shadow:0 0 0 2px #7c3aed;background:rgba(124,58,237,.07)}'
    + '.ed .ed-dragging{opacity:.35}.ed-drop{position:fixed;height:3px;border-radius:2px;background:#7c3aed;box-shadow:0 0 0 3px rgba(124,58,237,.22);z-index:9;pointer-events:none}.ed figure.isel{outline:2px solid #7c3aed!important;outline-offset:3px}.ed-guide{position:absolute;top:0;bottom:0;width:0;border-left:1px dashed #ef4444;z-index:6;pointer-events:none}'
    + '.ed-k{position:absolute;top:-38px;left:0;right:0;z-index:7;display:none;justify-content:space-between;align-items:center;gap:4px;pointer-events:none}.ed .b.sel>.ed-k{display:flex}.ed-k>*{pointer-events:auto}.ed-k .ed-lb{font:600 11px/1 system-ui,sans-serif;color:#fff;background:#7c3aed;padding:5px 8px;border-radius:6px;letter-spacing:0;text-transform:none}.ed-k span{display:flex;gap:4px}'
    + '.ed-k button,.ed-b button{width:30px;height:30px;border-radius:9px;border:1px solid rgba(255,255,255,.18);background:rgba(17,17,20,.86);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);transition:background-color .15s;padding:0}.ed-k .x:hover,.ed-b .x:hover{background:#ef4444}.ed-k button:hover,.ed-b .s:hover{background:#7c3aed}'
    + '.ed .gal figure,.ed .fs figure{outline:1px dashed transparent;outline-offset:2px}.ed .gal figure:hover,.ed .fs figure:hover{outline-color:rgba(127,127,140,.7)}.ed-b{position:absolute;top:8px;right:8px;z-index:5;display:flex;gap:5px;opacity:0;transform:translateY(-4px);transition:opacity .15s,transform .15s}.ed figure:hover>.ed-b{opacity:1;transform:none}.ft>.ed-b{top:-36px;right:0}'
    + '.ed-rs{position:absolute;right:4px;bottom:4px;z-index:5;width:18px;height:18px;border-right:3px solid #fff;border-bottom:3px solid #fff;border-radius:0 0 6px 0;cursor:nwse-resize;opacity:0;filter:drop-shadow(0 0 2px rgba(0,0,0,.8))}.ed figure:hover>.ed-rs{opacity:1}.ft>.ed-rs{border-color:#7c3aed;filter:none}'
    + '.ed .lf>figure,.ed .fs>figure{cursor:move;touch-action:none}.ed .fs.full>figure:not(.isel){touch-action:pan-y}.ed.tool-draw,.ed.tool-draw *,.ed.tool-hand,.ed.tool-hand *{touch-action:none!important}.ed .fs>figure [data-t]:not([contenteditable=true]){cursor:move}'
    + '.ed-hguide{position:absolute;left:0;right:0;height:0;border-top:1px dashed #ef4444;z-index:6;pointer-events:none}.ed-draw{position:fixed;z-index:9;border:1.5px solid #7c3aed;background:rgba(124,58,237,.1);border-radius:4px;pointer-events:none}'
    + '.ed.tool-draw,.ed.tool-draw .b,.ed.tool-draw figure,.ed.tool-draw [data-t]{cursor:crosshair!important}.ed.tool-hand,.ed.tool-hand *{cursor:grab!important}.ed.panning,.ed.panning *{cursor:grabbing!important;user-select:none}'
    + '.ed-sb{position:absolute;left:0;bottom:100%;margin-bottom:8px;z-index:8;display:flex;gap:2px;padding:3px;border-radius:11px;background:rgba(17,17,20,.94);box-shadow:0 8px 24px -8px rgba(0,0,0,.6);transform-origin:0 100%}.ed-sb button{width:32px;height:32px;border:0;border-radius:8px;background:none;color:#fff;display:grid;place-items:center;cursor:pointer;padding:0}.ed-sb button:hover{background:#7c3aed}.ed-sb .x:hover{background:#ef4444}.ed-sb [aria-pressed=true]{background:#7c3aed}'
    + '.ed-rw{position:absolute;top:50%;right:-7px;z-index:5;width:10px;height:28px;margin-top:-14px;border-radius:5px;background:#fff;border:2px solid #7c3aed;cursor:ew-resize;opacity:0}.ed figure:hover>.ed-rw,.ed figure.isel>.ed-rw,.ed figure.isel>.ed-rs{opacity:1}.ed figure.lk>.ed-rs,.ed figure.lk>.ed-rw{display:none}.ed .fs.full{outline:1px dashed rgba(127,127,140,.28);outline-offset:-1px}'
    + '.ed .fba:not(.isel) input{pointer-events:none}.ed .fg .gi{cursor:inherit}.ed .fs.full>.ed-k{display:none!important}.ed .b.fs.full,.ed .b.fs.full:hover,.ed .b.fs.full.sel{outline:1px dashed rgba(127,127,140,.28);outline-offset:-1px;cursor:default}'
    + '.ed-grid{position:fixed;top:0;bottom:0;z-index:4;pointer-events:none;display:grid}.ed-grid i{background:rgba(239,68,68,.08);border-left:1px solid rgba(239,68,68,.35);border-right:1px solid rgba(239,68,68,.35)}.ed-gs{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;overflow:visible}.ed-gs path,.ed-gs rect{fill:none;stroke:#ef4444;vector-effect:non-scaling-stroke}.ed-gs path{stroke-width:2}.ed-gs rect{stroke-width:1;stroke-dasharray:4 4}';
  var boxOf = function (f) { return f.closest('.b'); };
  // a free canvas on a phone gets its own positions the first time something on it is moved:
  // where the stacked phone layout put each element
  function phoneInit(m, W, pl) {
    var list = [];
    all(':scope>figure', m).forEach(function (o) {
      var p = { id: o.dataset.id, x: +Math.max(0, (o.offsetLeft - pl) / W).toFixed(4), y: +(o.offsetTop / W).toFixed(4), w: +Math.min(1, o.offsetWidth / W).toFixed(4) };
      o.style.setProperty('--qx', p.x); o.style.setProperty('--qy', p.y); o.style.setProperty('--qw', p.w); list.push(p);
    });
    m.classList.add('php'); freeHeight();
    return { lectorSiteEd: 'phoneinit', bid: m.dataset.b, items: list };
  }
  function drag(f, rs, rw) {
    var m = boxOf(f);
    f.addEventListener('pointerdown', function (e) {
      if (!ui.edit || e.button !== 0 || (ui.tool && ui.tool !== 'select') || e.target.closest('.ed-b button,.ed-sb,.ph,.vol,.alc,audio,.cp,.cn,.cd,input,[role=tab]') || (editing && f.contains(editing)) || m.classList.contains('lk') || f.classList.contains('lk')) return;
      var phone = phoneNow();
      if (phone && !m.classList.contains('full')) return;
      // by finger, tap first and then drag: an element that isn't selected lets the page scroll
      if (e.pointerType === 'touch' && m.classList.contains('full') && !f.classList.contains('isel')) return;
      var cs = getComputedStyle(m), W = m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), pl = parseFloat(cs.paddingLeft), sx = e.clientX, sy = e.clientY;
      // sent when the drag ends: a new page body during the drag would lose the element being dragged
      var init = phone && !m.classList.contains('php') ? phoneInit(m, W, pl) : null;
      var V = phone ? { x: '--qx', y: '--qy', w: '--qw' } : { x: '--x', y: '--y', w: '--w' };
      var get = function (o, k) { return parseFloat(o.style.getPropertyValue(V[k])) || 0; };
      var resize = e.target === rs ? 'corner' : rw && e.target === rw ? 'side' : '';
      var x0 = get(f, 'x'), y0 = get(f, 'y'), w0 = get(f, 'w') || 0.3;
      var snap = function (v) { if (!ui.grid) return v; var u = 1 / (ui.cols || 12); return Math.round(v / u) * u; };
      var moved = false, nx = x0, ny = y0, nw = w0, gx = null, gy = null;
      var shp = f.dataset.k === 'shape' ? (f.dataset.sh === 'square' || f.dataset.sh === 'circle' ? 'lock' : 'free') : '', h0 = f.offsetHeight / W, nh = h0;
      // text and buttons on a free page: the corner scales the words with the box
      var tx = m.classList.contains('full') && (f.dataset.k === 'text' || f.dataset.k === 'btn') ? f.querySelector('[data-t]') : null;
      var fpx0 = tx ? parseFloat(getComputedStyle(tx).fontSize) : 0, fpx = fpx0;
      // what can be lined up with: the canvas' edges and centre, and every other element's edges and centre
      var tgx = [0, 0.5, 1], tgy = [0];
      all(':scope>figure', m).forEach(function (o) {
        if (o === f || o.offsetParent === null) return;
        var ox = get(o, 'x'), ow = get(o, 'w') || 0.3, oy = o.offsetTop / W, oh = o.offsetHeight / W;
        tgx.push(ox, ox + ow, ox + ow / 2); tgy.push(oy, oy + oh, oy + oh / 2);
      });
      var line = function (x, y) {
        var show = ui.guides !== false;
        if (x == null || !show) { if (gx) { gx.remove(); gx = null; } } else { if (!gx) { gx = d.createElement('i'); gx.className = 'ed-guide'; m.appendChild(gx); } gx.style.left = (pl + x * W) + 'px'; }
        if (y == null || !show) { if (gy) { gy.remove(); gy = null; } } else { if (!gy) { gy = d.createElement('i'); gy.className = 'ed-hguide'; m.appendChild(gy); } gy.style.top = (y * W) + 'px'; }
      };
      var near = function (v, size, tg) { var best = null, bd = 0.01; for (var i = 0; i < 3; i++) for (var j = 0; j < tg.length; j++) { var off = [0, size / 2, size][i], q = Math.abs(v + off - tg[j]); if (q < bd) { bd = q; best = [tg[j] - off, tg[j]]; } } return best; };
      f.setPointerCapture(e.pointerId); f.dataset.drag = 1; e.preventDefault();
      var mv = function (ev) {
        var dx = (ev.clientX - sx) / W, dy = (ev.clientY - sy) / W, free = ev.altKey || ui.snap === false;
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 3) moved = true;
        if (resize) {
          nw = Math.max(shp ? 0.02 : 0.05, Math.min(1 - x0, snap(w0 + dx)));
          if (!free && !ui.grid) { var hw = near(x0 + nw, 0, tgx); if (hw) nw = Math.max(0.02, hw[0] - x0); line(hw ? hw[1] : null, null); }
          f.style.setProperty(V.w, nw.toFixed(4));
          // shapes: free height for rectangles and triangles (Shift keeps the proportions)
          if (shp) { nh = shp === 'free' && !ev.shiftKey ? Math.max(0.02, h0 + dy) : nw * (h0 / w0); f.style.aspectRatio = nw.toFixed(4) + '/' + nh.toFixed(4); }
          if (tx && resize === 'corner') { fpx = Math.max(6, fpx0 * nw / w0); if (phone) f.style.setProperty('--pf', fpx.toFixed(1) + 'px'); else f.style.setProperty('--fz', (fpx * 100 / W).toFixed(3)); }
        } else {
          nx = Math.max(0, Math.min(1 - w0, snap(x0 + dx))); ny = Math.max(0, y0 + dy);
          var hx = null, hy = null;
          if (!free && !ui.grid) {
            var a = near(nx, w0, tgx); if (a) { nx = Math.max(0, Math.min(1 - w0, a[0])); hx = a[1]; }
            var b = near(ny, h0, tgy); if (b) { ny = Math.max(0, b[0]); hy = b[1]; }
          }
          line(moved ? hx : null, moved ? hy : null);
          f.style.setProperty(V.x, nx.toFixed(4)); f.style.setProperty(V.y, ny.toFixed(4));
        }
        freeHeight();
      };
      var up = function () {
        f.removeEventListener('pointermove', mv); f.removeEventListener('pointerup', up); f.removeEventListener('pointercancel', up); delete f.dataset.drag; line(null, null);
        // a tap or click that didn't move anything leaves the phone layout automatic
        if (!moved) { if (init) { m.classList.remove('php'); m.style.height = ''; freeHeight(); } return; }
        if (init) post(init);
        f.dataset.moved = 1;
        var mm = { lectorSiteEd: 'move', id: f.dataset.id, bid: m.dataset.b, x: +nx.toFixed(4), y: +ny.toFixed(4), w: +nw.toFixed(4) };
        if (phone) mm.ph = 1;
        if (shp && resize) mm.h = +nh.toFixed(4);
        if (tx && resize === 'corner' && Math.abs(fpx - fpx0) > 0.3) mm.fz = Math.round(phone ? fpx : fpx * DW / W);
        post(mm);
      };
      f.addEventListener('pointermove', mv); f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
    });
  }
  // ---- carousel, gallery with a big first picture, before/after, tabs ----
  function lightbox(list, i) {
    if (!list.length) return;
    var lb = d.createElement('div'); lb.className = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Picture');
    var img = d.createElement('img'); img.alt = ''; lb.appendChild(img);
    var mk = function (cls, label, path, fn) { var b = d.createElement('button'); b.className = cls; b.setAttribute('aria-label', label); b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; b.onclick = function (e) { e.stopPropagation(); fn(); }; lb.appendChild(b); return b; };
    var set = function (j) { i = (j + list.length) % list.length; img.src = list[i].src; img.alt = list[i].alt || ''; };
    var back = d.activeElement;
    var close = function () { lb.remove(); if (back && back.focus) back.focus(); };
    lb._go = function (s) { set(i + s); };
    if (list.length > 1) { mk('lp', 'Previous picture', 'M15 6l-6 6 6 6', function () { set(i - 1); }); mk('ln', 'Next picture', 'M9 6l6 6-6 6', function () { set(i + 1); }); }
    var x = mk('lx', 'Close', 'M6 6l12 12M18 6 6 18', close);
    lb.onclick = function (ev) { if (ev.target === lb) close(); };
    d.body.appendChild(lb); set(i); x.focus();
  }
  function carousel(f) {
    var sl = all('.sl', f), n = sl.length, i = 0, ct = f.querySelector('.ct'), dots = all('.cd button', f), fade = f.classList.contains('fade');
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, timer = 0;
    if (n < 2) return;
    var to = function (j) {
      i = (j + n) % n;
      sl.forEach(function (s, k) { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (b, k) { b.setAttribute('aria-current', k === i ? 'true' : 'false'); });
      if (!fade) ct.style.transform = 'translateX(' + (9 - i * 84) + '%)';
    };
    var restart = function () { clearInterval(timer); if (f.dataset.auto && !calm && !ui.edit) { timer = setInterval(function () { if (!f.matches(':hover,:focus-within') && !d.hidden) to(i + 1); }, 4500); timers.push(timer); } };
    var on = function (s, fn) { var b = f.querySelector(s); if (b) b.addEventListener('click', function (e) { e.stopPropagation(); fn(); restart(); }); };
    on('.cp', function () { to(i - 1); }); on('.cn', function () { to(i + 1); });
    dots.forEach(function (b, k) { b.addEventListener('click', function (e) { e.stopPropagation(); to(k); restart(); }); });
    var sx = null;
    f.querySelector('.cv').addEventListener('pointerdown', function (e) { if (!ui.edit) sx = e.clientX; });
    f.addEventListener('pointerup', function (e) { if (sx == null) return; var dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) { to(i + (dx < 0 ? 1 : -1)); restart(); } });
    f.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { if (ui.edit) return; e.preventDefault(); to(i + (e.key === 'ArrowLeft' ? -1 : 1)); restart(); } });
    to(0); restart();
  }
  function hero(f) {
    var bs = all('.gi', f);
    bs.forEach(function (b, k) { b.addEventListener('click', function (e) { if (ui.edit) return; e.stopPropagation(); lightbox(bs.map(function (x) { var im = x.querySelector('img'); return { src: im ? im.src : '', alt: im ? im.alt : '' }; }).filter(function (x) { return x.src; }), k); }); });
  }
  function before(f) {
    var r = f.querySelector('input'); if (!r) return;
    r.addEventListener('input', function () { f.style.setProperty('--at', r.value + '%'); });
  }
  function tabs(f) {
    var ts = all('[role=tab]', f), ps = all('[role=tabpanel]', f);
    var pick = function (k, focus) { ts.forEach(function (t, j) { t.setAttribute('aria-selected', j === k ? 'true' : 'false'); t.tabIndex = j === k ? 0 : -1; }); ps.forEach(function (p, j) { p.hidden = j !== k; }); if (focus) ts[k].focus(); freeHeight(); };
    ts.forEach(function (t, k) {
      t.addEventListener('click', function (e) { e.stopPropagation(); pick(k); });
      t.addEventListener('keydown', function (e) { var j = e.key === 'ArrowRight' ? k + 1 : e.key === 'ArrowLeft' ? k - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? ts.length - 1 : null; if (j == null) return; e.preventDefault(); e.stopPropagation(); pick((j + ts.length) % ts.length, true); });
    });
  }
  var PIECE = { carousel: carousel, hero: hero, ba: before, tabs: tabs };
  // drawing a new element with the Text, Button or Picture tool; the Hand tool moves the page
  function draw(e) {
    var p = page(), tgt = e.target, m = (tgt.closest && tgt.closest('.fs')) || (p && p.querySelector('.fs.full'));
    var host = m || p; if (!host) return;
    var r = host.getBoundingClientRect(), cs = getComputedStyle(host), pl = parseFloat(cs.paddingLeft), W = host.clientWidth - pl - parseFloat(cs.paddingRight) || 1;
    var sx = e.clientX, sy = e.clientY, box = d.createElement('i'); box.className = 'ed-draw'; d.body.appendChild(box);
    e.preventDefault();
    var mv = function (ev) { box.style.cssText = 'left:' + Math.min(sx, ev.clientX) + 'px;top:' + Math.min(sy, ev.clientY) + 'px;width:' + Math.abs(ev.clientX - sx) + 'px;height:' + Math.abs(ev.clientY - sy) + 'px'; };
    var up = function (ev) {
      d.removeEventListener('pointermove', mv, true); d.removeEventListener('pointerup', up, true); d.removeEventListener('pointercancel', up, true); box.remove();
      if (ev.type === 'pointercancel') return;
      var dw = Math.abs(ev.clientX - sx), x0 = Math.min(sx, ev.clientX), y0 = Math.min(sy, ev.clientY);
      post({ lectorSiteEd: 'draw', kind: ui.tool, bid: m ? m.dataset.b : null, x: +Math.max(0, (x0 - r.left - pl) / W).toFixed(4), y: +Math.max(0, (y0 - r.top) / W).toFixed(4), w: dw > 12 ? +(dw / W).toFixed(4) : 0, h: +(Math.abs(ev.clientY - sy) / W).toFixed(4), ph: m && m.classList.contains('php') && phoneNow() ? 1 : 0 });
    };
    d.addEventListener('pointermove', mv, true); d.addEventListener('pointerup', up, true); d.addEventListener('pointercancel', up, true);
  }
  function pan(e) {
    var sx = e.clientX, sy = e.clientY, x0 = scrollX, y0 = scrollY; e.preventDefault(); de.classList.add('panning');
    var mv = function (ev) { scrollTo(x0 - (ev.clientX - sx), y0 - (ev.clientY - sy)); };
    var up = function () { de.classList.remove('panning'); d.removeEventListener('pointermove', mv, true); d.removeEventListener('pointerup', up, true); };
    d.addEventListener('pointermove', mv, true); d.addEventListener('pointerup', up, true);
  }
  // the small bar above the selected element
  var SB = [['edit', 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4'], ['link', 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'], ['dup', 'M8 8h12v12H8zM4 16V4h12'], ['fwd', 'M12 19V5M5 12l7-7 7 7'], ['back', 'M12 5v14M19 12l-7 7-7-7'], ['lock', 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3'], ['rm', 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13']];
  function selBar(f, box) {
    var old = f.querySelector(':scope>.ed-sb');
    if (!f.classList.contains('isel')) { if (old) old.remove(); return; }
    var k = f.dataset.k, L = ui.lb || {}, key = k + (f.classList.contains('lk') ? 'L' : '');
    if (old && old.dataset.l === key) return;
    if (old) old.remove();
    var bar = d.createElement('div'); bar.className = 'ed-sb'; bar.dataset.l = key; bar.contentEditable = 'false'; bar.setAttribute('role', 'toolbar');
    SB.forEach(function (a) {
      if (a[0] === 'edit' && k !== 'text' && k !== 'btn') return;
      if (a[0] === 'link' && k !== 'btn') return;
      var b = d.createElement('button'); b.dataset.a = a[0]; b.title = L['sb_' + a[0]] || a[0]; b.setAttribute('aria-label', b.title);
      if (a[0] === 'lock') b.setAttribute('aria-pressed', f.classList.contains('lk') ? 'true' : 'false');
      if (a[0] === 'rm') b.className = 'x';
      b.innerHTML = SV(a[1]); bar.appendChild(b);
    });
    bar.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    bar.onclick = function (e) {
      e.stopPropagation(); var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'edit') { startEdit(f.querySelector('[data-t]')); return; }
      post({ lectorSiteEd: 'item', act: b.dataset.a, bid: box.dataset.b, id: f.dataset.id });
    };
    f.appendChild(bar);
  }
  // text from an edited element back to **bold** / *italic* / ==accent==
  function md(n) {
    var s = '';
    [].forEach.call(n.childNodes, function (x) {
      if (x.nodeType === 3) { s += x.nodeValue; return; }
      if (x.nodeType !== 1) return;
      var t = x.tagName, inner = md(x);
      if (t === 'STRONG' || t === 'B') s += inner ? '**' + inner + '**' : '';
      else if (t === 'EM' || t === 'I') s += inner ? '*' + inner + '*' : '';
      else if (t === 'MARK') s += inner ? '==' + inner + '==' : '';
      else if (t === 'BR') s += '\n';
      else if (t === 'DIV' || t === 'P') s += (s && s.slice(-1) !== '\n' ? '\n' : '') + inner;
      else s += inner;
    });
    return s;
  }
  function tools() {
    if (!d.getElementById('ed')) { var st = d.createElement('style'); st.id = 'ed'; st.textContent = EDCSS; d.head.appendChild(st); }
    all('.b').forEach(function (b) {
      b.classList.toggle('sel', b.dataset.b === ui.sel);
      var k = b.querySelector(':scope>.ed-k');
      if (!k) {
        k = d.createElement('div'); k.className = 'ed-k'; k.contentEditable = 'false';
        var L = ui.lb || {};
        k.innerHTML = '<b class="ed-lb"></b><span><button data-a="up" title="' + (L.up || 'Move up') + '">' + IC.up + '</button><button data-a="down" title="' + (L.down || 'Move down') + '">' + IC.dn + '</button><button data-a="dup" title="' + (L.dup || 'Duplicate') + '">' + IC.dup + '</button><button data-a="rm" class="x" title="' + (L.rm || 'Delete') + '">' + IC.x + '</button></span>';
        k.onclick = function (e) { e.stopPropagation(); var btn = e.target.closest('button'); if (btn) post({ lectorSiteEd: 'block', act: btn.dataset.a, bid: b.dataset.b }); };
        b.appendChild(k);
      }
      k.firstChild.textContent = kindName(b);
    });
    figs().forEach(function (f) { f.classList.toggle('isel', !!ui.item && f.dataset.id === ui.item); });
    figs().forEach(function (f) {
      var box = boxOf(f); if (!box) return;
      // free sections: handles to resize, and the bar above the selection
      if (box.classList.contains('fs')) {
        var ob = f.querySelector(':scope>.ed-b'); if (ob) ob.remove();
        if (!f.querySelector(':scope>.ed-rs')) {
          var rs0 = d.createElement('i'); rs0.className = 'ed-rs'; f.appendChild(rs0);
          var rw0 = null; if (f.dataset.k === 'text' || f.dataset.k === 'btn') { rw0 = d.createElement('i'); rw0.className = 'ed-rw'; f.appendChild(rw0); }
          drag(f, rs0, rw0);
        }
        selBar(f, box);
        return;
      }
      var free = box.classList.contains('lf');
      var sized = box.classList.contains('L-grid') || box.classList.contains('L-bento');
      var key = (free ? 'f' : '') + (sized ? 's' : '');
      var old = f.querySelector(':scope>.ed-b');
      if (old && old.dataset.l === key) return;
      if (old) old.remove();
      var b = d.createElement('div'); b.className = 'ed-b'; b.dataset.l = key; b.contentEditable = 'false';
      b.innerHTML = (sized ? '<button class="s" title="Size">' + IC.s + '</button>' : '') + '<button class="x" title="Remove">' + IC.x + '</button>';
      b.onclick = function (e) { e.stopPropagation(); var btn = e.target.closest('button'); if (!btn) return; post({ lectorSiteEd: btn.classList.contains('x') ? 'rm' : 'size', id: f.dataset.id, bid: box.dataset.b }); };
      f.appendChild(b);
      if (free && !f.querySelector('.ed-rs')) { var rs = d.createElement('i'); rs.className = 'ed-rs'; f.appendChild(rs); drag(f, rs); }
    });
    all('[data-t]').forEach(function (el) {
      if (el.dataset.tw) return;
      el.dataset.tw = 1;
      el.addEventListener('keydown', function (e) {
        e.stopPropagation();
        if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey && /^H[1-3]$/.test(el.tagName))) { e.preventDefault(); el.blur(); }
      });
      el.addEventListener('blur', function () {
        if (editing !== el) return;
        editing = null; el.contentEditable = 'false';
        post({ lectorSiteEd: 'text', ref: el.dataset.t, text: md(el).replace(/\u00a0/g, ' ').replace(/\n+$/, '') });
      });
    });
  }
  function kindName(b) {
    var L = ui.lb || {}, c = b.classList;
    return (c.contains('b-heading') ? L.heading : c.contains('b-text') ? L.text : c.contains('links') ? L.links : c.contains('gal') ? L.gallery : c.contains('fs') ? L.free : c.contains('sp') ? L.spacer : c.contains('dv') ? L.divider : '') || '';
  }
  // double click (double tap) puts the caret in the text, where you clicked
  function startEdit(el, x, y) {
    if (!el || editing === el || el.closest('.lk')) return;
    if (editing) editing.blur();
    editing = el; el.contentEditable = 'true'; el.spellcheck = false; el.focus();
    var r = null;
    if (x != null && d.caretRangeFromPoint) r = d.caretRangeFromPoint(x, y);
    else if (x != null && d.caretPositionFromPoint) { var cp = d.caretPositionFromPoint(x, y); if (cp) { r = d.createRange(); r.setStart(cp.offsetNode, cp.offset); } }
    if (!r || !el.contains(r.startContainer)) { r = d.createRange(); r.selectNodeContents(el); r.collapse(false); }
    var s = getSelection(); s.removeAllRanges(); s.addRange(r);
  }
  // press and drag a section to move it; on touch, hold first so scrolling still works
  function blockDrag(b, e) {
    var sx = e.clientX, sy = e.clientY, id = e.pointerId, on = false, timer = 0, line = null, before = null, touch = e.pointerType !== 'mouse' && e.pointerType !== 'pen';
    var begin = function () { on = true; dragNow = true; b.classList.add('ed-dragging'); line = d.createElement('i'); line.className = 'ed-drop'; d.body.appendChild(line); try { if (touch && navigator.vibrate) navigator.vibrate(8); } catch { /* no vibration */ } };
    var end = function () { clearTimeout(timer); d.removeEventListener('pointermove', mv, true); d.removeEventListener('pointerup', up, true); d.removeEventListener('pointercancel', end, true); if (line) line.remove(); b.classList.remove('ed-dragging'); dragNow = false; };
    var mv = function (ev) {
      if (ev.pointerId !== id) return;
      var dist = Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy);
      if (!on) { if (touch) { if (dist > 10) end(); return; } if (dist < 6) return; begin(); }
      ev.preventDefault();
      var bs = all(':scope>.b', page()).filter(function (x) { return x !== b && x.offsetParent; });
      before = null; var y = null, ref = null;
      for (var i = 0; i < bs.length; i++) { var r = bs[i].getBoundingClientRect(); if (ev.clientY < r.top + r.height / 2) { before = bs[i]; ref = r; y = r.top - 6; break; } }
      if (!before && bs.length) { ref = bs[bs.length - 1].getBoundingClientRect(); y = ref.bottom + 4; }
      if (ref) line.style.cssText = 'top:' + y + 'px;left:' + ref.left + 'px;width:' + ref.width + 'px';
      if (ev.clientY < 50) scrollBy(0, -14); else if (ev.clientY > innerHeight - 50) scrollBy(0, 14);
    };
    var up = function () { var was = on; end(); if (was) post({ lectorSiteEd: 'reorder', bid: b.dataset.b, before: before ? before.dataset.b : null }); };
    if (touch) timer = setTimeout(begin, 320);
    d.addEventListener('pointermove', mv, true); d.addEventListener('pointerup', up, true); d.addEventListener('pointercancel', end, true);
  }
  // by finger an element is selected when the finger lifts in place, so scrolling over it selects nothing
  function tapPick(e, pk) {
    var off = function () { d.removeEventListener('pointerup', up, true); d.removeEventListener('pointercancel', off, true); };
    var up = function (ev) { off(); if (Math.abs(ev.clientX - e.clientX) + Math.abs(ev.clientY - e.clientY) < 10) post(pk); };
    d.addEventListener('pointerup', up, true); d.addEventListener('pointercancel', off, true);
  }
  d.addEventListener('pointerdown', function (e) {
    if (!ui.edit || e.button !== 0) return;
    var tgt = e.target;
    if (editing && editing.contains(tgt)) return;
    if (tgt.closest('.ed-k,.ed-b,.ed-sb,.ed-rs,.ed-rw,.ph,.vol,.alc,audio,video[controls],iframe')) return;
    if (ui.tool === 'hand') { pan(e); return; }
    if (ui.tool && ui.tool !== 'select') { if (editing) editing.blur(); draw(e); return; }
    if (tgt.closest('.cp,.cn,.cd,[role=tab]')) return;
    if (editing) editing.blur();
    var b = tgt.closest('.b');
    // a free page's empty canvas is the page itself: clicking it selects nothing
    if (!b || (b.classList.contains('full') && !tgt.closest('.fs>figure'))) { post({ lectorSiteEd: 'pick', bid: null }); return; }
    var f = tgt.closest('.fs>figure');
    var pk = { lectorSiteEd: 'pick', bid: b.dataset.b, iid: f ? f.dataset.id : null };
    if (e.pointerType === 'touch' && b.classList.contains('full') && !f.classList.contains('isel')) { tapPick(e, pk); return; }
    post(pk);
    if (e.pointerType === 'mouse') e.preventDefault();
    if (b.classList.contains('lk') || b.classList.contains('full') || (tgt.closest('.lf>figure,.fs>figure') && !matchMedia('(max-width:640px)').matches)) return;
    blockDrag(b, e);
  });
  // right click (PC): select what is under the pointer and ask the editor for its menu;
  // while typing, the browser's own menu stays (spelling, copy, paste)
  d.addEventListener('contextmenu', function (e) {
    if (!ui.edit || !ui.menu || (editing && editing.contains(e.target))) return;
    e.preventDefault();
    var tgt = e.target, b = tgt.closest && tgt.closest('.b'), f = b && tgt.closest('.fs>figure');
    if (editing) editing.blur();
    post({ lectorSiteEd: 'menu', bid: b ? b.dataset.b : null, iid: f ? f.dataset.id : null, x: e.clientX, y: e.clientY });
  });
  d.addEventListener('dblclick', function (e) { if (ui.edit) { var el = e.target.closest('[data-t]'); if (el) { e.preventDefault(); startEdit(el, e.clientX, e.clientY); } } });
  d.addEventListener('pointerup', function (e) {
    if (!ui.edit || e.pointerType === 'mouse') return;
    var el = e.target.closest && e.target.closest('[data-t]'), now = Date.now();
    if (el && tap && tap.el === el && now - tap.t < 350) { tap = null; startEdit(el, e.clientX, e.clientY); return; }
    tap = el ? { el: el, t: now } : null;
  });
  d.addEventListener('touchmove', function (e) { if (dragNow) e.preventDefault(); }, { passive: false });
  function overlay() {
    all('.ed-grid,.ed-gs').forEach(function (x) { x.remove(); });
    if (!ui.grid) return;
    var p = page(); if (!p) return;
    all('.gb', p).forEach(function (b) {
      b.insertAdjacentHTML('beforeend', '<svg class="ed-gs" viewBox="0 0 13 8" preserveAspectRatio="none"' + (b.classList.contains('r') ? ' style="transform:scaleX(-1)"' : '') + '><rect x="0" y="0" width="8" height="8"/><rect x="8" y="0" width="5" height="5"/><rect x="10" y="5" width="3" height="3"/><rect x="8" y="6" width="2" height="2"/><rect x="8" y="5" width="1" height="1"/><path d="M0 8A8 8 0 0 1 8 0A5 5 0 0 1 13 5A3 3 0 0 1 10 8A2 2 0 0 1 8 6A1 1 0 0 1 9 5"/></svg>');
    });
    var m = p.querySelector('.b:not(.L-slideshow)'); if (!m) return;
    var r = m.getBoundingClientRect(), cs = getComputedStyle(m), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
    var g = d.createElement('div'); g.className = 'ed-grid';
    g.style.cssText = 'left:' + (r.left + pl) + 'px;width:' + (r.width - pl - pr) + 'px;grid-template-columns:repeat(' + (ui.cols || 12) + ',1fr);column-gap:' + (p.querySelector('.L-grid,.L-bento,.L-editorial') ? cfg.gap || 0 : 0) + 'px';
    for (var i = 0; i < (ui.cols || 12); i++) g.appendChild(d.createElement('i'));
    d.body.appendChild(g);
  }
  // ---- audio: hover to play (tap on touch), a draggable playhead, volume; albums play their tracks in order ----
  var hoverable = matchMedia('(hover:hover)').matches;
  function solo(a) { all('audio').forEach(function (x) { if (x !== a && !x.paused) x.pause(); }); }
  function audio(f) {
    var k = f.dataset.k; if (k !== 'audio' && k !== 'album') return;
    var wv = f.querySelector('.wv'), ph = f.querySelector('.ph'), vol = f.querySelector('.vol input');
    var tr = all('audio', f), i = 0, cap = f.querySelector('figcaption span');
    var a = function () { return tr[i]; };
    if (k === 'album') f.classList.toggle('multi', tr.length > 1);
    tr.forEach(function (x) { x.volume = Math.max(0, Math.min(1, parseFloat(x.dataset.vol) || 1)); if (x.controls) return;
      x.addEventListener('timeupdate', function () { if (x === a() && wv) wv.style.setProperty('--p', (x.currentTime / (x.duration || 1)) * 100 + '%'); });
      x.addEventListener('play', function () { f.classList.add('on', 'st'); f.classList.remove('na'); if (cap && x.dataset.n) cap.textContent = x.dataset.n; });
      x.addEventListener('pause', function () { f.classList.remove('on'); });
      x.addEventListener('ended', function () { if (k === 'album' && i < tr.length - 1) { i++; play(); } else { f.classList.remove('on'); if (wv) wv.style.setProperty('--p', '0%'); x.currentTime = 0; } });
    });
    function play() { var x = a(); if (!x) return; solo(x); var p = x.play(); if (p && p.catch) p.catch(function () { f.classList.add('na'); }); }
    function pause() { var x = a(); if (x) x.pause(); }
    function toggle() { var x = a(); if (x && x.paused) play(); else pause(); }
    if (vol) {
      vol.addEventListener('input', function () { tr.forEach(function (x) { x.volume = +vol.value; }); });
      vol.addEventListener('click', function (e) { e.stopPropagation(); });
    }
    var seekTo = function (cx) { var x = a(); if (!x || !wv) return; var r = wv.getBoundingClientRect(), q = Math.max(0, Math.min(1, (cx - r.left) / r.width)); wv.style.setProperty('--p', q * 100 + '%'); if (x.duration) x.currentTime = q * x.duration; f.classList.add('st'); };
    if (ph) ph.addEventListener('pointerdown', function (e) {
      e.preventDefault(); e.stopPropagation(); ph.setPointerCapture(e.pointerId); f.dataset.seek = 1;
      var mv = function (ev) { seekTo(ev.clientX); };
      var up = function () { ph.removeEventListener('pointermove', mv); ph.removeEventListener('pointerup', up); ph.removeEventListener('pointercancel', up); setTimeout(function () { delete f.dataset.seek; }, 0); };
      ph.addEventListener('pointermove', mv); ph.addEventListener('pointerup', up); ph.addEventListener('pointercancel', up);
    });
    if (k === 'audio' && tr[0] && !tr[0].controls) {
      if (hoverable) {
        f.addEventListener('mouseenter', function () { if (!f.dataset.drag) play(); });
        f.addEventListener('mouseleave', function () { pause(); });
      }
      if (wv) wv.addEventListener('click', function (e) { if (f.dataset.seek || f.dataset.moved) return; if (hoverable) { seekTo(e.clientX); if (a().paused) play(); } else toggle(); });
    }
    if (k === 'album') {
      var btn = function (s, fn) { var b = f.querySelector(s); if (b) b.addEventListener('click', function (e) { e.stopPropagation(); fn(); }); };
      btn('.pl', function () {
        var em = f.dataset.embed;
        if (em && !tr.length) { var m = f.querySelector('.m'); m.className = 'm emb'; m.innerHTML = '<iframe src="' + em + (em.indexOf('soundcloud') > 0 ? '&auto_play=true' : '') + '" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe>'; f.classList.add('emb-on'); return; }
        toggle();
      });
      btn('.nx', function () { if (!tr.length) return; pause(); a().currentTime = 0; i = (i + 1) % tr.length; play(); });
      btn('.pv', function () { if (!tr.length) return; var x = a(); if (x.currentTime > 3) { x.currentTime = 0; return; } pause(); x.currentTime = 0; i = (i - 1 + tr.length) % tr.length; play(); });
      if (wv && tr.length) wv.addEventListener('click', function (e) { if (f.dataset.seek || f.dataset.moved) return; if (f.classList.contains('st')) seekTo(e.clientX); else play(); });
    }
  }
  function wire() {
    figs().forEach(function (f) {
      if (PIECE[f.dataset.k]) { PIECE[f.dataset.k](f); return; }
      if (f.dataset.k === 'text' || f.dataset.k === 'shape' || f.dataset.k === 'btn') return;
      var v = f.querySelector('.m video');
      if (v && cfg.video === 'hover') {
        f.addEventListener('mouseenter', function () { if (cfg.video === 'hover') v.play().catch(function () {}); });
        f.addEventListener('mouseleave', function () { if (cfg.video === 'hover') v.pause(); });
      }
      audio(f);
      f.addEventListener('mousemove', function (e) { if (cfg.hover !== 'tilt' || f.dataset.drag) return; var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; f.style.transform = 'perspective(800px) rotateX(' + -y * 8 + 'deg) rotateY(' + x * 10 + 'deg)'; });
      f.addEventListener('mouseleave', function () { f.style.transform = ''; });
      f.addEventListener('click', function (e) {
        if (f.dataset.moved) { delete f.dataset.moved; return; }
        if (e.target.closest('audio,.wv,.alc,.vol,.ed-b,.ed-rs')) return;
        if (cfg.click === 'ripple') { var r = f.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, p = d.createElement('i'); p.className = 'rp'; p.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px'; f.appendChild(p); setTimeout(function () { p.remove(); }, 900); }
        if (cfg.click === 'pop') { f.classList.remove('pop'); f.getBoundingClientRect(); f.classList.add('pop'); }
        if (cfg.lightbox && f.dataset.k !== 'audio' && f.dataset.k !== 'album' && !ui.edit) { var m = f.querySelector('.m video,.m img'); if (!m) return; var lb = d.createElement('div'); lb.className = 'lb'; var c = m.cloneNode(); if (c.tagName === 'VIDEO') { c.controls = true; c.muted = false; c.autoplay = true; } lb.appendChild(c); lb.onclick = function (ev) { if (ev.target === lb) lb.remove(); }; d.body.appendChild(lb); }
      });
    });
    if (ui.edit) tools();
  }
  function fonts(list) {
    var have = all('link[data-gf]');
    have.forEach(function (l) { if (list.indexOf(l.getAttribute('href')) < 0) l.remove(); });
    list.forEach(function (h) { if (!have.some(function (l) { return l.getAttribute('href') === h; })) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.setAttribute('data-gf', ''); d.head.appendChild(l); } });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(scroll); } }, { passive: true });
  addEventListener('resize', function () { freeHeight(); overlay(); });
  addEventListener('hashchange', route);
  d.addEventListener('load', function (e) { if (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO') freeHeight(); }, true);
  d.addEventListener('loadedmetadata', function () { freeHeight(); }, true);
  d.addEventListener('keydown', function (e) {
    var lbx = d.querySelector('.lb');
    if (lbx && e.key === 'Escape') { var lx = lbx.querySelector('.lx'); if (lx) lx.click(); else lbx.remove(); }
    if (lbx && lbx._go && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); lbx._go(e.key === 'ArrowLeft' ? -1 : 1); return; }
    var k = (e.key || '').toLowerCase();
    if (!ui.edit || e.target.isContentEditable) return;
    var mod = e.ctrlKey || e.metaKey;
    if ((mod && /^[zydcvx]$/.test(k)) || /^(f2|delete|backspace|escape|enter|arrowup|arrowdown|arrowleft|arrowright|\[|\]|\{|\})$/.test(k) || (!mod && !e.altKey && /^[tirbpvh]$/.test(k))) {
      e.preventDefault(); post({ lectorSiteEd: 'key', key: e.key, ctrl: mod, shift: e.shiftKey, alt: e.altKey });
    }
  });
  function toolCls() {
    de.classList.toggle('tool-draw', !!(ui.edit && ui.tool && ui.tool !== 'select' && ui.tool !== 'hand'));
    de.classList.toggle('tool-hand', !!(ui.edit && ui.tool === 'hand'));
  }
  addEventListener('message', function (e) {
    if (parent === window || e.source !== parent) return;
    var m = e.data; if (!m || m.lectorSite !== 1) return;
    // the tool alone comes ahead of the full update, so the very next drag already draws
    if (m.tool) { ui.tool = m.tool; toolCls(); return; }
    cfg = m.cfg; ui = m.ui || {};
    de.classList.toggle('ed', !!ui.edit); toolCls();
    d.getElementById('s').textContent = m.css;
    fonts(m.fonts || []);
    if (m.body != null) {
      var fa = d.activeElement && d.activeElement.dataset ? d.activeElement.dataset.t : null;
      timers.forEach(clearInterval); timers = [];
      d.body.innerHTML = m.body; cur = null; wire(); reveal(!m.replay);
      editing = null;
      if (fa && ui.edit) startEdit(d.querySelector('[data-t="' + fa + '"]'));
    } else if (m.replay) reveal(false);
    if (ui.page && ui.page !== cur) show(ui.page, true);
    if (ui.edit) tools();
    if (ui.edit && ui.typeAt && ui.typeAt !== lastType) { lastType = ui.typeAt; var tw = ui.item ? d.querySelector('[data-id="' + ui.item + '"] [data-t]') : d.querySelector('[data-b="' + ui.sel + '"] [data-t]'); if (tw) { startEdit(tw); if (ui.typeAll) { var ra = d.createRange(); ra.selectNodeContents(tw); var sa = getSelection(); sa.removeAllRanges(); sa.addRange(ra); } } }
    if (!ui.edit && editing) editing.blur();
    if (ui.edit && ui.sel && ui.sel !== lastSel) { var sb = d.querySelector('[data-b="' + ui.sel + '"]'); if (sb) { var sr = sb.getBoundingClientRect(); if (sr.bottom < 0 || sr.top > innerHeight) sb.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
    lastSel = ui.sel;
    freeHeight(); overlay(); scroll();
  });
  wire(); reveal(false); route();
}

export function siteHtml(c, items, { lang = 'en', custom = [], bgSrc = '', ogImage = '' } = {}) {
  const title = esc(plain(c.title)), desc = esc(plain(c.tagline));
  const url = /^https?:\/\//.test(c.url || '') ? esc(c.url) : '';
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<meta property="og:type" content="website"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}">${url ? `<meta property="og:url" content="${url}"><link rel="canonical" href="${url}">` : ''}${ogImage ? `<meta property="og:image" content="${esc(ogImage)}"><meta name="twitter:card" content="summary_large_image">` : ''}
<meta name="theme-color" content="${esc(c.bg.c1)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fontsHrefs(c).map((h) => `<link rel="stylesheet" href="${h}" data-gf>`).join('')}<style id="s">${siteCss(c, custom)}</style></head><body>${siteBody(c, items, bgSrc)}
<script>window.__S=${JSON.stringify(runtimeCfg(c)).replace(/</g, '\\u003c')};(${runtime.toString()})()</script></body></html>`;
}

const metaOf = (f) => [f.bpm ? Math.round(f.bpm) + ' BPM' : '', f.key ? f.key.name : '', ...(f.tags || []).map((x) => '#' + x)].filter(Boolean).join(' · ');

// ids of every library file the pages need (pieces, album covers and tracks), in order.
// all: ids used when a gallery shows everything (library files and albums).
export function usedIds(c, all) {
  const out = [];
  const albums = new Map((c.albums || []).map((a) => [a.id, a]));
  const add = (id) => {
    if (!id) return;
    const al = albums.get(id);
    if (al) { add(al.cover); (al.tracks || []).forEach(add); return; }
    if (!out.includes(id)) out.push(id);
  };
  for (const p of c.pages) for (const b of p.blocks) {
    if (b.t === 'gallery') (b.files == null ? all : b.files).forEach(add);
    if (b.t === 'free') (b.items || []).forEach((x) => { if (x.k === 'file') add(x.fid); else if (x.k === 'carousel' || x.k === 'hero') (x.fids || []).forEach(add); else if (x.k === 'ba') { add(x.a); add(x.b); } });
  }
  return out;
}

// Library records -> page items. preview: object URLs (fast); export: embedded data URLs.
export function previewItems(files, urls) {
  return files.map((f) => ({ id: f.id, kind: f.kind, name: f.name, meta: metaOf(f), poster: f.thumbUrl || '', src: f.kind === 'image' ? (urls.get(f.id) || f.thumbUrl) : urls.get(f.id) || '' }));
}
export async function exportItems(files) {
  const out = [];
  for (const f of files) {
    const poster = f.thumb ? await dataUrl(f.thumb) : '';
    const src = f.blob && f.blob.size <= MAX_EMBED ? await dataUrl(f.blob) : '';
    out.push({ id: f.id, kind: f.kind, name: f.name, meta: metaOf(f), poster, src });
  }
  return out;
}
export const exportSrc = async (f) => (f && f.blob && f.blob.size <= MAX_EMBED ? dataUrl(f.blob) : '');

// Website-folder export: the page plus media/ and fonts/ files next to it.
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif', 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov', 'audio/mpeg': 'mp3', 'audio/wav': 'wav', 'audio/x-wav': 'wav', 'audio/ogg': 'ogg', 'audio/flac': 'flac', 'audio/mp4': 'm4a', 'audio/aac': 'aac' };
const extOf = (blob, name) => EXT[blob && blob.type] || (String(name || '').match(/\.([a-z0-9]{2,5})$/i) || [])[1] || 'bin';
export function folderFiles(files, bgFile, fonts) {
  const out = [], seen = new Set();
  const path = (base, ext) => { let p = 'media/' + base + '.' + ext, n = 2; while (seen.has(p)) p = 'media/' + base + '-' + n++ + '.' + ext; seen.add(p); return p; };
  const items = files.map((f) => {
    const base = slugify(String(f.name || '').replace(/\.[a-z0-9]{2,5}$/i, '')) || f.id;
    const src = f.blob ? path(base, extOf(f.blob, f.name).toLowerCase()) : '';
    const poster = f.thumb && f.kind !== 'image' ? path(base + '-cover', extOf(f.thumb)) : '';
    if (src) out.push({ name: src, data: f.blob });
    if (poster) out.push({ name: poster, data: f.thumb });
    return { id: f.id, kind: f.kind, name: f.name, meta: metaOf(f), src, poster: f.kind === 'image' ? src : poster };
  });
  let bg = '';
  if (bgFile && bgFile.blob) { bg = path('background', extOf(bgFile.blob, bgFile.name)); out.push({ name: bg, data: bgFile.blob }); }
  const custom = fonts.map((f) => ({ ...f, faces: f.faces.map((x, i) => { const p = `fonts/${slugify(f.name) || f.id}-${i + 1}.${x.ext || 'ttf'}`; out.push({ name: p, data: f.blobs[i] }); return { ...x, url: p }; }) }));
  return { items, bg, custom, files: out };
}

export function download(data, title, ext = 'html') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data instanceof Blob ? data : new Blob([data], { type: 'text/html' }));
  a.download = (slugify(title || 'portfolio') || 'portfolio') + '.' + ext;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

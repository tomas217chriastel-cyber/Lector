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
const BENTO = ['22', '11', '11', '21', '12', '11'];

const R = (font, weight, size, track, lead, more) => ({ font, weight, italic: false, size, track, lead, case: 'none', width: 100, color: '', ...more });
export const BASE = {
  title: 'Portfolio', tagline: 'Motion, edits and sound', bio: '', links: [{ label: 'Email', url: 'mailto:' }],
  files: null, cards: {}, captions: true, meta: true, lightbox: true,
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
  video: 'hover', audio: 'custom'
};

// Fills in anything missing and upgrades designs saved by the first editor.
export function normalize(raw) {
  const r = raw || {};
  const c = { ...structuredClone(BASE), ...structuredClone(r) };
  c.bg = { ...BASE.bg, ...(r.bg || {}) };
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
  delete c.head; delete c.body; delete c.scale; delete c.border;
  return c;
}

// Starting points. `t` sets the title font, `f` the font for everything else, `tx` extra title settings.
const P = (id, name, cfg, t, f, tx = {}) => ({ id, name, cfg, t, f, tx });
export const PRESETS = [
  P('noir', 'Noir', {}, 'inter', 'inter'),
  P('minimal', 'Minimal', { bg: { type: 'solid', c1: '#ffffff', c2: '#f4f4f5' }, text: '#111113', muted: '#71717a', accent: '#111113', card: '#f4f4f5', layout: 'grid', ratio: '4/3', radius: 4, hover: 'zoom', enter: 'fade', click: 'none' }, 'grotesk', 'grotesk', { weight: 600, track: -0.04 }),
  P('neon', 'Neon', { bg: { type: 'radial', c1: '#3b0764', c2: '#050507', x: 50, y: 0 }, text: '#fafafa', muted: '#a78bfa', accent: '#22d3ee', card: '#0f0a1f', hover: 'glow', enter: 'zoom', click: 'ripple', radius: 18, bgrad: true, bw: 1, bcol: '#a78bfa', bc2: '#22d3ee', shadow: 'glow' }, 'syne', 'manrope', { weight: 800 }),
  P('editorial', 'Editorial', { bg: { type: 'solid', c1: '#f3efe6', c2: '#e7e0d0' }, text: '#1c1917', muted: '#78716c', accent: '#b45309', card: '#ebe5d8', layout: 'editorial', radius: 2, align: 'center', enter: 'fade', hover: 'none', click: 'none', gap: 34 }, 'instrument', 'manrope', { weight: 400, size: 120, track: -0.02, lead: 0.9 }),
  P('bold', 'Bold', { bg: { type: 'solid', c1: '#facc15', c2: '#fde047' }, text: '#0a0a0a', muted: '#3f3f46', accent: '#0a0a0a', card: '#fef08a', layout: 'bento', cols: 4, radius: 0, gap: 13, hover: 'tilt', enter: 'rise', click: 'pop', bw: 3, bcol: '#0a0a0a', shadow: 'hard' }, 'unbounded', 'grotesk', { weight: 900, size: 110, case: 'uppercase', track: -0.03 }),
  P('pastel', 'Pastel', { bg: { type: 'linear', c1: '#fbcfe8', c2: '#bfdbfe', angle: 135 }, text: '#1e1b4b', muted: '#6366f1', accent: '#7c3aed', card: '#ffffffaa', radius: 28, hover: 'lift', enter: 'rise', click: 'pop', bw: 0, shadow: 'soft' }, 'fraunces', 'manrope', { weight: 600, italic: true, track: -0.03 }),
  P('brutal', 'Brutal', { bg: { type: 'solid', c1: '#ffffff', c2: '#ffffff' }, text: '#000000', muted: '#000000', accent: '#ff3b00', card: '#ffffff', layout: 'grid', ratio: '1/1', radius: 0, gap: 0, hover: 'none', enter: 'none', click: 'pop', bw: 2, bcol: '#000000' }, 'mono', 'mono', { weight: 800, case: 'uppercase', track: -0.02 }),
  P('film', 'Film', { bg: { type: 'linear', c1: '#0c0a09', c2: '#292524', angle: 180 }, text: '#fafaf9', muted: '#a8a29e', accent: '#f59e0b', card: '#1c1917', layout: 'slideshow', radius: 6, enter: 'blur', hover: 'none', click: 'none', align: 'center', parallax: 0.4 }, 'dmserif', 'inter', { weight: 400, track: -0.01 }),
  P('swiss', 'Swiss', { bg: { type: 'solid', c1: '#f5f5f4', c2: '#ffffff' }, text: '#0a0a0a', muted: '#57534e', accent: '#dc2626', card: '#e7e5e4', layout: 'golden', radius: 0, gap: 8, enter: 'rise', hover: 'zoom', click: 'none', bw: 0 }, 'archivo', 'archivo', { weight: 800, width: 62, size: 130, track: -0.03, lead: 0.85, case: 'uppercase' }),
  P('poster', 'Poster', { bg: { type: 'linear', c1: '#111827', c2: '#4c1d95', angle: 200 }, text: '#f9fafb', muted: '#c4b5fd', accent: '#f472b6', card: '#1f2937', layout: 'bento', cols: 3, radius: 22, gap: 13, enter: 'zoom', hover: 'tilt', click: 'ripple', shadow: 'float', bw: 0, parallax: 0.3 }, 'anybody', 'dmsans', { weight: 900, width: 150, size: 100, track: -0.04, lead: 0.9 })
];
export function presetCfg(id) {
  const pr = PRESETS.find((x) => x.id === id) || PRESETS[0];
  const c = normalize({ ...structuredClone(pr.cfg), bg: { ...BASE.bg, ...(pr.cfg.bg || {}) } });
  for (const k of ROLES) c.type[k].font = k === 'title' ? pr.t : pr.f;
  Object.assign(c.type.title, pr.tx);
  return c;
}
export const applyPreset = (cfg, id) => {
  const keep = { title: cfg.title, tagline: cfg.tagline, bio: cfg.bio, links: cfg.links, files: cfg.files, cards: cfg.cards, video: cfg.video, audio: cfg.audio };
  return { ...presetCfg(id), ...keep, preset: id };
};

export const bgOf = (b) => (b.type === 'linear' ? `linear-gradient(${b.angle}deg, ${b.c1}, ${b.c2})`
  : b.type === 'radial' ? `radial-gradient(120% 90% at ${b.x}% ${b.y}%, ${b.c1}, ${b.c2})` : b.c1);
const usedFonts = (c) => [...new Set(ROLES.map((k) => c.type[k].font))];
export const fontsHrefs = (c) => usedFonts(c).map((id) => fontInfo(id)).filter((f) => f.g && !f.custom)
  .map((f) => 'https://fonts.googleapis.com/css2?family=' + f.g + '&display=swap');
export const usedCustom = (c) => usedFonts(c).filter((id) => String(id).startsWith('u-'));

const FMT = { woff2: 'woff2', woff: 'woff', otf: 'opentype', ttf: 'truetype' };
function faceCss(c, custom) {
  const used = usedCustom(c);
  return custom.filter((f) => used.includes('u-' + f.id)).flatMap((f) => f.faces.map((x) =>
    `@font-face{font-family:'Lu-${f.id}';src:url("${x.url}") format('${FMT[x.ext] || 'truetype'}');font-weight:${x.weight || '100 900'};font-style:${x.style};font-display:swap}`)).join('');
}
function typeCss(k, r, custom) {
  const f = fontInfo(r.font, custom);
  const w = clamp(r.weight, f.w[0], f.w[1]);
  const size = k === 'title' ? `clamp(${Math.round(r.size * 0.42)}px,${(r.size / 14.4).toFixed(2)}vw,${r.size}px)`
    : k === 'tagline' ? `clamp(${Math.round(r.size * 0.82)}px,${(r.size / 12).toFixed(2)}vw,${r.size}px)` : r.size + 'px';
  return `font-family:${f.css};font-weight:${w};font-style:${r.italic ? 'italic' : 'normal'};font-size:${size};letter-spacing:${r.track}em;line-height:${r.lead};text-transform:${r.case};${f.wdth ? `font-stretch:${clamp(r.width, f.wdth[0], f.wdth[1])}%;` : ''}${r.color ? `color:${r.color};` : ''}`;
}

export function siteCss(c, custom = []) {
  const sp = Math.max(0.3, c.speed || 1);
  const ms = (n) => Math.round(n / sp) + 'ms';
  const g = c.gap, fill = c.layout === 'golden' || c.layout === 'bento';
  const media = 'main figure .m>img,main figure .m>video';
  const ratio = !fill && c.ratio !== 'auto' && c.layout !== 'slideshow' ? `${media}{aspect-ratio:${c.ratio};object-fit:${c.fit}}` : '';
  const lay = {
    grid: `main{display:grid;grid-template-columns:repeat(${c.cols},minmax(0,1fr));gap:${g}px;align-items:start}main>.s21,main>.s22{grid-column:span 2}`,
    masonry: `main{columns:${c.cols} 220px;column-gap:${g}px}main figure{break-inside:avoid;margin-bottom:${g}px}`,
    column: `main{display:flex;flex-direction:column;gap:${Math.max(g, 34)}px;max-width:${Math.min(c.maxw, 900)}px}`,
    slideshow: `main{display:flex;gap:${g}px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:21px;scrollbar-width:thin;max-width:none}main figure{flex:0 0 min(78vw,900px);scroll-snap-align:center}${media}{height:min(62vh,560px);object-fit:${c.fit}}${c.ratio !== 'auto' ? `${media}{height:auto;aspect-ratio:${c.ratio}}` : ''}`,
    editorial: `main{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));column-gap:${g}px;row-gap:${g * 2 + 21}px}main>figure:nth-child(4n+1){grid-column:1/span 7}main>figure:nth-child(4n+2){grid-column:9/span 4;align-self:end}main>figure:nth-child(4n+3){grid-column:2/span 4;align-self:start}main>figure:nth-child(4n+4){grid-column:7/span 6;margin-top:${g * 3}px}`,
    bento: `main{display:grid;grid-template-columns:repeat(${c.cols},minmax(0,1fr));grid-auto-rows:clamp(110px,${(76 / c.cols).toFixed(1)}vw,${Math.round((c.maxw / c.cols) * 0.8)}px);grid-auto-flow:dense;gap:${g}px}main>.s21{grid-column:span 2}main>.s12{grid-row:span 2}main>.s22{grid-column:span 2;grid-row:span 2}`,
    golden: `.gb{position:relative;display:grid;grid-template-columns:repeat(13,minmax(0,1fr));grid-template-rows:repeat(8,minmax(0,1fr));aspect-ratio:13/8;gap:${g}px;margin-bottom:${g}px}
.gb>figure:nth-of-type(1){grid-area:1/1/9/9}.gb>figure:nth-of-type(2){grid-area:1/9/6/14}.gb>figure:nth-of-type(3){grid-area:6/11/9/14}.gb>figure:nth-of-type(4){grid-area:7/9/9/11}.gb>figure:nth-of-type(5){grid-area:6/9/7/11}
.gb.r>figure:nth-of-type(1){grid-area:1/6/9/14}.gb.r>figure:nth-of-type(2){grid-area:1/1/6/6}.gb.r>figure:nth-of-type(3){grid-area:6/1/9/4}.gb.r>figure:nth-of-type(4){grid-area:7/4/9/6}.gb.r>figure:nth-of-type(5){grid-area:6/4/7/6}`,
    free: `main{position:relative;container-type:inline-size;min-height:60vh}main>figure{position:absolute;left:calc(clamp(18px,4vw,${c.pad}px) + var(--x)*100cqw);top:calc(var(--y)*100cqw);width:calc(var(--w)*100cqw)}`
  }[c.layout] || '';
  const phone = {
    grid: `main{grid-template-columns:repeat(${Math.min(2, c.cols)},minmax(0,1fr))}`,
    masonry: 'main{columns:2 140px}',
    editorial: 'main{grid-template-columns:1fr;row-gap:' + g + 'px}main>figure:nth-child(n){grid-column:1/-1;margin-top:0}',
    bento: `main{grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:42vw}`,
    golden: `.gb,.gb.r{grid-template-columns:1fr 1fr;grid-template-rows:none;grid-auto-rows:42vw;aspect-ratio:auto}.gb>figure:nth-of-type(n),.gb.r>figure:nth-of-type(n){grid-area:auto}.gb>figure:first-of-type{grid-column:span 2;grid-row:span 2}`,
    free: 'main{height:auto!important;display:flex;flex-direction:column;gap:' + g + 'px}main>figure{position:relative;left:auto;top:auto;width:100%}'
  }[c.layout] || '';
  const enter = { fade: 'opacity:0', rise: 'opacity:0;transform:translateY(34px)', zoom: 'opacity:0;transform:scale(.92)', blur: 'opacity:0;filter:blur(13px)', none: '' }[c.enter] || '';
  const hover = {
    lift: `figure:hover{transform:translateY(-6px)}`,
    zoom: `figure:hover{--hz:1.06}`,
    tilt: `figure{transform-style:preserve-3d;will-change:transform}`,
    glow: `figure:hover{box-shadow:0 0 0 1px ${c.accent},0 0 44px -8px ${c.accent}}`,
    none: ''
  }[c.hover] || '';
  const bcol = c.bcol || 'color-mix(in srgb,var(--tx) 10%,transparent)';
  const border = !c.bw ? 'border:0;' : c.bgrad
    ? `border:${c.bw}px solid transparent;background:linear-gradient(var(--card),var(--card)) padding-box,linear-gradient(${c.bang}deg,${c.bcol || c.accent},${c.bc2}) border-box;`
    : `border:${c.bw}px ${c.bstyle} ${bcol};`;
  const hard = Math.max(4, c.bw * 2);
  const shadow = { none: '', soft: '0 13px 34px -13px rgba(0,0,0,.35)', float: '0 34px 89px -34px rgba(0,0,0,.65)', hard: `${hard}px ${hard}px 0 ${c.bcol || c.text}`, glow: `0 0 34px -6px ${c.accent}` }[c.shadow] || '';
  const cap = fill && c.capPos === 'below' ? 'overlay' : c.capPos;
  const capCss = cap === 'below' ? '' : `figcaption{position:absolute;left:0;right:0;bottom:0;z-index:2;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.72));padding-top:${c.cpad * 3}px}figcaption span{color:rgba(255,255,255,.75)}${cap === 'hover' ? `figcaption{opacity:0;transform:translateY(8px);transition:opacity ${ms(300)},transform ${ms(300)}}figure:hover figcaption{opacity:1;transform:none}` : ''}`;
  const bgMedia = c.bg.type === 'image' || c.bg.type === 'video';
  const k = clamp(c.parallax || 0, 0, 1);
  const T = c.type;
  return `${faceCss(c, custom)}:root{--bg:${c.bg.c1};--tx:${c.text};--mu:${c.muted};--ac:${c.accent};--card:${c.card};--r:${c.radius}px}
*{box-sizing:border-box}html{background:${c.bg.c1}}
body{margin:0;min-height:100vh;background:${bgMedia ? c.bg.c1 : bgOf(c.bg)};background-attachment:fixed;color:var(--tx);${typeCss('body', T.body, custom)}-webkit-font-smoothing:antialiased}
header,main,footer{position:relative;z-index:1}
.bgl{position:fixed;left:0;right:0;top:${k ? '-12vh' : '0'};bottom:${k ? '-12vh' : '0'};z-index:0;overflow:hidden;background:var(--bgi) center/${c.bg.fit === 'tile' ? 'auto' : c.bg.fit} ${c.bg.fit === 'tile' ? 'repeat' : 'no-repeat'};will-change:transform}
.bgl>video{width:100%;height:100%;object-fit:${c.bg.fit === 'contain' ? 'contain' : 'cover'}}${c.bg.blur ? `.bgl{filter:blur(${c.bg.blur}px)}` : ''}.bgl::after{content:'';position:absolute;inset:0;background:${c.bg.overlay};opacity:${c.bg.dim}}
a{color:var(--ac)}strong{font-weight:${Math.min(900, T.body.weight + 300)}}mark{background:none;color:var(--ac)}
header{padding:clamp(55px,9vw,120px) clamp(18px,4vw,${c.pad}px) 34px;max-width:${c.maxw}px;margin:0 auto;text-align:${c.align}}
h1{margin:0;${typeCss('title', T.title, custom)}}h1 strong{font-weight:${Math.min(1000, T.title.weight + 200)}}
.tag{margin:13px 0 0;color:var(--mu);${typeCss('tagline', T.tagline, custom)}}
.bio{margin:21px ${c.align === 'center' ? 'auto' : c.align === 'right' ? '0 0 auto' : '0'} 0;max-width:620px;white-space:pre-line}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-top:21px;justify-content:${c.align === 'center' ? 'center' : c.align === 'right' ? 'flex-end' : 'flex-start'}}
.links a{padding:.6em 1.2em;border-radius:99px;border:1px solid color-mix(in srgb,var(--tx) 22%,transparent);color:var(--tx);text-decoration:none;transition:background-color .2s,border-color .2s;${typeCss('button', T.button, custom)}}
.links a:hover{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}
main{padding:0 clamp(18px,4vw,${c.pad}px) 89px;max-width:${c.maxw}px;margin:0 auto}
figure{position:relative;margin:0;border-radius:var(--r);overflow:hidden;background:var(--card);${border}${shadow ? `box-shadow:${shadow};` : ''}transition:transform ${ms(420)} cubic-bezier(.22,1,.36,1),box-shadow ${ms(420)},opacity ${ms(700)},filter ${ms(700)};cursor:${c.lightbox ? 'zoom-in' : 'default'}}
figure .m{display:block;position:relative;overflow:hidden}figure .m>img,figure .m>video{display:block;width:100%;height:auto;transform:translateY(var(--py,0px)) scale(calc(${(1 + 0.16 * k).toFixed(3)} * var(--hz,1)));transition:transform ${ms(610)} cubic-bezier(.22,1,.36,1)}
${fill ? `main figure{height:100%;display:flex;flex-direction:column}main figure .m{flex:1;min-height:0}${media}{position:absolute;inset:0;width:100%;height:100%;object-fit:${c.fit}}` : ''}
figcaption{padding:${c.cpad}px ${c.cpad + 2}px;display:${c.captions || c.meta ? 'flex' : 'none'};flex-direction:column;gap:2px}
figcaption b{display:${c.captions ? 'block' : 'none'};${typeCss('caption', T.caption, custom)}}figcaption span{color:var(--mu);font-size:13px;display:${c.meta ? 'block' : 'none'}}
${capCss}
.ap{display:flex;align-items:center;gap:10px;padding:10px ${c.cpad + 2}px;position:relative;z-index:3}${fill ? '.ap{position:absolute;left:0;right:0;top:0;background:linear-gradient(rgba(0,0,0,.55),transparent);color:#fff}' : ''}
.apb{flex:none;width:38px;height:38px;border-radius:50%;border:0;background:var(--ac);color:var(--bg);cursor:pointer;display:grid;place-items:center;transition:transform .2s}.apb:hover{transform:scale(1.08)}
.apb::before{content:'';margin-left:3px;border-style:solid;border-width:7px 0 7px 11px;border-color:transparent transparent transparent currentColor}
.ap.on .apb::before{margin:0;width:11px;height:13px;border:0;border-left:4px solid;border-right:4px solid;box-sizing:border-box}
.apt{flex:1;height:6px;border-radius:9px;background:color-mix(in srgb,currentColor 18%,transparent);cursor:pointer;overflow:hidden}.apt i{display:block;height:100%;width:0;background:var(--ac);border-radius:inherit}
.apd{font-size:12px;font-variant-numeric:tabular-nums;opacity:.75;min-width:34px;text-align:right}.ap audio{display:none}
figure>audio{display:block;width:calc(100% - 16px);margin:8px;position:relative;z-index:3}
${lay}
${ratio}
${enter ? `.js figure:not(.in){${enter}}` : ''}
${hover}
.rp{position:absolute;z-index:3;border-radius:50%;background:color-mix(in srgb,var(--ac) 45%,transparent);transform:scale(0);animation:rp ${ms(650)} ease-out forwards;pointer-events:none}
@keyframes rp{to{transform:scale(1);opacity:0}}
.pop{animation:pop ${ms(380)} cubic-bezier(.34,1.56,.64,1)}@keyframes pop{40%{transform:scale(.95)}}
.lb{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:4vw;background:color-mix(in srgb,${c.bg.c1} 90%,transparent);backdrop-filter:blur(13px);animation:lb .3s ease}
.lb img,.lb video{max-width:100%;max-height:88vh;border-radius:var(--r)}@keyframes lb{from{opacity:0}}
footer{padding:34px clamp(18px,4vw,${c.pad}px) 55px;color:var(--mu);font-size:13px;text-align:${c.align};max-width:${c.maxw}px;margin:0 auto}
.empty{padding:55px 0;color:var(--mu)}
@media (max-width:640px){${phone}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.js figure:not(.in){opacity:1;transform:none;filter:none}}`;
}

// items: [{ id, kind, name, src, poster, meta }]; bgSrc: URL of the background image/video
export function siteBody(c, items, bgSrc = '') {
  const links = (c.links || []).filter((l) => l.label && l.url && l.url !== 'mailto:');
  const free = c.layout === 'free';
  const one = (it, i) => {
    const cd = (c.cards || {})[it.id] || {};
    const span = cd.span || (c.layout === 'bento' ? BENTO[i % BENTO.length] : '11');
    const name = cd.name != null && cd.name !== '' ? cd.name : it.name;
    let style = `--d:${Math.min(i, 12) * 60}ms`;
    if (free) style += `;--x:${cd.x != null ? cd.x : (i % 3) * 0.34};--y:${cd.y != null ? cd.y : Math.floor(i / 3) * 0.3};--w:${cd.w || 0.32}`;
    let m;
    if (it.kind === 'video') {
      const attrs = c.video === 'controls' ? 'controls playsinline preload="metadata"' : c.video === 'auto' ? 'autoplay muted loop playsinline' : 'muted loop playsinline preload="metadata"';
      m = it.src ? `<span class="m"><video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ''} ${attrs}></video></span>` : `<span class="m"><img src="${esc(it.poster)}" alt="${esc(plain(name))}"></span>`;
    } else if (it.kind === 'audio') {
      const art = it.poster ? `<span class="m"><img src="${esc(it.poster)}" alt=""></span>` : '';
      m = !it.src ? art : c.audio === 'native' ? `${art}<audio src="${esc(it.src)}" controls preload="none"></audio>`
        : `${art}<div class="ap"><button class="apb" aria-label="Play"></button><div class="apt"><i></i></div><span class="apd">0:00</span><audio src="${esc(it.src)}" preload="metadata"></audio></div>`;
    } else m = `<span class="m"><img src="${esc(it.src || it.poster)}" alt="${esc(plain(name))}"${String(it.src).startsWith('data:') ? ' loading="lazy"' : ''}></span>`;
    return `<figure data-id="${esc(it.id)}" data-k="${it.kind}"${span !== '11' ? ` class="s${span}"` : ''} style="${style}">${m}<figcaption><b>${fmt(name)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}</figcaption></figure>`;
  };
  let figs = items.map(one);
  if (c.layout === 'golden') {
    const blocks = [];
    for (let i = 0; i < figs.length; i += 5) blocks.push(`<div class="gb${(i / 5) % 2 ? ' r' : ''}">${figs.slice(i, i + 5).join('')}</div>`);
    figs = blocks;
  }
  const bg = c.bg.type === 'image' && bgSrc ? `<div class="bgl" aria-hidden="true" style="--bgi:url('${esc(bgSrc)}')"></div>`
    : c.bg.type === 'video' && bgSrc ? `<div class="bgl" aria-hidden="true"><video src="${esc(bgSrc)}" autoplay muted loop playsinline></video></div>` : '';
  return `${bg}<header><h1>${fmt(c.title)}</h1>${c.tagline ? `<p class="tag">${fmt(c.tagline)}</p>` : ''}${c.bio ? `<p class="bio">${fmt(c.bio)}</p>` : ''}${links.length ? `<nav class="links">${links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${fmt(l.label)}</a>`).join('')}</nav>` : ''}</header>
<main>${figs.join('') || '<p class="empty">No pieces selected yet.</p>'}</main><footer>© ${new Date().getFullYear()} ${esc(plain(c.title))}</footer>`;
}

export const runtimeCfg = (c) => ({ hover: c.hover, click: c.click, lightbox: c.lightbox, video: c.video, parallax: c.parallax || 0, layout: c.layout, gap: c.gap });

// The page's own script, written as a plain function and shipped as its source text.
// Entrance on scroll, tilt, ripple/pop, lightbox, video hover-play, audio player,
// parallax, free-layout height. In the editor it also takes live updates and adds
// the editing tools (delete, resize, drag, grid overlay) that never reach exports.
function runtime() {
  var d = document, de = d.documentElement; de.classList.add('js');
  var cfg = window.__S || {}, ui = {}, io = null, ticking = false;
  var figs = function () { return [].slice.call(d.querySelectorAll('main figure')); };
  var tm = function (s) { s = Math.floor(s || 0); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
  var post = function (m) { if (parent !== window) parent.postMessage(m, '*'); };
  function reveal(keep) {
    if (io) io.disconnect();
    var fs = figs();
    if (keep || !('IntersectionObserver' in window)) { fs.forEach(function (f) { f.classList.add('in'); }); return; }
    fs.forEach(function (f) { f.classList.remove('in'); });
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { var f = e.target; setTimeout(function () { f.classList.add('in'); }, parseInt(getComputedStyle(f).getPropertyValue('--d')) || 0); io.unobserve(f); } }); }, { threshold: 0.08 });
    fs.forEach(function (f) { io.observe(f); });
  }
  function freeHeight() {
    var m = d.querySelector('main'); if (!m) return;
    if (cfg.layout !== 'free' || matchMedia('(max-width:640px)').matches) { m.style.height = ''; return; }
    var h = 0; figs().forEach(function (f) { h = Math.max(h, f.offsetTop + f.offsetHeight); });
    m.style.height = (h + 34) + 'px';
  }
  function scroll() {
    ticking = false;
    var k = cfg.parallax || 0, vh = innerHeight;
    figs().forEach(function (f) {
      if (!k || f.dataset.k === 'audio') { f.style.removeProperty('--py'); return; }
      var r = f.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      f.style.setProperty('--py', (-((r.top + r.height / 2 - vh / 2) / vh) * 60 * k).toFixed(1) + 'px');
    });
    var b = d.querySelector('.bgl'); if (b) b.style.transform = k ? 'translateY(' + (-scrollY * 0.15 * k).toFixed(1) + 'px)' : '';
  }
  // ---- editor only ----
  var IC = { x: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>', s: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>' };
  var EDCSS = '.ed main figure{outline:1px dashed transparent;outline-offset:2px}.ed main figure:hover{outline-color:rgba(127,127,140,.7)}.ed-b{position:absolute;top:8px;right:8px;z-index:5;display:flex;gap:5px;opacity:0;transform:translateY(-4px);transition:opacity .15s,transform .15s}.ed main figure:hover .ed-b{opacity:1;transform:none}.ed-b button{width:32px;height:32px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(17,17,20,.82);color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);transition:background-color .15s}.ed-b .x:hover{background:#ef4444}.ed-b .s:hover{background:#7c3aed}.ed-rs{position:absolute;right:4px;bottom:4px;z-index:5;width:18px;height:18px;border-right:3px solid #fff;border-bottom:3px solid #fff;border-radius:0 0 6px 0;cursor:nwse-resize;opacity:0;filter:drop-shadow(0 0 2px rgba(0,0,0,.8))}.ed main figure:hover .ed-rs{opacity:1}.ed.free main>figure{cursor:move;touch-action:none}.ed-grid{position:fixed;top:0;bottom:0;z-index:4;pointer-events:none;display:grid}.ed-grid i{background:rgba(239,68,68,.08);border-left:1px solid rgba(239,68,68,.35);border-right:1px solid rgba(239,68,68,.35)}.ed-gs{position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;overflow:visible}.ed-gs path,.ed-gs rect{fill:none;stroke:#ef4444;vector-effect:non-scaling-stroke}.ed-gs path{stroke-width:2}.ed-gs rect{stroke-width:1;stroke-dasharray:4 4}';
  function drag(f, rs) {
    var m = f.parentNode;
    f.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('.ed-b,.ap,audio') || matchMedia('(max-width:640px)').matches) return;
      var cs = getComputedStyle(m), resize = e.target === rs, W = m.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), sx = e.clientX, sy = e.clientY;
      var x0 = parseFloat(f.style.getPropertyValue('--x')) || 0, y0 = parseFloat(f.style.getPropertyValue('--y')) || 0, w0 = parseFloat(f.style.getPropertyValue('--w')) || 0.3;
      var snap = function (v) { var u = ui.grid ? 1 / (ui.cols || 12) : 0.005; return Math.round(v / u) * u; };
      var moved = false, nx = x0, ny = y0, nw = w0;
      f.setPointerCapture(e.pointerId); f.dataset.drag = 1; e.preventDefault();
      var mv = function (ev) {
        var dx = (ev.clientX - sx) / W, dy = (ev.clientY - sy) / W;
        if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 3) moved = true;
        if (resize) { nw = Math.max(0.08, Math.min(1 - x0, snap(w0 + dx))); f.style.setProperty('--w', nw.toFixed(4)); }
        else { nx = Math.max(0, Math.min(1 - w0, snap(x0 + dx))); ny = Math.max(0, y0 + dy); f.style.setProperty('--x', nx.toFixed(4)); f.style.setProperty('--y', ny.toFixed(4)); }
        freeHeight();
      };
      var up = function () {
        f.removeEventListener('pointermove', mv); f.removeEventListener('pointerup', up); f.removeEventListener('pointercancel', up); delete f.dataset.drag;
        if (moved) { f.dataset.moved = 1; post({ lectorSiteEd: 'move', id: f.dataset.id, x: +nx.toFixed(4), y: +ny.toFixed(4), w: +nw.toFixed(4) }); }
      };
      f.addEventListener('pointermove', mv); f.addEventListener('pointerup', up); f.addEventListener('pointercancel', up);
    });
  }
  function tools() {
    if (!d.getElementById('ed')) { var st = d.createElement('style'); st.id = 'ed'; st.textContent = EDCSS; d.head.appendChild(st); }
    var sized = cfg.layout === 'grid' || cfg.layout === 'bento';
    figs().forEach(function (f) {
      var old = f.querySelector('.ed-b');
      if (old && old.dataset.l === cfg.layout) return;
      if (old) old.remove();
      var b = d.createElement('div'); b.className = 'ed-b'; b.dataset.l = cfg.layout;
      b.innerHTML = (sized ? '<button class="s" title="Size">' + IC.s + '</button>' : '') + '<button class="x" title="Remove">' + IC.x + '</button>';
      b.onclick = function (e) { e.stopPropagation(); var btn = e.target.closest('button'); if (!btn) return; post({ lectorSiteEd: btn.className === 'x' ? 'rm' : 'size', id: f.dataset.id }); };
      f.appendChild(b);
      if (cfg.layout === 'free' && !f.querySelector('.ed-rs')) { var rs = d.createElement('i'); rs.className = 'ed-rs'; f.appendChild(rs); drag(f, rs); }
    });
  }
  function overlay() {
    [].forEach.call(d.querySelectorAll('.ed-grid,.ed-gs'), function (x) { x.remove(); });
    if (!ui.grid) return;
    if (cfg.layout === 'golden') {
      [].forEach.call(d.querySelectorAll('.gb'), function (b) {
        b.insertAdjacentHTML('beforeend', '<svg class="ed-gs" viewBox="0 0 13 8" preserveAspectRatio="none"' + (b.classList.contains('r') ? ' style="transform:scaleX(-1)"' : '') + '><rect x="0" y="0" width="8" height="8"/><rect x="8" y="0" width="5" height="5"/><rect x="10" y="5" width="3" height="3"/><rect x="8" y="6" width="2" height="2"/><rect x="8" y="5" width="1" height="1"/><path d="M0 8A8 8 0 0 1 8 0A5 5 0 0 1 13 5A3 3 0 0 1 10 8A2 2 0 0 1 8 6A1 1 0 0 1 9 5"/></svg>');
      });
      return;
    }
    var m = d.querySelector('main'); if (!m) return;
    var r = m.getBoundingClientRect(), cs = getComputedStyle(m), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
    var g = d.createElement('div'); g.className = 'ed-grid';
    g.style.cssText = 'left:' + (r.left + pl) + 'px;width:' + (r.width - pl - pr) + 'px;grid-template-columns:repeat(' + (ui.cols || 12) + ',1fr);column-gap:' + (cfg.layout === 'free' ? 0 : cfg.gap || 0) + 'px';
    for (var i = 0; i < (ui.cols || 12); i++) g.appendChild(d.createElement('i'));
    d.body.appendChild(g);
  }
  function wire() {
    figs().forEach(function (f) {
      var v = f.querySelector('.m video');
      if (v && cfg.video === 'hover') {
        f.addEventListener('mouseenter', function () { if (cfg.video === 'hover') v.play().catch(function () {}); });
        f.addEventListener('mouseleave', function () { if (cfg.video === 'hover') v.pause(); });
      }
      var ap = f.querySelector('.ap');
      if (ap) {
        var a = ap.querySelector('audio'), bar = ap.querySelector('.apt'), fill = bar.firstChild, t = ap.querySelector('.apd');
        ap.querySelector('.apb').onclick = function (e) { e.stopPropagation(); [].forEach.call(d.querySelectorAll('.ap audio'), function (x) { if (x !== a) x.pause(); }); if (a.paused) a.play(); else a.pause(); };
        a.onplay = function () { ap.classList.add('on'); }; a.onpause = function () { ap.classList.remove('on'); };
        a.ontimeupdate = function () { fill.style.width = (a.currentTime / (a.duration || 1)) * 100 + '%'; t.textContent = tm(a.currentTime); };
        a.onloadedmetadata = function () { t.textContent = tm(a.duration); };
        bar.onclick = function (e) { e.stopPropagation(); var r = bar.getBoundingClientRect(); if (a.duration) a.currentTime = ((e.clientX - r.left) / r.width) * a.duration; };
      }
      f.addEventListener('mousemove', function (e) { if (cfg.hover !== 'tilt' || f.dataset.drag) return; var r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; f.style.transform = 'perspective(800px) rotateX(' + -y * 8 + 'deg) rotateY(' + x * 10 + 'deg)'; });
      f.addEventListener('mouseleave', function () { f.style.transform = ''; });
      f.addEventListener('click', function (e) {
        if (f.dataset.moved) { delete f.dataset.moved; return; }
        if (e.target.closest('audio,.ap,.ed-b,.ed-rs')) return;
        if (cfg.click === 'ripple') { var r = f.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2, p = d.createElement('i'); p.className = 'rp'; p.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px'; f.appendChild(p); setTimeout(function () { p.remove(); }, 900); }
        if (cfg.click === 'pop') { f.classList.remove('pop'); f.getBoundingClientRect(); f.classList.add('pop'); }
        if (cfg.lightbox && f.dataset.k !== 'audio') { var m = f.querySelector('.m video,.m img'); if (!m) return; var lb = d.createElement('div'); lb.className = 'lb'; var c = m.cloneNode(); if (c.tagName === 'VIDEO') { c.controls = true; c.muted = false; c.autoplay = true; } lb.appendChild(c); lb.onclick = function (ev) { if (ev.target === lb) lb.remove(); }; d.body.appendChild(lb); }
      });
    });
    if (ui.edit) tools();
  }
  function fonts(list) {
    var have = [].slice.call(d.querySelectorAll('link[data-gf]'));
    have.forEach(function (l) { if (list.indexOf(l.getAttribute('href')) < 0) l.remove(); });
    list.forEach(function (h) { if (!have.some(function (l) { return l.getAttribute('href') === h; })) { var l = d.createElement('link'); l.rel = 'stylesheet'; l.href = h; l.setAttribute('data-gf', ''); d.head.appendChild(l); } });
  }
  addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(scroll); } }, { passive: true });
  addEventListener('resize', function () { freeHeight(); overlay(); });
  d.addEventListener('load', function (e) { if (e.target.tagName === 'IMG' || e.target.tagName === 'VIDEO') freeHeight(); }, true);
  d.addEventListener('loadedmetadata', function () { freeHeight(); }, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var l = d.querySelector('.lb'); if (l) l.remove(); } });
  addEventListener('message', function (e) {
    if (parent === window || e.source !== parent) return;
    var m = e.data; if (!m || m.lectorSite !== 1) return;
    cfg = m.cfg; ui = m.ui || {};
    de.classList.toggle('ed', !!ui.edit); de.classList.toggle('free', cfg.layout === 'free');
    d.getElementById('s').textContent = m.css;
    fonts(m.fonts || []);
    if (m.body != null) { d.body.innerHTML = m.body; wire(); reveal(!m.replay); } else if (m.replay) reveal(false);
    if (ui.edit) tools();
    freeHeight(); overlay(); scroll();
  });
  wire(); reveal(false); freeHeight(); scroll();
}

export function siteHtml(c, items, { lang = 'en', custom = [], bgSrc = '' } = {}) {
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(plain(c.title))}</title><meta name="description" content="${esc(plain(c.tagline))}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
${fontsHrefs(c).map((h) => `<link rel="stylesheet" href="${h}" data-gf>`).join('')}<style id="s">${siteCss(c, custom)}</style></head><body>${siteBody(c, items, bgSrc)}
<script>window.__S=${JSON.stringify(runtimeCfg(c))};(${runtime.toString()})()</script></body></html>`;
}

const metaOf = (f) => [f.bpm ? Math.round(f.bpm) + ' BPM' : '', f.key ? f.key.name : '', ...(f.tags || []).map((x) => '#' + x)].filter(Boolean).join(' · ');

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
export function download(html, title) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = (plain(title || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio') + '.html';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

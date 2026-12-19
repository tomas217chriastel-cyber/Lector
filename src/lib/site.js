// The portfolio page builder. One config (colours, fonts, layout, motion, texts,
// which files) turns into a standalone HTML page. The editor previews the same
// HTML in an iframe and swaps styles/body by postMessage, so nothing reloads.

const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dataUrl = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(blob); });
const MAX_EMBED = 40 * 1024 * 1024; // bigger videos are exported as their preview image

// Google Fonts; `g` is the family query, `css` the stack.
export const FONTS = [
  { id: 'inter', name: 'Inter Tight', g: 'Inter+Tight:wght@400;600;700', css: "'Inter Tight', system-ui, sans-serif" },
  { id: 'grotesk', name: 'Space Grotesk', g: 'Space+Grotesk:wght@400;600;700', css: "'Space Grotesk', system-ui, sans-serif" },
  { id: 'syne', name: 'Syne', g: 'Syne:wght@500;700;800', css: "'Syne', system-ui, sans-serif" },
  { id: 'manrope', name: 'Manrope', g: 'Manrope:wght@400;600;800', css: "'Manrope', system-ui, sans-serif" },
  { id: 'unbounded', name: 'Unbounded', g: 'Unbounded:wght@400;600;800', css: "'Unbounded', system-ui, sans-serif" },
  { id: 'playfair', name: 'Playfair Display', g: 'Playfair+Display:ital,wght@0,500;0,700;1,500', css: "'Playfair Display', Georgia, serif" },
  { id: 'instrument', name: 'Instrument Serif', g: 'Instrument+Serif:ital@0;1', css: "'Instrument Serif', Georgia, serif" },
  { id: 'dmserif', name: 'DM Serif Display', g: 'DM+Serif+Display:ital@0;1', css: "'DM Serif Display', Georgia, serif" },
  { id: 'mono', name: 'JetBrains Mono', g: 'JetBrains+Mono:wght@400;600', css: "'JetBrains Mono', ui-monospace, monospace" },
  { id: 'system', name: 'System', g: '', css: "system-ui, -apple-system, 'Segoe UI', sans-serif" }
];
const font = (id) => FONTS.find((f) => f.id === id) || FONTS[0];

export const LAYOUTS = ['grid', 'masonry', 'column', 'slideshow'];
export const ENTERS = ['fade', 'rise', 'zoom', 'blur', 'none'];
export const HOVERS = ['lift', 'zoom', 'tilt', 'glow', 'none'];
export const CLICKS = ['ripple', 'pop', 'none'];

export const BASE = {
  title: 'Portfolio', tagline: 'Motion, edits and sound', bio: '', links: [{ label: 'Email', url: 'mailto:' }],
  files: null, captions: true, meta: true, lightbox: true,
  bg: { type: 'solid', c1: '#0b0b0c', c2: '#1e1b4b', angle: 160 },
  text: '#f4f4f5', muted: '#8b8b95', accent: '#c4b5fd', card: '#141417',
  head: 'inter', body: 'inter', scale: 1,
  layout: 'masonry', cols: 3, gap: 21, radius: 13, align: 'left',
  enter: 'rise', hover: 'lift', click: 'ripple', speed: 1
};

// Starting points; the editor applies one and the person tweaks from there.
export const PRESETS = [
  { id: 'noir', name: 'Noir', cfg: {} },
  { id: 'minimal', name: 'Minimal', cfg: { bg: { type: 'solid', c1: '#ffffff', c2: '#f4f4f5', angle: 180 }, text: '#111113', muted: '#71717a', accent: '#111113', card: '#f4f4f5', head: 'grotesk', body: 'grotesk', layout: 'grid', radius: 4, hover: 'zoom', enter: 'fade', click: 'none' } },
  { id: 'neon', name: 'Neon', cfg: { bg: { type: 'radial', c1: '#3b0764', c2: '#050507', angle: 0 }, text: '#fafafa', muted: '#a78bfa', accent: '#22d3ee', card: '#0f0a1f', head: 'syne', body: 'manrope', hover: 'glow', enter: 'zoom', click: 'ripple', radius: 18 } },
  { id: 'editorial', name: 'Editorial', cfg: { bg: { type: 'solid', c1: '#f3efe6', c2: '#e7e0d0', angle: 180 }, text: '#1c1917', muted: '#78716c', accent: '#b45309', card: '#ebe5d8', head: 'instrument', body: 'manrope', layout: 'column', radius: 2, align: 'center', enter: 'fade', hover: 'none', click: 'none', scale: 1.15 } },
  { id: 'bold', name: 'Bold', cfg: { bg: { type: 'solid', c1: '#facc15', c2: '#fde047', angle: 180 }, text: '#0a0a0a', muted: '#3f3f46', accent: '#0a0a0a', card: '#fef08a', head: 'unbounded', body: 'grotesk', layout: 'grid', cols: 2, radius: 0, gap: 13, hover: 'tilt', enter: 'rise', click: 'pop', scale: 1.2 } },
  { id: 'pastel', name: 'Pastel', cfg: { bg: { type: 'linear', c1: '#fbcfe8', c2: '#bfdbfe', angle: 135 }, text: '#1e1b4b', muted: '#6366f1', accent: '#7c3aed', card: '#ffffffaa', head: 'manrope', body: 'manrope', radius: 28, hover: 'lift', enter: 'rise', click: 'pop' } },
  { id: 'brutal', name: 'Brutal', cfg: { bg: { type: 'solid', c1: '#ffffff', c2: '#ffffff', angle: 180 }, text: '#000000', muted: '#000000', accent: '#ff3b00', card: '#ffffff', head: 'mono', body: 'mono', layout: 'grid', radius: 0, gap: 0, hover: 'none', enter: 'none', click: 'pop', border: true } },
  { id: 'film', name: 'Film', cfg: { bg: { type: 'linear', c1: '#0c0a09', c2: '#292524', angle: 180 }, text: '#fafaf9', muted: '#a8a29e', accent: '#f59e0b', card: '#1c1917', head: 'dmserif', body: 'inter', layout: 'slideshow', radius: 6, enter: 'blur', hover: 'none', click: 'none', align: 'center' } }
];
export const applyPreset = (cfg, id) => {
  const pr = PRESETS.find((x) => x.id === id) || PRESETS[0];
  const keep = { title: cfg.title, tagline: cfg.tagline, bio: cfg.bio, links: cfg.links, files: cfg.files };
  return { ...structuredClone(BASE), border: false, ...structuredClone(pr.cfg), ...keep, preset: pr.id };
};

const bgOf = (b) => (b.type === 'linear' ? `linear-gradient(${b.angle}deg, ${b.c1}, ${b.c2})`
  : b.type === 'radial' ? `radial-gradient(120% 90% at 50% 0%, ${b.c1}, ${b.c2})` : b.c1);
export const fontsHref = (c) => {
  const fam = [...new Set([font(c.head).g, font(c.body).g].filter(Boolean))];
  return fam.length ? 'https://fonts.googleapis.com/css2?' + fam.map((g) => 'family=' + g).join('&') + '&display=swap' : '';
};

export function siteCss(c) {
  const sp = Math.max(0.3, c.speed || 1);
  const ms = (n) => Math.round(n / sp) + 'ms';
  const lay = {
    grid: `main{display:grid;grid-template-columns:repeat(${c.cols},minmax(0,1fr));gap:${c.gap}px}main figure img,main figure video{aspect-ratio:4/3;object-fit:cover}`,
    masonry: `main{columns:${c.cols} 240px;column-gap:${c.gap}px}main figure{break-inside:avoid;margin-bottom:${c.gap}px}`,
    column: `main{display:flex;flex-direction:column;gap:${Math.max(c.gap, 34)}px;max-width:860px}`,
    slideshow: `main{display:flex;gap:${c.gap}px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:21px;scrollbar-width:thin}main figure{flex:0 0 min(78vw,900px);scroll-snap-align:center}main figure img,main figure video{height:min(62vh,560px);object-fit:cover}`
  }[c.layout] || '';
  const enter = {
    fade: 'opacity:0', rise: 'opacity:0;transform:translateY(34px)', zoom: 'opacity:0;transform:scale(.92)', blur: 'opacity:0;filter:blur(13px)', none: ''
  }[c.enter] || '';
  const hover = {
    lift: `figure:hover{transform:translateY(-6px);box-shadow:0 21px 44px -21px rgba(0,0,0,.5)}`,
    zoom: `figure .m{overflow:hidden}figure .m>*{transition:transform ${ms(610)} cubic-bezier(.22,1,.36,1)}figure:hover .m>*{transform:scale(1.06)}`,
    tilt: `figure{transform-style:preserve-3d;will-change:transform}`,
    glow: `figure:hover{box-shadow:0 0 0 1px ${c.accent},0 0 44px -8px ${c.accent}}`,
    none: ''
  }[c.hover] || '';
  return `:root{--bg:${c.bg.c1};--tx:${c.text};--mu:${c.muted};--ac:${c.accent};--card:${c.card};--r:${c.radius}px}
*{box-sizing:border-box}html{background:${c.bg.c1}}
body{margin:0;min-height:100vh;background:${bgOf(c.bg)};background-attachment:fixed;color:var(--tx);font:${16 * (c.body === 'mono' ? 0.9 : 1)}px/1.55 ${font(c.body).css};-webkit-font-smoothing:antialiased}
a{color:var(--ac)}
header{padding:clamp(55px,9vw,120px) clamp(18px,4vw,55px) 34px;max-width:1440px;margin:0 auto;text-align:${c.align}}
h1{margin:0;font-family:${font(c.head).css};font-weight:${c.head === 'instrument' || c.head === 'dmserif' ? 400 : 700};font-size:clamp(${Math.round(40 * c.scale)}px,${(7 * c.scale).toFixed(1)}vw,${Math.round(110 * c.scale)}px);line-height:.95;letter-spacing:${['mono', 'instrument', 'dmserif', 'playfair'].includes(c.head) ? '-0.01em' : '-0.045em'}}
.tag{margin:13px 0 0;font-size:clamp(17px,2vw,22px);color:var(--mu)}
.bio{margin:21px ${c.align === 'center' ? 'auto' : '0'} 0;max-width:620px;white-space:pre-line}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-top:21px;justify-content:${c.align === 'center' ? 'center' : 'flex-start'}}
.links a{padding:8px 16px;border-radius:99px;border:1px solid color-mix(in srgb,var(--tx) 22%,transparent);color:var(--tx);text-decoration:none;font-size:14px;transition:background-color .2s,border-color .2s}
.links a:hover{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 14%,transparent)}
main{padding:0 clamp(18px,4vw,55px) 89px;max-width:1440px;margin:0 auto${c.layout === 'column' ? ';margin:0 auto' : ''}}
figure{position:relative;margin:0;border-radius:var(--r);overflow:hidden;background:var(--card);${c.border ? 'border:2px solid var(--tx);' : 'border:1px solid color-mix(in srgb,var(--tx) 9%,transparent);'}transition:transform ${ms(420)} cubic-bezier(.22,1,.36,1),box-shadow ${ms(420)},opacity ${ms(700)},filter ${ms(700)};cursor:${c.lightbox ? 'zoom-in' : 'default'}}
figure .m{display:block}figure img,figure video{display:block;width:100%;height:auto}figure audio{display:block;width:calc(100% - 16px);margin:8px}
figcaption{padding:13px 15px;display:${c.captions ? 'flex' : 'none'};flex-direction:column;gap:2px}figcaption b{font-weight:600}figcaption span{color:var(--mu);font-size:13px;display:${c.meta ? 'block' : 'none'}}
${lay}
${enter ? `.js figure:not(.in){${enter}}` : ''}
${hover}
.rp{position:absolute;border-radius:50%;background:color-mix(in srgb,var(--ac) 45%,transparent);transform:scale(0);animation:rp ${ms(650)} ease-out forwards;pointer-events:none}
@keyframes rp{to{transform:scale(1);opacity:0}}
.pop{animation:pop ${ms(380)} cubic-bezier(.34,1.56,.64,1)}@keyframes pop{40%{transform:scale(.95)}}
.lb{position:fixed;inset:0;z-index:9;display:grid;place-items:center;padding:4vw;background:color-mix(in srgb,${c.bg.c1} 90%,transparent);backdrop-filter:blur(13px);animation:lb .3s ease}
.lb img,.lb video{max-width:100%;max-height:88vh;border-radius:var(--r)}@keyframes lb{from{opacity:0}}
footer{padding:34px clamp(18px,4vw,55px) 55px;color:var(--mu);font-size:13px;text-align:${c.align}}
.empty{padding:55px 0;color:var(--mu)}
@media (max-width:640px){main{${c.layout === 'grid' ? 'grid-template-columns:repeat(' + Math.min(2, c.cols) + ',minmax(0,1fr))' : c.layout === 'masonry' ? 'columns:2 140px' : ''}}}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.js figure:not(.in){opacity:1;transform:none;filter:none}}`;
}

// items: [{ kind, name, src, poster, meta }]
export function siteBody(c, items) {
  const links = (c.links || []).filter((l) => l.label && l.url && l.url !== 'mailto:');
  const figs = items.map((it, i) => {
    let m;
    if (it.kind === 'video') m = it.src ? `<video src="${esc(it.src)}" ${it.poster ? `poster="${esc(it.poster)}"` : ''} muted loop playsinline preload="metadata"></video>` : `<img src="${esc(it.poster)}" alt="${esc(it.name)}">`;
    else if (it.kind === 'audio') m = `${it.poster ? `<img src="${esc(it.poster)}" alt="">` : ''}${it.src ? `<audio src="${esc(it.src)}" controls preload="none"></audio>` : ''}`;
    else m = `<img src="${esc(it.src || it.poster)}" alt="${esc(it.name)}"${String(it.src).startsWith('data:') ? ' loading="lazy"' : ''}>`;
    return `<figure data-k="${it.kind}" style="--d:${Math.min(i, 12) * 60}ms"><span class="m">${m}</span><figcaption><b>${esc(it.name)}</b>${it.meta ? `<span>${esc(it.meta)}</span>` : ''}</figcaption></figure>`;
  }).join('');
  return `<header><h1>${esc(c.title)}</h1>${c.tagline ? `<p class="tag">${esc(c.tagline)}</p>` : ''}${c.bio ? `<p class="bio">${esc(c.bio)}</p>` : ''}${links.length ? `<nav class="links">${links.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join('')}</nav>` : ''}</header>
<main>${figs || '<p class="empty">No pieces selected yet.</p>'}</main><footer>© ${new Date().getFullYear()} ${esc(c.title)}</footer>`;
}

// Small runtime: entrance on scroll, hover tilt, click ripple/pop, lightbox, video hover-play.
// In the editor it also listens for {css, body, fonts} to update without reloading.
const RUNTIME = `(function(){var d=document;d.documentElement.classList.add('js');var cfg=window.__S||{};
function init(){var figs=[].slice.call(d.querySelectorAll('main figure'));
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var f=e.target;setTimeout(function(){f.classList.add('in')},parseInt(getComputedStyle(f).getPropertyValue('--d'))||0);io.unobserve(f)}})},{threshold:.08});figs.forEach(function(f){io.observe(f)})}else figs.forEach(function(f){f.classList.add('in')});
figs.forEach(function(f){var v=f.querySelector('video');if(v){f.addEventListener('mouseenter',function(){v.play().catch(function(){})});f.addEventListener('mouseleave',function(){v.pause()})}
f.addEventListener('mousemove',function(e){if(cfg.hover!=='tilt')return;var r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;f.style.transform='perspective(800px) rotateX('+(-y*8)+'deg) rotateY('+(x*10)+'deg)'});
f.addEventListener('mouseleave',function(){if(cfg.hover==='tilt')f.style.transform=''});
f.addEventListener('click',function(e){if(e.target.closest('audio'))return;if(cfg.click==='ripple'){var r=f.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,p=d.createElement('i');p.className='rp';p.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';f.appendChild(p);setTimeout(function(){p.remove()},900)}
if(cfg.click==='pop'){f.classList.remove('pop');void f.offsetWidth;f.classList.add('pop')}
if(cfg.lightbox&&f.dataset.k!=='audio'){var m=f.querySelector('video,img');if(!m)return;var lb=d.createElement('div');lb.className='lb';var c=m.cloneNode();if(c.tagName==='VIDEO'){c.controls=true;c.muted=false;c.autoplay=true}lb.appendChild(c);lb.onclick=function(ev){if(ev.target===lb)lb.remove()};d.body.appendChild(lb)}})})}
d.addEventListener('keydown',function(e){if(e.key==='Escape'){var l=d.querySelector('.lb');l&&l.remove()}});
window.addEventListener('message',function(e){if(parent===window||e.source!==parent)return;var m=e.data;if(!m||m.lectorSite!==1)return;cfg=m.cfg;d.getElementById('s').textContent=m.css;var fl=d.getElementById('f');if(m.fonts&&fl.getAttribute('href')!==m.fonts)fl.setAttribute('href',m.fonts);d.body.innerHTML=m.body;init()});
init()})();`;

export function siteHtml(c, items, lang = 'en') {
  const cfg = { hover: c.hover, click: c.click, lightbox: c.lightbox };
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(c.title)}</title><meta name="description" content="${esc(c.tagline)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link id="f" rel="stylesheet" href="${fontsHref(c)}"><style id="s">${siteCss(c)}</style></head><body>${siteBody(c, items)}
<script>window.__S=${JSON.stringify(cfg)};${RUNTIME}</script></body></html>`;
}

const metaOf = (f) => [f.bpm ? Math.round(f.bpm) + ' BPM' : '', f.key ? f.key.name : '', ...(f.tags || []).map((x) => '#' + x)].filter(Boolean).join(' · ');

// Library records -> page items. preview: object URLs (fast); export: embedded data URLs.
export function previewItems(files, urls) {
  return files.map((f) => ({ kind: f.kind, name: f.name, meta: metaOf(f), poster: f.thumbUrl || '', src: f.kind === 'image' ? (urls.get(f.id) || f.thumbUrl) : f.kind === 'video' ? urls.get(f.id) || '' : '' }));
}
export async function exportItems(files) {
  const out = [];
  for (const f of files) {
    const poster = f.thumb ? await dataUrl(f.thumb) : '';
    const src = f.blob && f.blob.size <= MAX_EMBED ? await dataUrl(f.blob) : '';
    out.push({ kind: f.kind, name: f.name, meta: metaOf(f), poster, src });
  }
  return out;
}
export function download(html, title) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = (String(title || 'portfolio').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'portfolio') + '.html';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

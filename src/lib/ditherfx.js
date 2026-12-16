// Dither engine: every visual effect in the app is drawn as ordered (Bayer) dither.
// One low-resolution full-screen canvas renders short-lived effects (page dissolve,
// button bursts, click ripples, cursor trail, program-switch flood); a few generated
// textures feed CSS (button sweep mask, card fill mask, grain).

export const BAYER8 = (() => {
  const m = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22,
    3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  return m.map((v) => (v + 0.5) / 64);
})();
export const bayer = (x, y) => BAYER8[(y & 7) * 8 + (x & 7)];

const fx = () => document.documentElement.dataset.fx || 'full';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function accent() {
  const v = getComputedStyle(document.documentElement).getPropertyValue('--acr').split(',').map(Number);
  return v.length === 3 && v.every((n) => !isNaN(n)) ? v : [167, 139, 250];
}

// ---------- textures for CSS ----------
// Dithered alpha masks drawn at final pixel size (px per dither cell) so they stay crisp.
function maskURL(w, h, px, alphaAt) {
  const c = document.createElement('canvas');
  c.width = w * px; c.height = h * px;
  const g = c.getContext('2d');
  if (!g) return '';
  g.fillStyle = '#000';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (alphaAt(x / (w - 1), y / (h - 1)) > bayer(x, y)) g.fillRect(x * px, y * px, px, px);
  return `url(${c.toDataURL()})`;
}

export function installTextures() {
  const s = document.documentElement.style;
  // Horizontal band: transparent, solid in the middle, transparent (button sweep).
  s.setProperty('--d-sweep', maskURL(64, 8, 3, (u) => Math.max(0, 1 - Math.abs(u - 0.5) * 2.4) ** 0.8));
  // Vertical fade: solid at the bottom, empty at the top (card fill).
  s.setProperty('--d-fade', maskURL(8, 48, 3, (_, v) => v ** 1.4));
  // Grain: a static random dither texture, moved by CSS.
  const c = document.createElement('canvas');
  c.width = c.height = 96;
  const g = c.getContext('2d');
  if (g) {
    g.fillStyle = '#fff';
    for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) if (Math.random() * 0.7 + 0.15 > 0.5 + (bayer(x, y) - 0.5) * 0.9) g.fillRect(x, y, 1, 1);
    s.setProperty('--d-grain', `url(${c.toDataURL()})`);
  }
}

// ---------- overlay engine ----------
let eng = null;

function engine() {
  if (eng) return eng;
  const c = document.createElement('canvas');
  c.className = 'dfx';
  c.setAttribute('aria-hidden', 'true');
  document.body.appendChild(c);
  const g = c.getContext('2d');
  const st = { c, g, list: [], trail: [], raf: 0, w: 0, h: 0, cell: 4, img: null, v: null, ci: null, cols: [] };
  const size = () => {
    st.cell = fx() === 'lite' ? 6 : 4;
    st.w = Math.ceil(window.innerWidth / st.cell); st.h = Math.ceil(window.innerHeight / st.cell);
    c.width = st.w; c.height = st.h;
    st.img = g ? g.createImageData(st.w, st.h) : null;
    st.v = new Float32Array(st.w * st.h); st.ci = new Uint8Array(st.w * st.h);
  };
  size();
  window.addEventListener('resize', size);
  st.size = size;
  eng = st;
  return st;
}

// Paints intensity into the buffer within a cell-space box; keeps the strongest effect's colour.
function paint(st, x0, y0, x1, y1, col, f) {
  const { w, h, v, ci, cell } = st;
  const k = st.cols.push(col) - 1;
  const ax = Math.max(0, Math.floor(x0 / cell)), ay = Math.max(0, Math.floor(y0 / cell));
  const bx = Math.min(w - 1, Math.ceil(x1 / cell)), by = Math.min(h - 1, Math.ceil(y1 / cell));
  for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
    const a = f(x * cell + cell / 2, y * cell + cell / 2);
    const i = y * w + x;
    if (a > v[i]) { v[i] = a; ci[i] = k; }
  }
}

const ease = (p) => 1 - (1 - p) ** 3;

const KINDS = {
  // Page change (T1): the accent cover dissolves through the Bayer pattern, bottom rows first.
  dissolve(st, e, p) {
    const H = window.innerHeight, W = window.innerWidth, k = 1 - p ** 0.85;
    paint(st, 0, 0, W, H, e.col, (x, y) => (p > 0.98 ? 0 : k * 1.15 - (y / H) * 0.15));
  },
  // Button hover: a dithered ring grows out of the button.
  burst(st, e, p) {
    const { x, y, R } = e, r = ease(p) * R, th = 10 + 14 * (1 - p);
    paint(st, x - R - th, y - R - th, x + R + th, y + R + th, e.col, (px, py) => {
      const d = Math.hypot(px - x, (py - y) * 1.6);
      return Math.exp(-(((d - r) / th) ** 2)) * (1 - p) * 1.1;
    });
  },
  // Click: a small, faint ring in the accent colour.
  ripple(st, e, p) {
    const { x, y } = e, R = 34, r = 6 + ease(p) * R, th = 3 + 3 * (1 - p);
    paint(st, x - R - 12, y - R - 12, x + R + 12, y + R + 12, e.col, (px, py) => Math.exp(-(((Math.hypot(px - x, py - y) - r) / th) ** 2)) * 0.55 * (1 - p) ** 2);
  },
  // Program switch: the new accent floods out from a point, then dissolves.
  flood(st, e, p) {
    const W = window.innerWidth, H = window.innerHeight, { x, y } = e;
    const R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 60, r = ease(Math.min(1, p * 1.6)) * R;
    paint(st, 0, 0, W, H, e.col, (px, py) => {
      const d = Math.hypot(px - x, py - y);
      const edge = Math.exp(-(((d - r) / 46) ** 2));
      const fill = d < r ? 0.55 * (1 - p) ** 1.5 * (1 - d / R * 0.5) : 0;
      return Math.max(edge * (1 - p * 0.8), fill);
    });
  },
};

function loop(tm) {
  const st = eng;
  if (!st || !st.g || !st.img) return;
  st.v.fill(0); st.cols.length = 0;
  st.list = st.list.filter((e) => tm - e.t0 < e.dur);
  for (const e of st.list) KINDS[e.kind](st, e, Math.max(0, (tm - e.t0) / e.dur));
  // Cursor trail: soft blobs that thin out through the dither pattern.
  st.trail = st.trail.filter((q) => tm - q.t < 520);
  if (st.trail.length) {
    const col = st.trailCol;
    for (const q of st.trail) {
      const a = 1 - (tm - q.t) / 520, r = 4 + 16 * a;
      paint(st, q.x - r, q.y - r, q.x + r, q.y + r, col, (px, py) => (1 - Math.hypot(px - q.x, py - q.y) / r) * a * 0.9);
    }
  }
  const { w, h, v, ci, cols } = st, d = st.img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, o = i * 4;
    if (v[i] > bayer(x, y)) { const c = cols[ci[i]]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
    else d[o + 3] = 0;
  }
  st.g.putImageData(st.img, 0, 0);
  if (st.list.length || st.trail.length) st.raf = requestAnimationFrame(loop);
  else { st.raf = 0; st.g.clearRect(0, 0, w, h); }
}

export function fire(kind, opts = {}) {
  if (reduced() || fx() === 'off' || typeof document === 'undefined') return;
  const st = engine();
  if (fx() === 'lite' && kind === 'ripple') return;
  st.list.push({ kind, t0: performance.now(), dur: opts.dur || 700, col: opts.col || accent(), ...opts });
  if (!st.raf) st.raf = requestAnimationFrame(loop);
}

// Halftone wave on card hover (D6): newspaper dots swell out from the pointer inside the card.
const CARDS = '.tiltcard, .htile, .hover-row.card';
function halftone(card) {
  if (card._ht) { card._ht.leave = 0; return; }
  const c = document.createElement('canvas');
  c.className = 'ht'; c.setAttribute('aria-hidden', 'true');
  card.prepend(c);
  const g = c.getContext('2d');
  const s = { c, g, on: 0, leave: 0, x: 0.5, y: 0.5, col: accent(), t0: performance.now() };
  card._ht = s;
  const size = () => { const r = card.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); c.width = r.width * dpr; c.height = r.height * dpr; s.dpr = dpr; };
  size();
  const move = (e) => { const r = card.getBoundingClientRect(); s.x = e.clientX - r.left; s.y = e.clientY - r.top; };
  const out = (e) => { if (!card.contains(e.relatedTarget)) s.leave = performance.now(); };
  card.addEventListener('pointermove', move); card.addEventListener('pointerleave', out);
  const frame = (tm) => {
    if (!g) return;
    s.on = s.leave ? Math.max(0, 1 - (tm - s.leave) / 380) : Math.min(1, (tm - s.t0) / 300);
    if (s.leave && s.on <= 0) {
      c.remove(); card._ht = null;
      card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', out);
      return;
    }
    requestAnimationFrame(frame);
    const { dpr } = s, W = c.width, H = c.height, step = 11 * dpr, t = tm / 1000, mx = s.x * dpr, my = s.y * dpr;
    g.clearRect(0, 0, W, H);
    g.fillStyle = `rgba(${s.col},.42)`; g.beginPath();
    for (let y = 0, row = 0; y < H + step; y += step, row++) for (let x = (row % 2) * step / 2; x < W + step; x += step) {
      const d = Math.hypot(x - mx, y - my) / (260 * dpr);
      const v = (0.5 + 0.5 * Math.sin(d * 16 - t * 4)) * Math.exp(-d * 2.6) * s.on;
      const r = Math.sqrt(v) * step * 0.55;
      if (r > 0.6) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    }
    g.fill();
  };
  requestAnimationFrame(frame);
}

// Global listeners: button bursts (play to the end, one at a time per button), click ripples, cursor trail.
export function startDitherFx() {
  if (reduced()) return () => {};
  installTextures();
  const st = engine();
  const busy = new WeakSet();
  const over = (e) => {
    const b = e.target.closest && e.target.closest('.btn, .icon-btn');
    if (!b || b.contains(e.relatedTarget) || b.disabled || busy.has(b) || fx() === 'off') return;
    busy.add(b);
    b.classList.add('glint');
    const r = b.getBoundingClientRect();
    fire('burst', { x: r.left + r.width / 2, y: r.top + r.height / 2, R: Math.max(r.width, r.height) * 0.75 + 34, dur: 900 });
    const done = (ev) => { if (ev.target === b && ev.animationName === 'glint') { b.classList.remove('glint'); busy.delete(b); b.removeEventListener('animationend', done); } };
    b.addEventListener('animationend', done);
  };
  const down = (e) => fire('ripple', { x: e.clientX, y: e.clientY, dur: 420 });
  const card = (e) => {
    if (fx() !== 'full' || e.pointerType === 'touch') return;
    const el = e.target.closest && e.target.closest(CARDS);
    if (el && !el.contains(e.relatedTarget)) halftone(el);
  };
  document.addEventListener('pointerover', card);
  let last = 0;
  const move = (e) => {
    if (fx() !== 'full' || e.pointerType !== 'mouse') return;
    const now = performance.now();
    if (now - last < 16) return;
    last = now;
    st.trail.push({ x: e.clientX, y: e.clientY, t: now });
    if (st.trail.length > 40) st.trail.shift();
    if (!st.trailCol || now - (st.colT || 0) > 1000) { st.trailCol = accent(); st.colT = now; }
    if (!st.raf) st.raf = requestAnimationFrame(loop);
  };
  document.addEventListener('pointerover', over);
  document.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move, { passive: true });
  return () => {
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointerover', card);
    document.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
  };
}

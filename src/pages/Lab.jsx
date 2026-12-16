import { useEffect, useRef, useState } from 'react';
import { PageHead } from '../components/ui.jsx';
import { bayer, accent } from '../lib/ditherfx.js';
import { L } from '../lib/i18n.jsx';

// VFX lab: a preview of dither effects. Each card runs one effect on a low-res canvas.
// An effect fills `v` (0..1 per pixel); the card turns it into pixels with the chosen
// dither: ordered Bayer, Floyd–Steinberg error diffusion, or round halftone dots.
const T = (en, sk) => ({ en, sk });
const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const vnoise = (x, y) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), w = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
};

const FX = [
  {
    id: 'orb', name: T('Lit orb', 'Osvetlená guľa'), mode: 'bayer',
    d: T('A sphere lit by a light that follows your cursor.', 'Guľa osvetlená svetlom, ktoré ide za kurzorom.'),
    frame(st, t, ptr) {
      const { w, h, v } = st, r = Math.min(w, h) * 0.38, cx = w / 2, cy = h / 2;
      const lx = ptr.on ? (ptr.x - 0.5) * 2 : Math.cos(t * 0.7), ly = ptr.on ? (ptr.y - 0.5) * 2 : Math.sin(t * 0.5) * 0.6, lz = 0.8;
      const ll = Math.hypot(lx, ly, lz);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const nx = (x - cx) / r, ny = (y - cy) / r, q = nx * nx + ny * ny;
        let val = 0.04 + 0.05 * (1 - y / h);
        if (q < 1) { const nz = Math.sqrt(1 - q); val = clamp(((nx * lx + ny * ly + nz * lz) / ll) * 0.95 + 0.05); val = val ** 1.2; }
        v[y * w + x] = val;
      }
    }
  },
  {
    id: 'tunnel', name: T('Tunnel', 'Tunel'), mode: 'bayer',
    d: T('Endless rings rushing toward you.', 'Nekonečné kruhy letiace k tebe.'),
    frame({ w, h, v }, t) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - w / 2) / w, dy = (y - h / 2) / w, r = Math.hypot(dx, dy) + 1e-3, a = Math.atan2(dy, dx);
        const z = 0.25 / r + t * 1.4, ring = 0.5 + 0.5 * Math.sin(z * 6), spokes = 0.5 + 0.5 * Math.sin(a * 6 + t * 0.6);
        v[y * w + x] = clamp((ring * 0.75 + spokes * 0.25) * Math.min(1, r * 3.2));
      }
    }
  },
  {
    id: 'fire', name: T('Fire', 'Oheň'), mode: 'bayer',
    d: T('Noise rising and cooling, the classic demo-scene flame.', 'Stúpajúci a chladnúci šum, klasický plameň z demosceny.'),
    frame({ w, h, v }, t) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const n = vnoise(x * 0.12, y * 0.09 + t * 3.2) * 0.6 + vnoise(x * 0.3, y * 0.25 + t * 6) * 0.4;
        const base = (y / h) ** 1.6, edge = 1 - Math.abs(x / w - 0.5) * 1.2;
        v[y * w + x] = clamp((n * 1.25 - (1 - base) * 0.95) * edge * 1.6);
      }
    }
  },
  {
    id: 'rain', name: T('Data rain', 'Dátový dážď'), mode: 'bayer',
    d: T('Falling columns with bright heads and fading tails.', 'Padajúce stĺpce so svetlými hlavami a slabnúcimi chvostmi.'),
    frame({ w, h, v }, t) {
      for (let x = 0; x < w; x++) {
        const sp = 0.4 + hash(x, 7) * 1.1, off = hash(x, 3) * 40, len = 0.25 + hash(x, 9) * 0.5;
        const head = ((t * sp * 0.35 + off) % 1.4) - 0.2;
        for (let y = 0; y < h; y++) {
          const d = head - y / h;
          v[y * w + x] = d >= 0 && d < len ? (1 - d / len) ** 1.6 * (x % 2 ? 1 : 0.55) : 0;
        }
      }
    }
  },
  {
    id: 'pool', name: T('Ripple pool', 'Vlny na hladine'), mode: 'bayer', interactive: true,
    d: T('Water you can touch. Move or click to make waves.', 'Voda, ktorej sa dá dotknúť. Pohni myšou alebo klikni.'),
    init(st) { st.a = new Float32Array(st.w * st.h); st.b = new Float32Array(st.w * st.h); },
    frame(st, t, ptr) {
      const { w, h, v } = st; let { a, b } = st;
      const drop = (px, py, s) => { const i = Math.floor(py) * w + Math.floor(px); if (px > 1 && py > 1 && px < w - 2 && py < h - 2) a[i] += s; };
      if (ptr.on) drop(ptr.x * w, ptr.y * h, ptr.down ? 24 : 6);
      if (Math.random() < 0.08) drop(Math.random() * w, Math.random() * h, 16);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
        const i = y * w + x;
        b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * 0.965;
        v[i] = clamp(0.28 + (b[i - 1] - b[i + 1] + b[i - w] - b[i + w]) * 0.9);
      }
      st.a = b; st.b = a;
    }
  },
  {
    id: 'halftone', name: T('Halftone', 'Halftone'), mode: 'halftone',
    d: T('Newspaper dots that swell with a moving wave.', 'Novinové bodky, ktoré rastú s pohyblivou vlnou.'),
    frame({ w, h, v }, t, ptr) {
      const px = ptr.on ? ptr.x * w : w * (0.5 + 0.35 * Math.cos(t * 0.6)), py = ptr.on ? ptr.y * h : h * (0.5 + 0.35 * Math.sin(t * 0.8));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const d = Math.hypot(x - px, y - py) / w;
        v[y * w + x] = clamp(0.5 + 0.5 * Math.sin(d * 22 - t * 3) * Math.exp(-d * 2.2) + 0.15 * Math.sin(x * 0.12 + t));
      }
    }
  },
  {
    id: 'diffuse', name: T('Error diffusion', 'Difúzia chyby'), mode: 'fs',
    d: T('Floyd–Steinberg dithering: organic grain instead of a grid.', 'Floyd–Steinberg: organické zrno namiesto mriežky.'),
    frame({ w, h, v }, t) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const nx = x / w - 0.5, ny = y / h - 0.5;
        v[y * w + x] = clamp(0.5 + 0.5 * Math.sin(Math.hypot(nx, ny) * 9 - t * 1.6 + Math.atan2(ny, nx) * 2));
      }
    }
  },
  {
    id: 'warp', name: T('Star warp', 'Hviezdny skok'), mode: 'bayer',
    d: T('Stars streaking out of the centre.', 'Hviezdy uháňajúce zo stredu.'),
    init(st) { st.stars = Array.from({ length: 260 }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random() })); },
    frame(st) {
      const { w, h, v } = st; v.fill(0);
      for (const s of st.stars) {
        s.z += 0.012 + s.z * 0.03; if (s.z > 1) { s.z = 0.02; s.a = Math.random() * Math.PI * 2; }
        const len = 2 + s.z * 10;
        for (let k = 0; k < len; k++) {
          const r = (s.z - k * 0.006) * w * 0.75; if (r < 0) break;
          const x = Math.round(w / 2 + Math.cos(s.a) * r), y = Math.round(h / 2 + Math.sin(s.a) * r);
          if (x >= 0 && y >= 0 && x < w && y < h) v[y * w + x] = Math.max(v[y * w + x], (0.35 + s.z) * (1 - k / len));
        }
      }
    }
  },
  {
    id: 'reveal', name: T('Text reveal', 'Odhalenie textu'), mode: 'bayer',
    d: T('Type that dissolves in and out through the pattern.', 'Písmo, ktoré sa cez vzor objaví a zmizne.'),
    init(st) {
      const c = document.createElement('canvas'); c.width = st.w; c.height = st.h;
      const g = c.getContext('2d'); st.mask = new Float32Array(st.w * st.h);
      if (!g) return;
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `700 ${Math.round(Math.min(st.h * 0.42, st.w * 0.17))}px "Inter Tight", sans-serif`;
      g.fillText('LECTOR', st.w / 2, st.h / 2);
      const d = g.getImageData(0, 0, st.w, st.h).data;
      for (let i = 0; i < st.mask.length; i++) st.mask[i] = d[i * 4] / 255;
    },
    frame({ w, h, v, mask }, t) {
      const p = 0.5 - 0.5 * Math.cos(t * 0.9);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x, sweep = clamp(p * 1.6 - x / w * 0.6);
        v[i] = mask[i] * sweep + 0.12 * (1 - mask[i]) * sweep * (1 - sweep) * 4;
      }
    }
  },
  {
    id: 'glitch', name: T('Scan glitch', 'Glitch riadkov'), mode: 'bayer',
    d: T('Bands of the image slip sideways and snap back.', 'Pásy obrazu skĺznu do strany a vrátia sa.'),
    frame({ w, h, v }, t) {
      const burst = Math.sin(t * 2.3) > 0.6;
      for (let y = 0; y < h; y++) {
        const band = Math.floor(y / 5), shift = burst && hash(band, Math.floor(t * 8)) > 0.6 ? Math.floor((hash(band, 2) - 0.5) * w * 0.4) : 0;
        for (let x = 0; x < w; x++) {
          const sx = (x + shift + w) % w, gx = sx / w, gy = y / h;
          const base = 0.5 + 0.4 * Math.sin(gx * 8 + t) * Math.cos(gy * 5 - t * 0.7);
          v[y * w + x] = clamp(base * (y % 3 === 0 ? 0.55 : 1) + (shift ? 0.25 : 0));
        }
      }
    }
  }
];

function FxCard({ fx }) {
  const ref = useRef(null);
  const [mode, setMode] = useState(fx.mode);
  useEffect(() => {
    const c = ref.current; const g = c && c.getContext('2d'); if (!g) return undefined;
    const cell = 3;
    let st = null, raf, vis = true, col = accent(), tick = 0;
    const ptr = { x: 0.5, y: 0.5, on: false, down: false };
    const size = () => {
      const r = c.getBoundingClientRect();
      const w = Math.max(8, Math.round(r.width / (mode === 'halftone' ? 7 : cell))), h = Math.max(8, Math.round(r.height / (mode === 'halftone' ? 7 : cell)));
      c.width = mode === 'halftone' ? Math.round(r.width) : w; c.height = mode === 'halftone' ? Math.round(r.height) : h;
      st = { w, h, v: new Float32Array(w * h), img: mode === 'halftone' ? null : g.createImageData(w, h), e: new Float32Array(w * h) };
      if (fx.init) fx.init(st);
    };
    const render = () => {
      const { w, h, v } = st;
      if (mode === 'halftone') {
        const sx = c.width / w, sy = c.height / h;
        g.clearRect(0, 0, c.width, c.height); g.fillStyle = `rgb(${col})`;
        g.beginPath();
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const r = Math.sqrt(v[y * w + x]) * sx * 0.62; if (r < 0.4) continue;
          const cx = (x + 0.5 + (y % 2) * 0.5) * sx, cy = (y + 0.5) * sy;
          g.moveTo(cx + r, cy); g.arc(cx, cy, r, 0, Math.PI * 2);
        }
        g.fill(); return;
      }
      const d = st.img.data, e = st.e;
      if (mode === 'fs') e.set(v);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; let on;
        if (mode === 'fs') {
          const old = e[i]; on = old > 0.5; const err = old - (on ? 1 : 0);
          if (x + 1 < w) e[i + 1] += err * 7 / 16;
          if (y + 1 < h) { if (x > 0) e[i + w - 1] += err * 3 / 16; e[i + w] += err * 5 / 16; if (x + 1 < w) e[i + w + 1] += err / 16; }
        } else on = v[i] > bayer(x, y);
        const o = i * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = on ? 255 : 0;
      }
      g.putImageData(st.img, 0, 0);
    };
    const loop = (tm) => {
      raf = requestAnimationFrame(loop);
      if (!vis) return;
      if (++tick % 60 === 1) col = accent();
      fx.frame(st, tm / 1000, ptr); render();
    };
    const move = (e) => { const r = c.getBoundingClientRect(); ptr.x = (e.clientX - r.left) / r.width; ptr.y = (e.clientY - r.top) / r.height; ptr.on = true; };
    const leave = () => { ptr.on = false; ptr.down = false; };
    const down = (e) => { move(e); ptr.down = true; }, up = () => { ptr.down = false; };
    size();
    c.addEventListener('pointermove', move); c.addEventListener('pointerleave', leave); c.addEventListener('pointerdown', down); window.addEventListener('pointerup', up);
    const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; }); io.observe(c);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { fx.frame(st, 1.5, ptr); render(); } else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); c.removeEventListener('pointermove', move); c.removeEventListener('pointerleave', leave); c.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up); };
  }, [fx, mode]);
  return (
    <figure className="lab-card">
      <canvas ref={ref} className="lab-cv" aria-label={L(fx.name)} />
      <figcaption>
        <div><b>{L(fx.name)}</b><span>{L(fx.d)}</span></div>
        <div className="seg2 lab-mode" role="group" aria-label="Dither">
          {[['bayer', 'Bayer'], ['fs', 'F–S'], ['halftone', 'Dots']].map(([m, n]) => <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{n}</button>)}
        </div>
      </figcaption>
    </figure>
  );
}

export default function Lab() {
  return (
    <div className="page">
      <PageHead title={L(T('Dither lab', 'Dither laboratórium'))} sub={L(T('New effects built only from dither. Move your mouse over them, and switch the dither type on each card.', 'Nové efekty postavené iba z ditheru. Prejdi po nich myšou a na každej karte prepni typ ditheru.'))} />
      <div className="lab-grid">{FX.map((fx) => <FxCard key={fx.id} fx={fx} />)}</div>
    </div>
  );
}

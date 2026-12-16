import { useEffect, useRef } from 'react';
import { accent, bayer } from '../lib/ditherfx.js';
import { t } from '../lib/i18n.jsx';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const fxLevel = () => document.documentElement.dataset.fx || 'full';

// Runs draw(t) every frame while the canvas is on screen and effects are on.
function useCanvasLoop(ref, setup, deps) {
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    const g = c.getContext('2d'); if (!g) return undefined;
    const api = setup(c, g);
    let raf = 0, vis = true, tick = 0;
    const loop = (tm) => {
      raf = requestAnimationFrame(loop);
      if (!vis || fxLevel() === 'off') return;
      if (fxLevel() === 'lite' && ++tick % 6) return;
      api.draw(tm / 1000);
    };
    const ro = new ResizeObserver(() => { api.size(); api.draw(performance.now() / 1000); }); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    api.size();
    if (reduced()) api.draw(1.2); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); api.stop && api.stop(); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

// ASCII render (S1): a spinning torus drawn with characters. Used for 404 and while the mentor thinks.
const CHARS = ' .,-~:;=!*#$@';
export function Ascii({ w = 60, h = 26, size = 9, className, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const pre = ref.current; if (!pre) return undefined;
    const out = new Array(w * h), z = new Float32Array(w * h);
    let raf = 0, vis = true;
    const draw = (t) => {
      out.fill(' '); z.fill(0);
      const A = t * 0.9, B = t * 0.5, cA = Math.cos(A), sA = Math.sin(A), cB = Math.cos(B), sB = Math.sin(B);
      for (let j = 0; j < 6.28; j += 0.09) {
        const ct = Math.cos(j), st = Math.sin(j);
        for (let i = 0; i < 6.28; i += 0.03) {
          const sp = Math.sin(i), cp = Math.cos(i), hh = ct + 2, D = 1 / (sp * hh * sA + st * cA + 5), tt = sp * hh * cA - st * sA;
          const x = Math.floor(w / 2 + w * 0.43 * D * (cp * hh * cB - tt * sB)), y = Math.floor(h / 2 + h * 0.43 * D * (cp * hh * sB + tt * cB));
          const o = x + w * y, N = Math.floor(8 * ((st * sA - sp * ct * cA) * cB - sp * ct * sA - st * cA - cp * ct * sB));
          if (y >= 0 && y < h && x >= 0 && x < w && D > z[o]) { z[o] = D; out[o] = CHARS[Math.max(0, N)] || '.'; }
        }
      }
      let s = ''; for (let k = 0; k < h; k++) s += out.slice(k * w, k * w + w).join('') + '\n';
      pre.textContent = s;
    };
    const loop = (tm) => { raf = requestAnimationFrame(loop); if (vis && fxLevel() !== 'off') draw(tm / 1000); };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(pre);
    if (reduced()) draw(1.2); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [w, h]);
  return <pre ref={ref} className={'ascii' + (className ? ' ' + className : '')} style={{ fontSize: size, lineHeight: size + 'px' }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : 'true'} />;
}

// Dither text reveal (D5): text dissolves in through the Bayer pattern, then stays as crisp dither.
// parts: [[text, colour], ...]; colour 'accent' uses the program colour.
export function DitherText({ parts, height, cell = 4, label, className }) {
  const ref = useRef(null);
  const key = JSON.stringify(parts);
  useCanvasLoop(ref, (c, g) => {
    let w = 0, h = 0, src = null, img = null, t0 = -1, done = false;
    const font = () => getComputedStyle(c).fontFamily || 'sans-serif';
    const size = () => {
      const r = c.getBoundingClientRect();
      w = Math.max(8, Math.round(r.width / cell)); h = Math.max(8, Math.round(r.height / cell));
      c.width = w; c.height = h; img = g.createImageData(w, h);
      const o = document.createElement('canvas'); o.width = w; o.height = h;
      const og = o.getContext('2d');
      const fs = h * 0.98;
      og.font = `700 ${fs}px ${font()}`; og.textBaseline = 'alphabetic';
      const acc = accent();
      let x = 0;
      for (const [text, col] of parts) {
        og.fillStyle = col === 'accent' ? `rgb(${acc})` : col;
        og.fillText(text, x, h * 0.86);
        x += og.measureText(text).width - fs * 0.04;
      }
      src = og.getImageData(0, 0, w, h).data;
      done = false;
    };
    const draw = (t) => {
      if (!src || done) return;
      if (t0 < 0) t0 = t;
      const p = reduced() || fxLevel() === 'off' ? 1 : Math.min(1, (t - t0) / 1.1);
      const d = img.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4, a = src[i + 3] / 255;
        const sweep = Math.min(1, Math.max(0, p * 1.7 - (x / w) * 0.7));
        const on = a * sweep > bayer(x, y) || (sweep > 0 && sweep < 1 && a > 0.2 && (1 - sweep) * 0.35 > bayer(x + 3, y + 5));
        d[i] = src[i]; d[i + 1] = src[i + 1]; d[i + 2] = src[i + 2]; d[i + 3] = on ? 255 : 0;
      }
      g.putImageData(img, 0, 0);
      if (p >= 1) done = true;
    };
    return { size, draw };
  }, [key, cell]);
  return <canvas ref={ref} className={'dtext' + (className ? ' ' + className : '')} style={{ height }} role="img" aria-label={label} />;
}

// Waveform line (A3): an oscilloscope line driven by an AnalyserNode; flat when nothing plays.
export function Waveform({ analyser, className }) {
  const ref = useRef(null);
  const an = useRef(analyser); an.current = analyser;
  useCanvasLoop(ref, (c, g) => {
    let dpr = 1, col = accent(), n = 0;
    const fft = new Uint8Array(128);
    const size = () => { const r = c.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); c.width = r.width * dpr; c.height = r.height * dpr; };
    const draw = (t) => {
      if (++n % 30 === 1) col = accent();
      const a = an.current;
      if (a) a.getByteFrequencyData(fft); else for (let i = 0; i < fft.length; i++) fft[i] *= 0.9;
      const W = c.width, H = c.height, mid = H / 2;
      g.clearRect(0, 0, W, H);
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();
      g.strokeStyle = `rgb(${col})`; g.lineWidth = 2 * dpr; g.beginPath();
      for (let x = 0; x <= W; x += 3 * dpr) {
        const v = fft[Math.floor((x / W) * 90)] / 255;
        const y = mid + Math.sin((x * 0.03) / dpr + t * 8) * v * H * 0.42;
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    };
    return { size, draw };
  }, []);
  return <canvas ref={ref} className={'wave' + (className ? ' ' + className : '')} aria-hidden="true" />;
}

// Missing page, lesson, test or exercise: the ASCII torus and a way back.
export function NotFound({ href = '#home', label }) {
  return (
    <div className="page nf">
      <Ascii w={64} h={24} size={10} />
      <h1 className="h-l">{t('notFound')}</h1>
      <a className="btn" href={href}>{label || t('home')} <svg className="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
    </div>
  );
}

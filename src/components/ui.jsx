import { useEffect, useRef, useState } from 'react';
import { capsOf, APPS, appName } from '../data/index.js';
import { keyName, t } from '../lib/i18n.jsx';
import { useApp, useProgress } from '../lib/store.jsx';
import { appStats } from '../lib/levels.js';
import { accent, bayer } from '../lib/ditherfx.js';

export const Arrow = ({ size = 16 }) => (
  <svg className="arr" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Spark = ({ size = 18 }) => (
  <svg className="spark" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></svg>
);
export const Check = ({ size = 14, color = '#0b0b0c' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
);
export const Chevron = ({ dir = 'right' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} /></svg>
);
export const Upload = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V4M6 10l6-6 6 6M4 20h16" /></svg>
);
export const Send = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 12l16-8-6 16-2-6z" /></svg>
);
export const Logo = () => (
  <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><polygon points="17,2 29,13 17,32 5,13" fill="var(--vi)" /><polygon points="17,2 17,32 5,13" fill="var(--vi2)" /><polygon points="17,2 29,13 17,17 5,13" fill="#fff" opacity=".75" /></svg>
);

export function Caps({ keys, xl, press }) {
  return (
    <span className="caps" style={xl ? { gap: 13 } : null}>
      {capsOf(keys).map((c, i) => c.sep
        ? <span key={i} className="sep">{c.sep}</span>
        : <span key={i} className={'cap' + (xl ? ' xl' : '') + (press ? ' press' : '')}>{keyName(c.key)}</span>)}
    </span>
  );
}

// Big headline whose words rise out of a mask one by one
export function Rise({ text, delay = 200 }) {
  return String(text).split(' ').map((w, i) => (
    <span key={i}>{i > 0 && ' '}<span className="mk"><span style={{ animationDelay: delay + i * 70 + 'ms' }}>{w}</span></span></span>
  ));
}

// Odometer: every digit rolls up from 0 each time the page opens.
export function Roll({ value, className, style }) {
  const s = String(value);
  const [on, setOn] = useState(false);
  useEffect(() => { let b; const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOn(true)); }); return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); }; }, []);
  const chars = s.split('');
  return (
    <span className={'roll' + (className ? ' ' + className : '')} style={style} role="text" aria-label={s}>
      {chars.map((ch, i) => {
        const fromRight = chars.length - i;
        if (!/\d/.test(ch)) return <span key={'c' + fromRight} aria-hidden="true">{ch}</span>;
        const d = Number(ch);
        return (
          <span key={'d' + fromRight} className="rd" aria-hidden="true">
            <span style={{ transform: `translateY(${on ? -(10 + d) * 5 : 0}%)`, transitionDelay: fromRight * 90 + 'ms' }}>
              {Array.from({ length: 20 }, (_, k) => <i key={k}>{k % 10}</i>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

// Dither band behind page titles. Two looks:
//  swirl (D4): a slow spiral, error-diffused (Floyd–Steinberg) so the grain is soft;
//  pool (D3): a water surface; the pointer drops ripples into it (used behind tests).
export function Dither({ className, cell = 4, from = 'right', mode = 'swirl' }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    const g = c.getContext('2d'); if (!g) return undefined;
    let raf, img, w = 0, h = 0, vis = true, col = [167, 139, 250], tick = 0, px = -1e3, py = -1e3, pw = 0, moved = false;
    let v, e, a, b;
    const readCol = () => { col = accent(); };
    const size = () => {
      const r = c.getBoundingClientRect(); w = Math.max(2, Math.ceil(r.width / cell)); h = Math.max(2, Math.ceil(r.height / cell));
      c.width = w; c.height = h; img = g.createImageData(w, h);
      v = new Float32Array(w * h); e = new Float32Array(w * h); a = new Float32Array(w * h); b = new Float32Array(w * h);
    };
    const move = (ev) => { const r = c.getBoundingClientRect(); px = (ev.clientX - r.left) / cell; py = (ev.clientY - r.top) / cell; pw = 1; moved = true; };
    const fade = (x) => { const f = from === 'right' ? x / w : 1 - x / w; return Math.pow(f, 1.4); };
    const field = (s) => {
      if (mode === 'pool') {
        const drop = (x, y, k) => { x = Math.floor(x); y = Math.floor(y); if (x > 1 && y > 1 && x < w - 2 && y < h - 2) a[y * w + x] += k; };
        if (moved) { drop(px, py, 7); moved = false; }
        if (Math.random() < 0.06) drop(Math.random() * w, Math.random() * h, 18);
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) / 2 - b[i]) * 0.965;
          v[i] = Math.min(1, Math.max(0, 0.3 + (b[i - 1] - b[i + 1] + b[i - w] - b[i + w]) * 0.9)) * fade(x) * 1.3;
        }
        const t = a; a = b; b = t;
        return;
      }
      const cx = w * 0.7, cy = h * 0.45, sc = 1 / Math.max(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const nx = (x - cx) * sc, ny = (y - cy) * sc;
        let val = (0.5 + 0.5 * Math.sin(Math.hypot(nx, ny) * 18 - s * 1.6 + Math.atan2(ny, nx) * 2)) * fade(x);
        if (pw > 0.02) { const dd = Math.hypot(x - px, y - py); if (dd < 26) val += (1 - dd / 26) * 0.7 * pw; }
        v[y * w + x] = val;
      }
    };
    const draw = (tm) => {
      const d = img.data, s = tm / 1000;
      pw *= 0.96;
      field(s);
      const fs = mode === 'swirl';
      if (fs) e.set(v);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; let on;
        if (fs) {
          const o = e[i]; on = o > 0.5; const er = o - (on ? 1 : 0);
          if (x + 1 < w) e[i + 1] += er * 7 / 16;
          if (y + 1 < h) { if (x) e[i + w - 1] += er * 3 / 16; e[i + w] += er * 5 / 16; if (x + 1 < w) e[i + w + 1] += er / 16; }
        } else on = v[i] > bayer(x, y);
        const o4 = i * 4;
        d[o4] = col[0]; d[o4 + 1] = col[1]; d[o4 + 2] = col[2]; d[o4 + 3] = on ? 150 + 105 * Math.min(1, v[i]) : 0;
      }
      g.putImageData(img, 0, 0);
    };
    const loop = (tm) => {
      raf = requestAnimationFrame(loop);
      const fxl = document.documentElement.dataset.fx;
      if (!vis || fxl === 'off') return;
      if (++tick % 30 === 1) readCol();
      if (fxl === 'lite' && tick > 2 && tick % 30) return; // lite: redraw twice a second
      draw(tm || 0);
    };
    size(); readCol();
    const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([en]) => { vis = en.isIntersecting; }); io.observe(c);
    window.addEventListener('pointermove', move, { passive: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw(1500); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); };
  }, [cell, from, mode]);
  return <canvas ref={ref} className={'dither' + (className ? ' ' + className : '')} aria-hidden="true" />;
}

// Page title with a dither band behind it.
export function PageHead({ title, sub, app, mode, children }) {
  const [cur] = useApp();
  return (
    <header className="phead">
      <Dither className="phead-d" mode={mode || 'swirl'} />
      <div className="phead-t">
        {app && <a href="#programs" className="kicker bi"><span className="kb">{APPS.find((a) => a.id === cur).short}</span>{appName(cur)}<span className="mute">· {t('switchApp')}</span></a>}
        <h1 className="h-xl"><Rise text={title} /></h1>
        {sub && <p className="sub bi" style={{ animationDelay: '300ms' }}>{sub}</p>}
      </div>
      {children}
    </header>
  );
}

// Program picker: After Effects / Premiere Pro / FL Studio. Changes the accent colour and all content.
export function AppCarousel({ enter }) {
  const [app, setApp] = useApp();
  const { p } = useProgress();
  const idx = APPS.findIndex((a) => a.id === app);
  const go = (d) => setApp(APPS[(idx + d + APPS.length) % APPS.length].id);
  const drag = useRef(null);
  const onDown = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const onUp = (e) => { const s = drag.current; drag.current = null; if (s && Math.abs(e.clientX - s.x) > 40) go(e.clientX < s.x ? 1 : -1); };
  return (
    <div className="carousel bi" role="group" aria-label={t('program')} style={{ animationDelay: '200ms' }}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); } }}
      onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => { drag.current = null; }}>
      <button className="car-nav" aria-label={t('back')} onClick={() => go(-1)}><Chevron dir="left" /></button>
      <div className="car-track">
        {APPS.map((a, i) => {
          let d = i - idx; if (d > 1) d -= APPS.length; if (d < -1) d += APPS.length;
          const pct = Math.round(appStats(p, a.id).pct * 100);
          return (
            <button key={a.id} className={'car-card' + (d === 0 ? ' on' : '')} data-app={a.id} data-d={d} aria-pressed={d === 0} tabIndex={d === 0 && enter ? 0 : -1}
              onClick={() => (d === 0 ? (enter && (location.hash = 'lessons')) : setApp(a.id))} aria-label={d === 0 && enter ? t('open') + ' ' + a.name : a.name}>
              <span className="car-ht" aria-hidden="true" />
              <span className="car-ab">{a.short}</span>
              <span className="car-name" key={d === 0 ? 'on' + app : 'off'}>{a.name}</span>
              <span className="car-pct">{d === 0 ? <Roll value={pct} /> : pct}<small>%</small>{enter && d === 0 && <span className="car-go">{t('open')} <Arrow size={14} /></span>}</span>
            </button>
          );
        })}
      </div>
      <button className="car-nav" aria-label={t('next')} onClick={() => go(1)}><Chevron /></button>
    </div>
  );
}

export const pad = (n) => String(n).padStart(2, '0');

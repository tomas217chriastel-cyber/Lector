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

// Ordered (Bayer) dither field in the accent colour, slowly drifting.
// Dither band. Modes give each page its own pattern; the pointer pushes a bright spot into it.
const MODES = ['waves', 'rings', 'plasma', 'rain', 'grid'];
const FIELD = {
  waves: (x, y, s) => 0.5 + 0.5 * Math.sin(x * 0.09 + s) * Math.cos(y * 0.13 - s * 0.8) + 0.25 * Math.sin((x + y) * 0.05 - s * 1.3),
  rings: (x, y, s, w, h) => 0.55 + 0.45 * Math.sin(Math.hypot(x - w * 0.8, y - h * 0.45) * 0.22 - s * 2.2),
  plasma: (x, y, s) => 0.5 + 0.17 * (Math.sin(x * 0.07 + s) + Math.sin(y * 0.09 - s * 1.2) + Math.sin((x + y) * 0.05 + s * 0.7)),
  rain: (x, y, s) => { const k = Math.sin(x * 12.9898) * 43758.5453; const r = k - Math.floor(k); return 0.35 + 0.65 * ((y * 0.04 + s * (0.6 + r) * 1.6 + r * 9) % 1); },
  grid: (x, y, s) => 0.5 + 0.5 * Math.max(Math.cos(x * 0.35) * Math.cos(y * 0.35 + s), Math.sin(s * 0.7 + x * 0.02)),
};
export function Dither({ className, cell = 4, from = 'right', mode = 'waves' }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    const g = c.getContext('2d'); if (!g) return undefined;
    const field = FIELD[mode] || FIELD.waves;
    let raf, img, w = 0, h = 0, vis = true, col = [167, 139, 250], tick = 0, px = -1e3, py = -1e3, pw = 0;
    const readCol = () => { col = accent(); };
    const size = () => { const r = c.getBoundingClientRect(); w = Math.max(1, Math.ceil(r.width / cell)); h = Math.max(1, Math.ceil(r.height / cell)); c.width = w; c.height = h; img = g.createImageData(w, h); };
    const move = (e) => { const r = c.getBoundingClientRect(); px = (e.clientX - r.left) / cell; py = (e.clientY - r.top) / cell; pw = 1; };
    const draw = (tm) => {
      const d = img.data, s = tm / 4000;
      pw *= 0.96;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const fx = from === 'right' ? x / w : 1 - x / w;
        let v = Math.pow(fx, 1.6) * (0.55 + 0.45 * field(x, y, s, w, h));
        if (pw > 0.02) { const dd = Math.hypot(x - px, y - py); if (dd < 26) v += (1 - dd / 26) * 0.8 * pw; }
        const on = v > bayer(x, y);
        const i = (y * w + x) * 4;
        d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = on ? 150 + 105 * Math.min(1, v) : 0;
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
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    window.addEventListener('pointermove', move, { passive: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) draw(0); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', move); };
  }, [cell, from, mode]);
  return <canvas ref={ref} className={'dither' + (className ? ' ' + className : '')} aria-hidden="true" />;
}
const modeOf = (str) => { let n = 0; for (const ch of String(str)) n = (n * 31 + ch.charCodeAt(0)) >>> 0; return MODES[n % MODES.length]; };

// Page title with a dither band behind it.
export function PageHead({ title, sub, app, children }) {
  const [cur] = useApp();
  return (
    <header className="phead">
      <Dither className="phead-d" mode={modeOf(title)} />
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

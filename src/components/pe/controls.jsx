import { useEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';

// Small controls for the portfolio editor panel.

export function Sec({ id, title, open, setOpen, children }) {
  return (
    <section className={'pe-sec' + (open === id ? ' open' : '')}>
      <button className="pe-sh" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}><span>{title}</span><i aria-hidden="true">{open === id ? '−' : '+'}</i></button>
      {open === id && <div className="pe-sb">{children}</div>}
    </section>
  );
}

export function Seg({ value, items, onChange, label, names }) {
  return (
    <div className="seg2 pe-seg" role="group" aria-label={label}>
      {items.map((v) => <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{names ? names(v) : t('pe_' + v)}</button>)}
    </div>
  );
}
export function Field({ label, children }) {
  return <div className="pe-f"><span>{label}</span>{children}</div>;
}

// A slider that shows its value and lets you type an exact one.
export function Range({ label, value, min, max, step = 1, onChange, unit = '', digits }) {
  const dg = digits != null ? digits : step < 0.01 ? 3 : step < 0.1 ? 2 : step < 1 ? 1 : 0;
  const [txt, setTxt] = useState(null);
  return (
    <label className="pe-rng"><span>{label}</span>
      <input type="range" className="rng" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ '--p': ((value - min) / (max - min)) * 100 + '%' }} />
      <span className="pe-num"><input inputMode="decimal" value={txt != null ? txt : Number(value).toFixed(dg)} onFocus={(e) => { setTxt(e.target.value); e.target.select(); }}
        onChange={(e) => { setTxt(e.target.value); const n = parseFloat(e.target.value); if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n))); }}
        onBlur={() => setTxt(null)} aria-label={label} />{unit && <i>{unit}</i>}</span>
    </label>
  );
}
export function Toggle({ label, value, onChange }) {
  return (
    <label className="pe-tg"><span>{label}</span><input type="checkbox" role="switch" checked={!!value} onChange={(e) => onChange(e.target.checked)} /><i aria-hidden="true" /></label>
  );
}

// ---- colour ----
const hex2 = (n) => Math.round(n).toString(16).padStart(2, '0');
export function parseColor(s) {
  let h = String(s || '').trim().replace('#', '');
  if (h.length === 3 || h.length === 4) h = h.split('').map((x) => x + x).join('');
  if (!/^[0-9a-f]{6}([0-9a-f]{2})?$/i.test(h)) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16), a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1 };
}
const toHex = ({ r, g, b, a }) => '#' + hex2(r) + hex2(g) + hex2(b) + (a < 0.999 ? hex2(a * 255) : '');
function rgb2hsv({ r, g, b }) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s: mx ? d / mx : 0, v: mx };
}
function hsv2rgb({ h, s, v }) {
  const f = (n) => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
  return { r: f(5) * 255, g: f(3) * 255, b: f(1) * 255 };
}
function drag(el, fn) {
  return (e) => {
    e.preventDefault();
    const move = (ev) => { const r = el.current.getBoundingClientRect(); fn(Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height))); };
    move(e);
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };
}

// Swatch + hex; opens an inline picker (saturation square, hue, opacity, palette).
// `auto` lets the value be '' (use the theme's default).
export function ColorField({ label, value, onChange, swatches = [], auto }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null), sv = useRef(null), hue = useRef(null), alp = useRef(null);
  const cur = parseColor(value) || { r: 128, g: 128, b: 128, a: 1 };
  const [hsv, setHsv] = useState(() => rgb2hsv(cur));
  const [txt, setTxt] = useState(null);
  useEffect(() => { if (open) setHsv(rgb2hsv(parseColor(value) || cur)); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    window.addEventListener('pointerdown', off); window.addEventListener('keydown', esc, true);
    return () => { window.removeEventListener('pointerdown', off); window.removeEventListener('keydown', esc, true); };
  }, [open]);
  const emit = (next, a = cur.a) => { setHsv(next); onChange(toHex({ ...hsv2rgb(next), a })); };
  const shown = value ? toHex(cur).toUpperCase() : t('peAuto');
  const pure = toHex({ ...hsv2rgb({ h: hsv.h, s: 1, v: 1 }), a: 1 });
  const solid = toHex({ ...hsv2rgb(hsv), a: 1 });
  return (
    <div className={'pe-col' + (open ? ' open' : '')} ref={box}>
      <span className="pe-cl">{label}</span>
      <div className="pe-chip">
        <button type="button" className="pe-dot" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={label + ' ' + shown}><b style={{ background: value || 'transparent' }} /></button>
        <input className="pe-hex" value={txt != null ? txt : shown} onFocus={(e) => { setTxt(value ? toHex(cur) : ''); e.target.select(); }}
          onChange={(e) => { setTxt(e.target.value); const p = parseColor(e.target.value); if (p) onChange(toHex(p)); }} onBlur={() => setTxt(null)} aria-label={label} spellCheck={false} />
      </div>
      {open && (
        <div className="pe-pick">
          <div className="pe-sv" ref={sv} style={{ background: pure }} onPointerDown={drag(sv, (x, y) => emit({ ...hsv, s: x, v: 1 - y }))}>
            <i style={{ left: hsv.s * 100 + '%', top: (1 - hsv.v) * 100 + '%', background: solid }} />
          </div>
          <div className="pe-bar hue" ref={hue} onPointerDown={drag(hue, (x) => emit({ ...hsv, h: x * 360 }))}><i style={{ left: (hsv.h / 360) * 100 + '%', background: pure }} /></div>
          <div className="pe-bar alpha" ref={alp} style={{ '--c': solid }} onPointerDown={drag(alp, (x) => emit(hsv, Math.round(x * 100) / 100))}><i style={{ left: cur.a * 100 + '%' }} /></div>
          <div className="pe-sws">
            {auto && <button type="button" className={'pe-swa' + (!value ? ' on' : '')} onClick={() => onChange('')}>{t('peAuto')}</button>}
            {[...new Set(swatches.filter(Boolean).map((x) => x.toLowerCase()))].slice(0, 10).map((s) => <button type="button" key={s} className="pe-sw2" style={{ '--c': s }} aria-label={s} onClick={() => { const p = parseColor(s); if (p) { setHsv(rgb2hsv(p)); onChange(toHex(p)); } }} />)}
            <span className="pe-a">{Math.round(cur.a * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

// Text input with B / I / accent buttons that wrap the selection in **, * or ==.
export function TextField({ label, value, onChange, area, rows = 3, placeholder }) {
  const ref = useRef(null);
  const wrap = (m) => {
    const el = ref.current; if (!el) return;
    const a = el.selectionStart, b = el.selectionEnd, v = value || '';
    if (a === b) { onChange(v + m + t('peWord') + m); return; }
    const inner = v.slice(a, b);
    const on = v.slice(a - m.length, a) === m && v.slice(b, b + m.length) === m;
    const next = on ? v.slice(0, a - m.length) + inner + v.slice(b + m.length) : v.slice(0, a) + m + inner + m + v.slice(b);
    onChange(next);
    requestAnimationFrame(() => { el.focus(); const s = on ? a - m.length : a + m.length; el.setSelectionRange(s, s + inner.length); });
  };
  const Tag = area ? 'textarea' : 'input';
  return (
    <div className="pe-f pe-tx">
      <span>{label}<span className="pe-fmt" role="toolbar" aria-label={t('peFormat')}>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('**')} title={t('peBold')}><b>B</b></button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('*')} title={t('peItalic')}><i>I</i></button>
        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => wrap('==')} title={t('peMark')}><u>A</u></button>
      </span></span>
      <Tag ref={ref} className="input" aria-label={label || placeholder} rows={area ? rows : undefined} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

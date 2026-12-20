import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SHAPES } from '../../lib/site.js';
import { ShapeIcon, shapeName } from './Shapes.jsx';

/* The right-click menu (PC). items: { label, kbd, run, danger, disabled } | 'sep'
   | { shapes: fn } (a row of the four shapes) | { title } (a small heading).
   Arrow keys move, Enter runs, Escape or a click outside closes it. */
export default function ContextMenu({ x, y, items, onClose }) {
  const box = useRef(null);
  const [pos, setPos] = useState({ left: x, top: y, ready: false });
  useLayoutEffect(() => {
    const el = box.current; if (!el) return;
    const r = el.getBoundingClientRect(), m = 8;
    const left = x + r.width > innerWidth - m ? Math.max(m, x - r.width) : x;
    const top = y + r.height > innerHeight - m ? Math.max(m, innerHeight - m - r.height) : y;
    setPos({ left, top, ready: true });
  }, [x, y]);
  useEffect(() => {
    const first = box.current && box.current.querySelector('button:not(:disabled)');
    if (first) first.focus({ preventScroll: true });
    const out = (e) => { if (box.current && !box.current.contains(e.target)) onClose(); };
    const key = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); return; }
      if (e.key === 'Tab') { e.preventDefault(); return; }
      const bs = [...box.current.querySelectorAll('button:not(:disabled)')];
      const i = bs.indexOf(document.activeElement);
      const go = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (go) { e.preventDefault(); e.stopPropagation(); bs[(i + go + bs.length) % bs.length].focus(); }
      else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); bs[e.key === 'Home' ? 0 : bs.length - 1].focus(); }
      else if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key !== 'Enter' && e.key !== ' ') e.stopPropagation();
    };
    const away = () => onClose();
    document.addEventListener('pointerdown', out, true); document.addEventListener('keydown', key, true);
    window.addEventListener('blur', away); window.addEventListener('resize', away);
    return () => {
      document.removeEventListener('pointerdown', out, true); document.removeEventListener('keydown', key, true);
      window.removeEventListener('blur', away); window.removeEventListener('resize', away);
    };
  }, [onClose]);
  const run = (fn) => { onClose(); fn(); };
  return (
    <div className="pe-cm" ref={box} role="menu" aria-label={t('cmMenu')} style={{ left: pos.left, top: pos.top, visibility: pos.ready ? 'visible' : 'hidden' }}
      onContextMenu={(e) => e.preventDefault()}>
      {items.filter(Boolean).map((it, i) => {
        if (it === 'sep') return <div key={i} className="pe-cms" role="separator" />;
        if (it.title) return <p key={i} className="pe-cmh">{it.title}</p>;
        if (it.shapes) return (
          <div key={i} className="pe-cmshp" role="group" aria-label={t('shpTool')}>
            {SHAPES.map((s) => <button key={s} role="menuitem" title={shapeName(s)} aria-label={t('shpAddX').replace('{x}', shapeName(s))} onClick={() => run(() => it.shapes(s))}><ShapeIcon s={s} size={18} /></button>)}
          </div>
        );
        return (
          <button key={i} role="menuitem" className={it.danger ? 'del' : undefined} disabled={it.disabled} onClick={() => run(it.run)}>
            <span>{it.label}</span>{it.kbd && <kbd>{it.kbd}</kbd>}
          </button>
        );
      })}
    </div>
  );
}

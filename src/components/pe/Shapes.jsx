import { useEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SHAPES, shapeLocked } from '../../lib/site.js';
import { Seg, Field, Range, ColorField } from './controls.jsx';

// little drawings of each shape, for the toolbar, the menu and the layer list
const SHAPE_D = {
  square: 'M5 5h14v14H5z',
  rect: 'M3 7h18v10H3z',
  circle: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  triangle: 'M12 4l9 16H3z'
};
export const ShapeIcon = ({ s, size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d={SHAPE_D[s] || SHAPE_D.square} /></svg>;
export const shapeName = (s) => t('shp_' + (SHAPES.includes(s) ? s : 'square'));

// "Shapes" in the top bar: four buttons in a small panel
export function ShapeTool({ onAdd }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const first = box.current && box.current.querySelector('.pe-shpop button'); if (first) first.focus();
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setOpen(false); } };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc, true); };
  }, [open]);
  return (
    <span className="pe-shp" ref={box}>
      <button className="pe-ib pe-insb" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((v) => !v)} title={t('shpTool')}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M3 11h8v8H3zM16.5 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM17 14l4.5 7h-9z" /></svg>
        <span>{t('shpTool')}</span>
      </button>
      {open && (
        <div className="pe-shpop" role="group" aria-label={t('shpTool')}>
          {SHAPES.map((s) => <button key={s} onClick={() => { onAdd(s); setOpen(false); }}><ShapeIcon s={s} size={22} /><span>{shapeName(s)}</span></button>)}
          <p className="pe-hint">{t('shpHint')}</p>
        </div>
      )}
    </span>
  );
}

// the inspector part for a selected shape: which shape, fill, border, corners, shadow
export function ShapePanel({ x, setItem, setItemS, palette }) {
  const s = x.s || {};
  const sh = SHAPES.includes(x.shape) ? x.shape : 'square';
  const turn = (to) => {
    if (to === sh) return;
    const w = x.w || 0.2;
    setItem({ shape: to, h: shapeLocked(to) ? w : shapeLocked(sh) ? (to === 'rect' ? w * 0.6 : w * 0.88) : x.h || w });
  };
  return (
    <>
      <div className="pe-tgroup"><p className="pe-h">{t('shpKind')}</p>
        <div className="pe-tiles c4" role="group" aria-label={t('shpKind')}>
          {SHAPES.map((k) => <button key={k} className="pe-tile" aria-pressed={sh === k} onClick={() => turn(k)}><ShapeIcon s={k} size={22} /><span>{shapeName(k)}</span></button>)}
        </div></div>
      <ColorField label={t('shpFill')} value={s.fill || ''} onChange={(v) => setItemS({ fill: v })} swatches={palette} auto />
      <Range label={t('peBorderW')} value={s.bw || 0} min={0} max={24} onChange={(v) => setItemS({ bw: v || null })} unit="px" />
      {s.bw > 0 && <ColorField label={t('peBorderC')} value={s.bc || ''} onChange={(v) => setItemS({ bc: v })} swatches={palette} auto />}
      {(sh === 'square' || sh === 'rect') && <Range label={t('peRadius')} value={s.radius || 0} min={0} max={200} onChange={(v) => setItemS({ radius: v || null })} unit="px" />}
      <Field label={t('peShadow')}><Seg value={s.shadow || ''} items={['', 'soft', 'float', 'hard', 'glow']} onChange={(v) => setItemS({ shadow: v })} label={t('peShadow')} names={(v) => t('peSh_' + (v || 'none'))} /></Field>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SHAPES } from '../../lib/site.js';
import { ShapeIcon, shapeName } from './Shapes.jsx';

// The tools at the left of the page: pick a tool, then drag on the page to draw that element.
const D = {
  select: 'M5 3l6.5 17 2.4-7.1L21 10.5z',
  text: 'M5 5h14M12 5v14M9 19h6',
  btn: 'M3 8h18v8H3zM8 12h8',
  pic: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01',
  hand: 'M8 11V5.5a1.5 1.5 0 0 1 3 0V10M11 10V4.5a1.5 1.5 0 0 1 3 0V10M14 10V6a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7c-2.4 0-4-1-5.3-2.8L3 14.3a1.5 1.5 0 0 1 2.4-1.8L8 15V8a1.5 1.5 0 0 1 3 0'
};
export const TOOL_KEYS = { v: 'select', t: 'text', b: 'btn', i: 'pic', h: 'hand' };
const KEY_OF = { select: 'V', text: 'T', btn: 'B', pic: 'I', hand: 'H' };
const Svg = ({ d, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

export default function ToolStrip({ tool, setTool, row }) {
  const [shp, setShp] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!shp) return undefined;
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setShp(false); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); setShp(false); } };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc, true); };
  }, [shp]);
  const isShape = String(tool).startsWith('shape:');
  const btn = (id) => (
    <button key={id} className="v4-tool" aria-pressed={tool === id} onClick={() => setTool(id)}
      aria-label={t('v4T_' + id)} title={t('v4T_' + id) + ' (' + KEY_OF[id] + ')' + (id !== 'select' && id !== 'hand' ? ' · ' + t('v4DrawHint') : '')}>
      <Svg d={D[id]} />
    </button>
  );
  return (
    <div className={'v4-tools' + (row ? ' row' : '')} role="toolbar" aria-label={t('v4Tools')} aria-orientation={row ? 'horizontal' : 'vertical'} ref={box} data-tour="tools">
      {btn('select')}
      <i className="v4-sep" aria-hidden="true" />
      {btn('text')}{btn('btn')}{btn('pic')}
      <span className="v4-shp">
        <button className="v4-tool" aria-pressed={isShape} aria-expanded={shp} aria-haspopup="true" onClick={() => setShp((v) => !v)} aria-label={t('shpTool')} title={t('shpTool')}>
          {isShape ? <ShapeIcon s={tool.slice(6)} size={20} /> : <ShapeIcon s="circle" size={20} />}
        </button>
        {shp && (
          <div className="v4-shpop" role="group" aria-label={t('shpTool')}>
            {SHAPES.map((s) => <button key={s} aria-pressed={tool === 'shape:' + s} onClick={() => { setTool('shape:' + s); setShp(false); }}><ShapeIcon s={s} size={22} /><span>{shapeName(s)}</span></button>)}
          </div>
        )}
      </span>
      <i className="v4-sep" aria-hidden="true" />
      {btn('hand')}
    </div>
  );
}

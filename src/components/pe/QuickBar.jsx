import { t } from '../../lib/i18n.jsx';
import { TSIZES, setTextSize, ROLES, fontInfo } from '../../lib/site.js';
import FontPicker from './FontPicker.jsx';
import { roleOf, tidy } from './Inspector.jsx';

const I = {
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  left: 'M4 6h16M4 12h10M4 18h13', center: 'M4 6h16M7 12h10M5 18h14', right: 'M4 6h16M10 12h10M7 18h13',
  more: 'M6 9l6 6 6-6',
  snap: 'M4 4v16M4 12h9M13 8v8M18 6v12', guides: 'M3 12h4M10 12h4M17 12h4M12 3v4M12 10v4M12 17v4', grid: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16M15 4v16',
  fwd: 'M8 8h12v12H8zM4 4h10v3M4 4v10h3', back: 'M4 4h12v12H4zM20 8v12H8v-3', dup: 'M8 8h12v12H8zM4 16V4h12',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', unlock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 7.5-2',
  minus: 'M5 12h14', plus: 'M12 5v14M5 12h14'
};
const Svg = ({ d, size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// A colour chip that opens the system colour picker.
function Chip({ label, value, onChange, find }) {
  return (
    <label className="pe-qchip" data-find={find} title={t('qbColour').replace('{x}', label)}>
      <span className="sw" style={{ background: value }} aria-hidden="true" />
      <span className="nm">{label}</span>
      <input type="color" value={/^#[0-9a-f]{6}$/i.test(value || '') ? value : '#000000'} onChange={(e) => onChange(e.target.value)} aria-label={t('qbColour').replace('{x}', label)} />
    </label>
  );
}

/* The always-there tools: theme, colours, font, size, bold/italic, align and Link.
   Font, size, text colour, bold, italic and align change the selection when one is picked,
   otherwise the whole page; the chip at the start says which. */
export default function QuickBar({ c, set, selB, item, editBlock, custom, onLink, linking, narrow, snap, setSnap, guides, setGuides, grid, setGrid, onArrange, zoom, setZoom, fitK }) {
  const x = selB && selB.t === 'free' && item ? (selB.items || []).find((y) => y.id === item) : null;
  const rr = selB ? (x ? (x.k === 'text' ? roleOf(selB, x) : x.k === 'btn' ? ['button', 1] : null) : roleOf(selB)) : null;
  const own = (x ? x.s : selB && selB.s) || {};
  const setOwn = (p) => (x
    ? editBlock(selB.id, (bb) => ({ items: (bb.items || []).map((y) => (y.id === x.id ? { ...y, s: tidy({ ...(y.s || {}), ...p }) } : y)) }))
    : editBlock(selB.id, (bb) => ({ s: tidy({ ...(bb.s || {}), ...p }) })));
  const scoped = !!rr;
  const base = rr ? { ...c.type[rr[0]], size: Math.round(c.type[rr[0]].size * rr[1]) } : null;
  const v = (k) => (own[k] != null && own[k] !== '' ? own[k] : base[k]);

  const font = scoped ? v('font') : c.type.body.font;
  const setFont = (f) => (scoped ? setOwn({ font: f }) : set((cur) => { const type = { ...cur.type }; for (const r of ROLES) type[r] = { ...type[r], font: f }; return { type }; }));
  const sizeNow = scoped ? (Object.keys(TSIZES).find((k) => Math.round(base.size * TSIZES[k]) === v('size')) || '') : (c.tsize || 'M');
  const setSize = (k) => (scoped ? setOwn({ size: k === 'M' ? null : Math.round(base.size * TSIZES[k]) }) : set((cur) => setTextSize(cur, k)));
  const bold = scoped && v('weight') >= 600, ital = scoped && !!v('italic');
  const fi = scoped ? fontInfo(v('font'), custom) : null;
  const alignOf = selB && !x ? selB.align || '' : c.align;
  const setAlign = (a) => (selB && !x ? editBlock(selB.id, () => ({ align: a })) : set({ align: a }));
  const textColour = scoped ? v('color') || c.text : c.text;
  const setText = (col) => (scoped ? setOwn({ color: col }) : set({ text: col }));
  const scope = !selB ? t('qbWhole') : x ? (x.name || (x.k === 'text' ? t('peB_text') : x.k === 'shape' ? t('shp_' + (x.shape || 'square')) : x.k === 'file' ? t('pePiece') : t('v4K_' + x.k))) : (selB.name || t('peB_' + selB.t));
  const freeX = !!(x && selB.t === 'free');
  const sizePx = scoped ? v('size') : null;
  const pct = Math.round((zoom || fitK) * 100);
  const zoomTo = (k) => setZoom(Math.min(2, Math.max(0.25, Math.round(k * 20) / 20)));

  return (
    <div className="pe-qbar" role="toolbar" aria-label={t('qbStyle')} data-tour="qbar">
      <span className={'pe-scope' + (selB ? ' on' : '')} title={scope}>{scope}</span>
      <div className="pe-qg" role="group" aria-label={t('peColours')}>
        <Chip label={t('qbPage')} value={c.bg.c1} onChange={(col) => set((cur) => ({ bg: { ...cur.bg, c1: col } }))} find="pageC" />
        <Chip label={t('qbText')} value={textColour} onChange={setText} find="textC" />
        <Chip label={t('qbAccent')} value={c.accent} onChange={(col) => set({ accent: col })} find="accent" />
      </div>
      <div className="pe-qfont" data-find="font" title={scoped ? undefined : t('qbFontAll')}><FontPicker value={font} onChange={setFont} custom={custom} /></div>
      <div className="pe-qg" role="group" aria-label={t('qbSize')} data-find="size">
        {narrow
          ? <button className="pe-qb" aria-label={t('qbSize') + ' ' + (sizeNow || 'M')} onClick={() => { const ks = Object.keys(TSIZES); setSize(ks[(ks.indexOf(sizeNow || 'M') + 1) % ks.length]); }}>{sizeNow || 'M'}</button>
          : freeX && sizePx
            ? <label className="pe-qnum" title={t('qbSize') + ' (px)'}><input inputMode="numeric" value={sizePx} aria-label={t('qbSize') + ' (px)'} onChange={(e) => { const n = parseInt(e.target.value, 10); if (n >= 6 && n <= 400) setOwn({ size: n }); }} onKeyDown={(e) => { const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (d) { e.preventDefault(); setOwn({ size: Math.min(400, Math.max(6, sizePx + d * (e.shiftKey ? 10 : 1))) }); } }} /><span>px</span></label>
            : Object.keys(TSIZES).map((k, i) => <button key={k} className="pe-qb pe-sz" style={{ fontSize: 11 + i * 2 }} aria-pressed={sizeNow === k} aria-label={t('qbSize') + ' ' + k} onClick={() => setSize(k)}>{k}</button>)}
      </div>
      <div className="pe-qg" role="group" aria-label={t('qbStyle')}>
        <button className="pe-qb" style={{ fontWeight: 800 }} disabled={!scoped} aria-pressed={bold} aria-label={t('peBold')} title={scoped ? t('peBold') : t('qbPickText')} onClick={() => setOwn({ weight: bold ? null : Math.min(700, fi ? fi.w[1] : 700) })}>B</button>
        <button className="pe-qb" style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif' }} disabled={!scoped || !(fi && fi.ital)} aria-pressed={ital} aria-label={t('peItalic')} title={scoped ? t('peItalic') : t('qbPickText')} onClick={() => setOwn({ italic: ital ? null : true })}>I</button>
        {!narrow && ['left', 'center', 'right'].map((a) => <button key={a} className="pe-qb" aria-pressed={alignOf === a} aria-label={t('peAlign') + ': ' + t('pe_' + a)} title={t('pe_' + a)} onClick={() => setAlign(a)}><Svg d={I[a]} /></button>)}
      </div>
      {!narrow && <div className="pe-qg" role="group" aria-label={t('v4Snapping')}>
        <button className="pe-qb" aria-pressed={snap} onClick={() => setSnap(!snap)} aria-label={t('v4Snap')} title={t('v4Snap') + ' · ' + t('v4AltHint')}><Svg d={I.snap} /></button>
        <button className="pe-qb" aria-pressed={guides} onClick={() => setGuides(!guides)} aria-label={t('v4Guides')} title={t('v4Guides')}><Svg d={I.guides} /></button>
        <button className="pe-qb" aria-pressed={grid.on} onClick={() => setGrid((g) => ({ ...g, on: !g.on }))} aria-label={t('peGridShow')} title={t('peGridShow')}><Svg d={I.grid} /></button>
      </div>}
      <div className="pe-qg" role="group" aria-label={t('v4Arrange')}>
        <button className="pe-qb" disabled={!freeX} onClick={() => onArrange('fwd')} aria-label={t('peIForward')} title={t('peIForward') + ' (])'}><Svg d={I.fwd} /></button>
        <button className="pe-qb" disabled={!freeX} onClick={() => onArrange('back')} aria-label={t('peIBackward')} title={t('peIBackward') + ' ([)'}><Svg d={I.back} /></button>
        <button className="pe-qb" disabled={!selB} onClick={() => onArrange('dup')} aria-label={t('peDuplicate')} title={t('peDuplicate') + ' (Ctrl+D)'}><Svg d={I.dup} /></button>
        <button className="pe-qb" disabled={!freeX} aria-pressed={!!(x && x.lock)} onClick={() => onArrange('lock')} aria-label={t('v4Lock')} title={t('v4Lock')}><Svg d={x && x.lock ? I.lock : I.unlock} /></button>
      </div>
      {narrow && <button className={'pe-qb pe-qlinks' + (linking ? ' on' : '')} onClick={onLink} aria-pressed={linking} aria-label={t('qbLink')} data-tour="link"><Svg d={I.link} size={18} /></button>}
      {!narrow && <>
        <span className="pe-fill" />
        <div className="pe-qg v4-zoom" role="group" aria-label={t('v4Zoom')}>
          <button className="pe-qb" onClick={() => zoomTo((zoom || fitK) - 0.1)} aria-label={t('v4ZoomOut')} title={t('v4ZoomOut')}><Svg d={I.minus} /></button>
          <button className="pe-qb v4-zpct" onClick={() => setZoom(null)} aria-label={t('v4ZoomFit') + ' · ' + pct + '%'} title={t('v4ZoomFit')} aria-pressed={!zoom}>{pct}%</button>
          <button className="pe-qb" onClick={() => zoomTo((zoom || fitK) + 0.1)} aria-label={t('v4ZoomIn')} title={t('v4ZoomIn')}><Svg d={I.plus} /></button>
        </div>
        <button className={'pe-qlink' + (linking ? ' on' : '')} onClick={onLink} aria-pressed={linking} data-tour="link" data-find="link" title={t('tour4b')}>
          <Svg d={I.link} size={17} /><span>{t('qbLink')}</span><kbd>{t('qbHoldCtrl')}</kbd>
        </button>
      </>}
    </div>
  );
}

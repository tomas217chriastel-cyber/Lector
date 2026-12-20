import { t } from '../../lib/i18n.jsx';
import { PRESETS, presetCfg, applyPreset, bgOf, TSIZES, setTextSize, ROLES, fontInfo } from '../../lib/site.js';
import FontPicker from './FontPicker.jsx';
import { roleOf, tidy } from './Inspector.jsx';

const I = {
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  left: 'M4 6h16M4 12h10M4 18h13', center: 'M4 6h16M7 12h10M5 18h14', right: 'M4 6h16M10 12h10M7 18h13',
  more: 'M6 9l6 6 6-6'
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
export default function QuickBar({ c, set, setC, selB, item, editBlock, custom, onLink, linking, onMoreThemes, narrow }) {
  const x = selB && selB.t === 'free' && item ? (selB.items || []).find((y) => y.id === item) : null;
  const rr = selB ? (x ? (x.k === 'text' ? roleOf(selB, x) : null) : roleOf(selB)) : null;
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
  const scope = !selB ? t('qbWhole') : x ? (x.name || (x.k === 'text' ? t('peB_text') : x.k === 'shape' ? t('shp_' + (x.shape || 'square')) : t('pePiece'))) : (selB.name || t('peB_' + selB.t));
  const shown = narrow ? PRESETS.slice(0, 1) : PRESETS.slice(0, 4);

  return (
    <div className="pe-qbar" role="toolbar" aria-label={t('qbStyle')} data-tour="qbar">
      <span className={'pe-scope' + (selB ? ' on' : '')} title={scope}>{scope}</span>
      <div className="pe-qg" role="group" aria-label={t('qbTheme')} data-find="theme">
        {!narrow && shown.map((pr) => {
          const cf = presetCfg(pr.id);
          return <button key={pr.id} className={'pe-qdot' + (c.preset === pr.id ? ' on' : '')} style={{ background: bgOf(cf.bg) }} aria-pressed={c.preset === pr.id} aria-label={t('qbTheme') + ': ' + pr.name} title={pr.name} onClick={() => setC((cur) => applyPreset(cur, pr.id))}><i style={{ background: cf.accent }} /></button>;
        })}
        <button className="pe-qb" onClick={onMoreThemes} aria-label={t('qbMoreThemes')} title={t('qbMoreThemes')}>
          {narrow ? <span className="pe-qdot on" style={{ background: c.bg.c1 }}><i style={{ background: c.accent }} /></span> : <Svg d={I.more} size={14} />}
        </button>
      </div>
      <div className="pe-qg" role="group" aria-label={t('peColours')}>
        <Chip label={t('qbPage')} value={c.bg.c1} onChange={(col) => set((cur) => ({ bg: { ...cur.bg, c1: col } }))} find="pageC" />
        <Chip label={t('qbText')} value={textColour} onChange={setText} find="textC" />
        <Chip label={t('qbAccent')} value={c.accent} onChange={(col) => set({ accent: col })} find="accent" />
      </div>
      <div className="pe-qfont" data-find="font" title={scoped ? undefined : t('qbFontAll')}><FontPicker value={font} onChange={setFont} custom={custom} /></div>
      <div className="pe-qg" role="group" aria-label={t('qbSize')} data-find="size">
        {narrow
          ? <button className="pe-qb" aria-label={t('qbSize') + ' ' + (sizeNow || 'M')} onClick={() => { const ks = Object.keys(TSIZES); setSize(ks[(ks.indexOf(sizeNow || 'M') + 1) % ks.length]); }}>{sizeNow || 'M'}</button>
          : Object.keys(TSIZES).map((k, i) => <button key={k} className="pe-qb pe-sz" style={{ fontSize: 11 + i * 2 }} aria-pressed={sizeNow === k} aria-label={t('qbSize') + ' ' + k} onClick={() => setSize(k)}>{k}</button>)}
      </div>
      <div className="pe-qg" role="group" aria-label={t('qbStyle')}>
        <button className="pe-qb" style={{ fontWeight: 800 }} disabled={!scoped} aria-pressed={bold} aria-label={t('peBold')} title={scoped ? t('peBold') : t('qbPickText')} onClick={() => setOwn({ weight: bold ? null : Math.min(700, fi ? fi.w[1] : 700) })}>B</button>
        <button className="pe-qb" style={{ fontStyle: 'italic', fontFamily: 'Georgia, serif' }} disabled={!scoped || !(fi && fi.ital)} aria-pressed={ital} aria-label={t('peItalic')} title={scoped ? t('peItalic') : t('qbPickText')} onClick={() => setOwn({ italic: ital ? null : true })}>I</button>
        {!narrow && ['left', 'center', 'right'].map((a) => <button key={a} className="pe-qb" aria-pressed={alignOf === a} aria-label={t('peAlign') + ': ' + t('pe_' + a)} title={t('pe_' + a)} onClick={() => setAlign(a)}><Svg d={I[a]} /></button>)}
      </div>
      {narrow && <button className={'pe-qb pe-qlinks' + (linking ? ' on' : '')} onClick={onLink} aria-pressed={linking} aria-label={t('qbLink')} data-tour="link"><Svg d={I.link} size={18} /></button>}
      {!narrow && <>
        <span className="pe-fill" />
        <button className={'pe-qlink' + (linking ? ' on' : '')} onClick={onLink} aria-pressed={linking} data-tour="link" data-find="link" title={t('tour4b')}>
          <Svg d={I.link} size={17} /><span>{t('qbLink')}</span><kbd>{t('qbHoldCtrl')}</kbd>
        </button>
      </>}
    </div>
  );
}

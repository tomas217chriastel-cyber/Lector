import { useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { CASES, FREE_ROLES, TEXT_KEYS, fontInfo, LOOKS, slugify, shapeLocked } from '../../lib/site.js';
import { ShapePanel, shapeName } from './Shapes.jsx';
import Icon from '../Icon.jsx';
import { Seg, Field, Range, Toggle, ColorField, TextField } from './controls.jsx';
import FontPicker from './FontPicker.jsx';
import { BIcon, BlockEditor } from './Blocks.jsx';

// Which text style an element starts from, and how much its size is scaled.
export function roleOf(b, x) {
  if (x) return x.role === 'h1' ? ['title', 0.75] : x.role === 'h2' ? ['title', 0.45] : x.role === 'lead' ? ['tagline', 1] : ['body', 1];
  if (b.t === 'heading') return ['title', [1, 0.5, 0.3][(b.level || 2) - 1] || 0.5];
  if (b.t === 'text') return b.style === 'lead' ? ['tagline', 1] : ['body', b.style === 'small' ? 13 / 16 : 1];
  if (b.t === 'links') return ['button', 1];
  return null;
}
// drop empty values; no keys left -> undefined, so the saved design stays small
export const tidy = (o) => { const n = {}; for (const k in o) if (o[k] != null && o[k] !== '') n[k] = o[k]; return Object.keys(n).length ? n : undefined; };

function Group({ title, children, open = true }) {
  return <details className="pe-more pe-ig" open={open}><summary>{title}</summary><div className="pe-mb">{children}</div></details>;
}
// a small number box; empty means "automatic"
function Num({ label, value, onChange, placeholder, min = 0, max = 2400 }) {
  const [txt, setTxt] = useState(null);
  return (
    <label className="pe-n"><span>{label}</span>
      <input inputMode="numeric" value={txt != null ? txt : value != null ? String(value) : ''} placeholder={placeholder}
        onFocus={(e) => { setTxt(e.target.value); e.target.select(); }} onBlur={() => setTxt(null)}
        onChange={(e) => { setTxt(e.target.value); const v = e.target.value.trim(); if (v === '') onChange(null); else { const n = parseFloat(v); if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, Math.round(n)))); } }}
        onKeyDown={(e) => { const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0; if (!d) return; e.preventDefault(); const n = Math.min(max, Math.max(min, (value || 0) + d * (e.shiftKey ? 10 : 1))); setTxt(String(n)); onChange(n); }} />
    </label>
  );
}

function TextStyle({ s, base, set, custom, palette, onSave }) {
  const v = (k) => (s[k] != null && s[k] !== '' ? s[k] : base[k]);
  const fi = fontInfo(v('font'), custom);
  const own = TEXT_KEYS.some((k) => s[k] != null && s[k] !== '');
  return (
    <Group title={t('peIText')}>
      <Field label={t('peFont')}><FontPicker value={v('font')} onChange={(x) => set({ font: x })} custom={custom} /></Field>
      {fi.w[0] < fi.w[1] && <Range label={t('peWeight')} value={Math.min(fi.w[1], Math.max(fi.w[0], v('weight')))} min={fi.w[0]} max={fi.w[1]} step={50} onChange={(x) => set({ weight: x })} />}
      <Range label={t('peFontSize')} value={v('size')} min={8} max={220} onChange={(x) => set({ size: x })} unit="px" />
      <Range label={t('peLeading')} value={v('lead')} min={0.7} max={2.4} step={0.05} onChange={(x) => set({ lead: x })} />
      <Range label={t('peTracking')} value={v('track')} min={-0.12} max={0.4} step={0.005} onChange={(x) => set({ track: x })} unit="em" />
      <Field label={t('peCase')}><Seg value={v('case')} items={CASES} onChange={(x) => set({ case: x })} label={t('peCase')} names={(x) => ({ none: 'Aa', uppercase: 'AA', lowercase: 'aa', capitalize: 'Ab' }[x])} /></Field>
      {fi.ital && <Toggle label={t('peItalic')} value={v('italic')} onChange={(x) => set({ italic: x })} />}
      <ColorField label={t('peTypeColour')} value={s.color || ''} onChange={(x) => set({ color: x })} swatches={palette} auto />
      {own && <div className="trow">
        <button className="btn sm ghost" onClick={onSave}>{t('peISaveStyle')}</button>
        <button className="btn sm ghost" onClick={() => set(Object.fromEntries(TEXT_KEYS.map((k) => [k, null])))}>{t('peIReset')}</button>
      </div>}
      {own && <p className="pe-hint">{t('peISaveHint')}</p>}
    </Group>
  );
}

function Box({ b, set, setS, palette }) {
  const s = b.s || {};
  return (
    <>
      <Group title={t('peIBox')}>
        {b.t !== 'spacer' && <Field label={t('peWidth')}><Seg value={b.w || ''} items={['', 'narrow', 'full']} onChange={(v) => set({ w: v })} label={t('peWidth')} names={(v) => t('peW_' + (v || 'page'))} /></Field>}
        <div className="pe-4">
          <Num label={t('peIMaxW')} value={s.mw} placeholder={t('peAuto')} min={120} onChange={(v) => setS({ mw: v })} />
        </div>
        <p className="pe-h">{t('pePadding')}</p>
        <div className="pe-4">
          <Num label={t('peITop')} value={b.pt} placeholder="0" max={400} onChange={(v) => set({ pt: v })} />
          <Num label={t('peIRight')} value={s.pr} placeholder={t('peAuto')} max={400} onChange={(v) => setS({ pr: v })} />
          <Num label={t('peIBottom')} value={b.pb} placeholder="0" max={400} onChange={(v) => set({ pb: v })} />
          <Num label={t('peILeft')} value={s.pl} placeholder={t('peAuto')} max={400} onChange={(v) => setS({ pl: v })} />
        </div>
      </Group>
      <Group title={t('peIFill')}>
        <ColorField label={t('peSecBg')} value={b.bgc || ''} onChange={(v) => set({ bgc: v })} swatches={palette} auto />
        <ColorField label={t('peIBoxFill')} value={s.fill || ''} onChange={(v) => setS({ fill: v })} swatches={palette} auto />
        <Range label={t('peRadius')} value={s.radius || 0} min={0} max={64} onChange={(v) => setS({ radius: v || null })} unit="px" />
        <Range label={t('peBorderW')} value={s.bw || 0} min={0} max={12} onChange={(v) => setS({ bw: v || null })} unit="px" />
        {s.bw > 0 && <ColorField label={t('peBorderC')} value={s.bc || ''} onChange={(v) => setS({ bc: v })} swatches={palette} auto />}
      </Group>
      <Group title={t('peIEffects')}>
        <Field label={t('peShadow')}><Seg value={s.shadow || ''} items={['', 'soft', 'float', 'hard']} onChange={(v) => setS({ shadow: v })} label={t('peShadow')} names={(v) => t('peSh_' + (v || 'none'))} /></Field>
        <Range label={t('peOpacity')} value={s.op != null ? s.op : 1} min={0.05} max={1} step={0.05} onChange={(v) => setS({ op: v === 1 ? null : v })} />
      </Group>
      <Group title={t('peVis')} open={false}>
        <Field label={t('peVis')}><Seg value={b.vis || ''} items={['', 'desktop', 'phone']} onChange={(v) => set({ vis: v })} label={t('peVis')} names={(v) => t('peVis_' + (v || 'all'))} /></Field>
      </Group>
    </>
  );
}

// A free element: exact position, size, turn, layer order and alignment.
function ItemPanel({ b, x, setItem, setItemS, media, palette }) {
  const items = b.items || [];
  const w = x.w || 0.4, pct = (v) => Math.round(v * 1000) / 10;
  const f = x.k === 'file' && media.find((m) => m.id === x.fid);
  const zs = items.map((y) => y.z || 0), top = Math.max(0, ...zs);
  return (
    <Group title={t('peIElement')}>
      {x.k === 'text'
        ? <><TextField label={t('peB_text')} value={x.text} onChange={(v) => setItem({ text: v })} area rows={2} />
          <Field label={t('peTStyle')}><Seg value={x.role || 'body'} items={FREE_ROLES} onChange={(v) => setItem({ role: v })} label={t('peTStyle')} names={(v) => t('peFR_' + v)} /></Field></>
        : x.k === 'shape' ? <ShapePanel x={x} setItem={setItem} setItemS={setItemS} palette={palette} />
        : <div className="pe-frow"><span className="pe-th">{f && f.thumbUrl && <img src={f.thumbUrl} alt="" />}</span><span className="pe-fn">{f ? f.name : '—'}</span></div>}
      <div className="pe-4">
        <Num label="X %" value={pct(x.x || 0)} max={100} onChange={(v) => setItem({ x: Math.min(1 - w, (v || 0) / 100) })} />
        <Num label="Y %" value={pct(x.y || 0)} max={400} onChange={(v) => setItem({ y: (v || 0) / 100 })} />
        <Num label={t('peIWidthPct')} value={pct(w)} min={x.k === 'shape' ? 2 : 5} max={100} onChange={(v) => { const nw = Math.max(x.k === 'shape' ? 0.02 : 0.05, (v || 40) / 100); setItem({ w: nw, x: Math.min(x.x || 0, 1 - nw), ...(x.k === 'shape' && shapeLocked(x.shape) ? { h: nw } : {}) }); }} />
        {x.k === 'shape' && !shapeLocked(x.shape) && <Num label={t('shpHeightPct')} value={pct(x.h || w)} min={2} max={200} onChange={(v) => setItem({ h: Math.max(0.02, (v || 20) / 100) })} />}
        <Num label={t('peRotate') + ' °'} value={x.rt || 0} min={-180} max={180} onChange={(v) => setItem({ rt: v || 0 })} />
      </div>
      <div className="pe-al" role="group" aria-label={t('peAlign')}>
        {[['left', 0], ['center', (1 - w) / 2], ['right', 1 - w]].map(([k, v]) => <button key={k} onClick={() => setItem({ x: Math.round(v * 1000) / 1000 })}>{t('pe_' + k)}</button>)}
      </div>
      <Range label={t('peOpacity')} value={x.op != null ? x.op : 1} min={0.05} max={1} step={0.05} onChange={(v) => setItem({ op: v })} />
      <p className="pe-h">{t('peILayer')}</p>
      <div className="pe-al" role="group" aria-label={t('peILayer')}>
        <button onClick={() => setItem({ z: 0 })} title="Shift+[">{t('peBack')}</button>
        <button onClick={() => setItem({ z: Math.max(0, (x.z || 0) - 1) })} title="[">{t('peIBackward')}</button>
        <button onClick={() => setItem({ z: (x.z || 0) + 1 })} title="]">{t('peIForward')}</button>
        <button onClick={() => setItem({ z: top + 1 })} title="Shift+]">{t('peFront')}</button>
      </div>
    </Group>
  );
}

// Buttons: how they look and how round they are, shown as small pictures of the result.
function Looks({ b, set }) {
  const look = b.look || 'outline', corner = b.corner || 'pill';
  return (
    <>
      <div className="pe-tgroup"><p className="pe-h">{t('inLook')}</p>
        <div className="pe-tiles c4" role="group" aria-label={t('inLook')}>
          {LOOKS.map((k) => <button key={k} className="pe-tile" aria-pressed={look === k} onClick={() => set({ look: k === 'outline' ? null : k })}><i className={'lk-' + k} aria-hidden="true" /><span>{t('look_' + k)}</span></button>)}
        </div></div>
      <div className="pe-tgroup"><p className="pe-h">{t('inCorners')}</p>
        <div className="pe-tiles c3" role="group" aria-label={t('inCorners')}>
          {['sharp', 'round', 'pill'].map((k) => <button key={k} className="pe-tile" aria-pressed={corner === k} onClick={() => set({ corner: k === 'pill' ? null : k })}><i className={'cr-' + k} aria-hidden="true" /><span>{t('cr_' + k)}</span></button>)}
        </div></div>
    </>
  );
}
// The element's own name: buttons on any page link to it with #name.
function Anchor({ value, onChange }) {
  const s = slugify(value || '');
  return (
    <div className="pe-tgroup pe-anchor">
      <label className="pe-h" htmlFor="pe-anchor">{t('peAnchor')}</label>
      <div className="pe-hash"><span aria-hidden="true">#</span><input id="pe-anchor" value={value} placeholder="about" spellCheck="false" autoCapitalize="off" onChange={(e) => onChange(e.target.value.replace(/^#/, ''))} /></div>
      <p className="pe-hint">{s ? t('inAnchorHint').replace('{x}', s) : t('inAnchorNone')}</p>
    </div>
  );
}

// The right-hand panel for whatever is selected in the preview or in Layers.
export default function Inspector({ c, b, itemId, editBlock, setType, act, custom, palette, media, cards, setCard, layout, onLink }) {
  const x = b.t === 'free' && itemId ? (b.items || []).find((y) => y.id === itemId) : null;
  const set = (p) => editBlock(b.id, () => p);
  const setS = (p) => editBlock(b.id, (bb) => ({ s: tidy({ ...(bb.s || {}), ...p }) }));
  const setItem = (p) => editBlock(b.id, (bb) => ({ items: (bb.items || []).map((y) => (y.id === itemId ? { ...y, ...p } : y)) }));
  const setItemS = (p) => editBlock(b.id, (bb) => ({ items: (bb.items || []).map((y) => (y.id === itemId ? { ...y, s: tidy({ ...(y.s || {}), ...p }) } : y)) }));
  const rr = x ? (x.k === 'text' ? roleOf(b, x) : null) : roleOf(b);
  const base = rr ? { ...c.type[rr[0]], size: Math.round(c.type[rr[0]].size * rr[1]) } : null;
  const own = (x ? x.s : b.s) || {};
  // the element's own text settings become the style every element of its kind uses
  const saveStyle = () => {
    const pick = {}; for (const k of TEXT_KEYS) if (own[k] != null && own[k] !== '') pick[k] = own[k];
    if (pick.size) pick.size = Math.round(pick.size / rr[1]);
    setType(rr[0], pick);
    (x ? setItemS : setS)(Object.fromEntries(TEXT_KEYS.map((k) => [k, null])));
  };
  return (
    <>
      <div className="pe-ihead">
        <span className="pe-bico"><BIcon t={b.t} /></span>
        <b>{x ? (x.name || (x.k === 'text' ? t('peB_text') : x.k === 'shape' ? shapeName(x.shape) : t('pePiece'))) : (b.name || t('peB_' + b.t) + (b.t === 'heading' ? ' · H' + (b.level || 2) : ''))}</b>
        <span className="pe-iact" role="group" aria-label={t('peB_' + b.t)}>
          {!x && <><button aria-label={t('peUp')} title={t('peUp') + ' (Alt+↑)'} onClick={() => act('up')}>↑</button>
          <button aria-label={t('peDown')} title={t('peDown') + ' (Alt+↓)'} onClick={() => act('down')}>↓</button></>}
          <button aria-label={t('peDuplicate')} title={t('peDuplicate') + ' (Ctrl+D)'} onClick={() => act('dup')}>⧉</button>
          <button aria-label={t('delete')} title={t('delete') + ' (Delete)'} className="del" onClick={() => act('rm')}><Icon name="trash" size={14} /></button>
        </span>
      </div>
      {b.t === 'links' && !x && <Looks b={b} set={set} />}
      {x ? <ItemPanel b={b} x={x} setItem={setItem} setItemS={setItemS} media={media} palette={palette} />
        : <Group title={t('peIContent')}><BlockEditor b={b} set={set} media={media} cards={cards} setCard={setCard} layout={layout} pages={c.pages} onLink={onLink} /></Group>}
      {(!x || x.k === 'text') && <Anchor value={(x ? x.anchor : b.anchor) || ''} onChange={(v) => (x ? setItem({ anchor: v }) : set({ anchor: v }))} />}
      <details className="pe-more pe-exact"><summary>{t('inExact')}</summary><div className="pe-mb">
        {base && <TextStyle s={own} base={base} set={x ? setItemS : setS} custom={custom} palette={palette} onSave={saveStyle} />}
        {!x && <Box b={b} set={set} setS={setS} palette={palette} />}
      </div></details>
    </>
  );
}

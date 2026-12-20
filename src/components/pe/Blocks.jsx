import { useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SECTIONS, LAYOUTS, SPANS, TEXT_STYLES, FREE_ROLES, BENTO, sectionBlocks, uid } from '../../lib/site.js';
import Icon from '../Icon.jsx';
import { Seg, Field, Range, Toggle, TextField, ColorField } from './controls.jsx';

const SPAN_NAME = { 11: '1×1', 21: '2×1', 12: '1×2', 22: '2×2' };
// small drawings for the "add" buttons and the block rows
const B_ICON = {
  heading: 'M5 5v14M19 5v14M5 12h14',
  text: 'M4 6h16M4 10h16M4 14h10M4 18h13',
  links: 'M4 9h7a3 3 0 0 1 0 6H4zM13 9h7v6h-7',
  gallery: 'M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z',
  free: 'M4 4h7v6H4zM14 7h6v8h-6zM6 14h6v6H6z',
  spacer: 'M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4',
  divider: 'M3 12h18',
  showreel: 'M4 6h16v12H4zM10 9l5 3-5 3z',
  about: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4 4-6 8-6s7 2 8 6',
  credits: 'M5 6h14M5 12h14M5 18h9',
  quote: 'M7 7h4v5H7zM13 7h4v5h-4zM9 12c0 3-1 4-3 5M15 12c0 3-1 4-3 5',
  split: 'M3 5h8v14H3zM14 7h7M14 11h7M14 15h4',
  contact: 'M4 6h16v12H4zM4 7l8 6 8-6'
};
const BIcon = ({ t: k }) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={B_ICON[k]} /></svg>;
const plain = (s) => String(s || '').replace(/\*\*|\*|==/g, '').replace(/\s+/g, ' ').trim();

function summary(b, media) {
  if (b.t === 'heading' || b.t === 'text') return plain(b.text) || '…';
  if (b.t === 'links') return (b.items || []).map((l) => plain(l.label)).filter(Boolean).join(' · ') || '…';
  if (b.t === 'gallery') { const n = b.files == null ? media.length : b.files.filter((id) => media.some((f) => f.id === id)).length; return t('peNPieces').replace('{n}', n); }
  if (b.t === 'free') return t('peNItems').replace('{n}', (b.items || []).length);
  if (b.t === 'spacer') return (b.h || 55) + ' px';
  return '';
}

// The list of pieces a gallery shows: tick, drag to reorder, rename, size.
function Pieces({ media, value, onChange, cards, setCard, layout }) {
  const [over, setOver] = useState(null);
  const [editing, setEditing] = useState(null);
  const dragId = useRef(null);
  const all = media.map((f) => f.id);
  const order = value == null ? all : value.filter((id) => all.includes(id));
  const chosen = order.map((id) => media.find((f) => f.id === id));
  const cur = () => (value == null ? all : value.filter((id) => all.includes(id)));
  const toggle = (id) => { const c = cur(); onChange(c.includes(id) ? c.filter((y) => y !== id) : [...c, id]); };
  const move = (id, dir) => { const c = [...cur()]; const i = c.indexOf(id), j = i + dir; if (i < 0 || j < 0 || j >= c.length) return; [c[i], c[j]] = [c[j], c[i]]; onChange(c); };
  const dropOn = (id) => {
    const from = dragId.current; dragId.current = null; setOver(null);
    if (!from || from === id) return;
    const c = cur().filter((y) => y !== from); c.splice(c.indexOf(id), 0, from); onChange(c);
  };
  const sized = layout === 'grid' || layout === 'bento';
  return (
    <>
      <div className="trow"><button className="btn sm ghost" onClick={() => onChange([...all])}>{t('peAll')}</button><button className="btn sm ghost" onClick={() => onChange([])}>{t('peNone')}</button></div>
      <Toggle label={t('peAllPieces')} value={value == null} onChange={(v) => onChange(v ? null : [...order])} />
      <p className="pe-hint">{t('peDragHint2')}</p>
      <ul className="pe-files">
        {[...chosen, ...media.filter((f) => !order.includes(f.id))].map((f) => {
          const on = order.includes(f.id);
          const cd = (cards || {})[f.id] || {};
          return (
            <li key={f.id} className={(on ? 'on' : '') + (over === f.id ? ' over' : '')} draggable={on}
              onDragStart={(e) => { dragId.current = f.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', f.id); }}
              onDragOver={(e) => { if (!on || !dragId.current) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== f.id) setOver(f.id); }}
              onDragEnd={() => { dragId.current = null; setOver(null); }}
              onDrop={(e) => { e.preventDefault(); if (on) dropOn(f.id); }}>
              <div className="pe-frow">
                <span className="pe-grip" aria-hidden="true">{on && <Icon name="drag" size={16} />}</span>
                <label><input type="checkbox" checked={on} onChange={() => toggle(f.id)} /><span className="pe-th">{f.thumbUrl && <img src={f.thumbUrl} alt="" />}</span><span className="pe-fn">{cd.name || f.name}</span></label>
                {on && <span className="pe-mv">
                  <button aria-label={t('peUp')} onClick={() => move(f.id, -1)}>↑</button><button aria-label={t('peDown')} onClick={() => move(f.id, 1)}>↓</button>
                  <button aria-label={t('peCardEdit')} aria-expanded={editing === f.id} className={editing === f.id ? 'on' : ''} onClick={() => setEditing(editing === f.id ? null : f.id)}><Icon name="edit" size={12} /></button>
                </span>}
              </div>
              {on && editing === f.id && (
                <div className="pe-card">
                  <TextField label={t('peCardName')} value={cd.name || ''} placeholder={f.name} onChange={(v) => setCard(f.id, { name: v })} />
                  {sized && <Field label={t('peCardSize')}><Seg value={cd.span || (layout === 'bento' ? BENTO[order.indexOf(f.id) % BENTO.length] : '11')} items={SPANS} onChange={(v) => setCard(f.id, { span: v })} label={t('peCardSize')} names={(v) => SPAN_NAME[v]} /></Field>}
                  {(f.kind === 'audio' || f.kind === 'album') && <Range label={t('peVolume')} value={cd.vol != null ? cd.vol : 1} min={0} max={1} step={0.05} onChange={(v) => setCard(f.id, { vol: v === 1 ? null : v })} />}
                  {layout === 'free' && <button className="btn sm ghost" onClick={() => setCard(f.id, { x: null, y: null, w: null })}>{t('peResetPos')}</button>}
                </div>
              )}
            </li>
          );
        })}
        {!media.length && <li className="mute">{t('pfEmptyD')}</li>}
      </ul>
    </>
  );
}

function LinkItems({ items, onChange }) {
  const upd = (i, patch) => onChange(items.map((y, j) => (j === i ? { ...y, ...patch } : y)));
  return (
    <Field label={t('peLinks')}>
      {items.map((l, i) => (
        <div key={i} className="pe-link">
          <input className="input" value={l.label} placeholder={t('peLinkName')} onChange={(e) => upd(i, { label: e.target.value })} />
          <input className="input" value={l.url} placeholder="https://" onChange={(e) => upd(i, { url: e.target.value })} />
          <button className="btn icon sm ghost" aria-label={t('delete')} onClick={() => onChange(items.filter((_, j) => j !== i))}><Icon name="trash" size={14} /></button>
        </div>
      ))}
      <button className="btn sm ghost" onClick={() => onChange([...items, { label: '', url: '' }])}>+ {t('peAddLink')}</button>
      <p className="pe-hint">{t('peLinkHint')}</p>
    </Field>
  );
}

function FreeItems({ b, media, set }) {
  const [picking, setPicking] = useState(false);
  const items = b.items || [];
  const upd = (id, patch) => set({ items: items.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const nextY = () => (items.length ? Math.max(...items.map((x) => (x.y || 0))) + 0.1 : 0.04);
  return (
    <>
      <p className="pe-hint">{t('peFreeHint')}</p>
      {items.map((x) => {
        const f = x.k === 'file' && media.find((m) => m.id === x.fid);
        return (
          <div key={x.id} className="pe-fi">
            {x.k === 'text' ? (
              <>
                <TextField label={t('peB_text')} value={x.text} onChange={(v) => upd(x.id, { text: v })} area rows={2} />
                <Seg value={x.role || 'body'} items={FREE_ROLES} onChange={(v) => upd(x.id, { role: v })} label={t('peTStyle')} names={(v) => t('peFR_' + v)} />
              </>
            ) : (
              <div className="pe-frow"><span className="pe-th">{f && f.thumbUrl && <img src={f.thumbUrl} alt="" />}</span><span className="pe-fn">{f ? f.name : '—'}</span></div>
            )}
            <Range label={t('peRotate')} value={x.rt || 0} min={-180} max={180} onChange={(v) => upd(x.id, { rt: v })} unit="°" />
            <Range label={t('peOpacity')} value={x.op != null ? x.op : 1} min={0.05} max={1} step={0.05} onChange={(v) => upd(x.id, { op: v })} />
            <div className="trow pe-layer">
              <button className="btn sm ghost" onClick={() => upd(x.id, { z: Math.max(0, ...items.map((y) => y.z || 0)) + 1 })}>{t('peFront')}</button>
              <button className="btn sm ghost" onClick={() => upd(x.id, { z: 0 })}>{t('peBack')}</button>
              {x.k === 'file' && f && (f.kind === 'audio' || f.kind === 'album') && <span className="pe-hint">{t('peVolInCard')}</span>}
            </div>
            <button className="btn icon sm ghost pe-fix" aria-label={t('delete')} onClick={() => set({ items: items.filter((y) => y.id !== x.id) })}><Icon name="trash" size={14} /></button>
          </div>
        );
      })}
      <div className="trow">
        <button className="btn sm ghost" onClick={() => set({ items: [...items, { id: uid(), k: 'text', text: t('peNewText'), role: 'body', x: 0.04, y: nextY(), w: 0.45 }] })}>+ {t('peAddText')}</button>
        <button className="btn sm ghost" aria-expanded={picking} onClick={() => setPicking(!picking)}>+ {t('peAddPiece')}</button>
      </div>
      {picking && (
        <div className="pe-bgpick">
          {media.map((m) => (
            <button key={m.id} title={m.name} onClick={() => { set({ items: [...items, { id: uid(), k: 'file', fid: m.id, x: 0.5, y: nextY(), w: 0.4 }] }); setPicking(false); }}>
              {m.thumbUrl ? <img src={m.thumbUrl} alt={m.name} /> : m.name}
            </button>
          ))}
          {!media.length && <p className="pe-hint">{t('pfEmptyD')}</p>}
        </div>
      )}
    </>
  );
}

// Per-section options every block shares (like a frame's settings in a design tool).
function BlockStyle({ b, set, palette }) {
  return (
    <details className="pe-style">
      <summary>{t('peStyle')}</summary>
      <Field label={t('peVis')}><Seg value={b.vis || ''} items={['', 'desktop', 'phone']} onChange={(v) => set({ vis: v })} label={t('peVis')} names={(v) => t('peVis_' + (v || 'all'))} /></Field>
      {b.t !== 'spacer' && <Field label={t('peWidth')}><Seg value={b.w || ''} items={['', 'narrow', 'full']} onChange={(v) => set({ w: v })} label={t('peWidth')} names={(v) => t('peW_' + (v || 'page'))} /></Field>}
      <Range label={t('peSpaceTop')} value={b.pt != null ? b.pt : 0} min={0} max={240} onChange={(v) => set({ pt: v || null })} unit="px" />
      <Range label={t('peSpaceBottom')} value={b.pb != null ? b.pb : 0} min={0} max={240} onChange={(v) => set({ pb: v || null })} unit="px" />
      <ColorField label={t('peSecBg')} value={b.bgc || ''} onChange={(v) => set({ bgc: v })} swatches={palette} auto />
      <Field label={t('peAnchor')}><input className="input" value={b.anchor || ''} placeholder="about" onChange={(e) => set({ anchor: e.target.value })} /></Field>
      {b.anchor && <p className="pe-hint">{t('peAnchorHint').replace('{x}', '#' + b.anchor.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}</p>}
    </details>
  );
}

function BlockEditor({ b, set, media, cards, setCard, layout }) {
  const align = <Field label={t('peAlign')}><Seg value={b.align || ''} items={['', 'left', 'center', 'right']} onChange={(v) => set({ align: v })} label={t('peAlign')} names={(v) => (v ? t('pe_' + v) : t('peAuto'))} /></Field>;
  if (b.t === 'heading') return <>
    <TextField label={t('peB_heading')} value={b.text} onChange={(v) => set({ text: v })} />
    <Field label={t('peLevel')}><Seg value={String(b.level || 2)} items={['1', '2', '3']} onChange={(v) => set({ level: +v })} label={t('peLevel')} names={(v) => 'H' + v} /></Field>
    {align}
  </>;
  if (b.t === 'text') return <>
    <TextField label={t('peB_text')} value={b.text} onChange={(v) => set({ text: v })} area rows={4} />
    <Field label={t('peTStyle')}><Seg value={b.style || 'body'} items={TEXT_STYLES} onChange={(v) => set({ style: v })} label={t('peTStyle')} names={(v) => t('peTS_' + v)} /></Field>
    {align}
  </>;
  if (b.t === 'links') return <><LinkItems items={b.items || []} onChange={(items) => set({ items })} />{align}</>;
  if (b.t === 'spacer') return <Range label={t('peHeight')} value={b.h || 55} min={4} max={400} onChange={(v) => set({ h: v })} unit="px" />;
  if (b.t === 'divider') return <p className="pe-hint">{t('peDividerHint')}</p>;
  if (b.t === 'free') return <FreeItems b={b} media={media} set={set} />;
  if (b.t === 'gallery') {
    const L = b.layout || layout;
    return <>
      <Field label={t('peGalLayout')}>
        <select className="input" value={b.layout || ''} onChange={(e) => set({ layout: e.target.value })}>
          <option value="">{t('peLayDefault').replace('{x}', t('pe_' + layout))}</option>
          {LAYOUTS.map((v) => <option key={v} value={v}>{t('pe_' + v)}</option>)}
        </select>
      </Field>
      <Pieces media={media} value={b.files} onChange={(files) => set({ files })} cards={cards} setCard={setCard} layout={L} />
    </>;
  }
  return null;
}

// The current page's blocks: reorder, open to edit, add, delete.
export const dupBlock = (b) => { const n = structuredClone(b); n.id = uid(); if (n.items && n.t === 'free') n.items = n.items.map((x) => ({ ...x, id: uid() })); return n; };

export default function Blocks({ blocks, onChange, media, cards, setCard, layout, sel, setSel, palette }) {
  const visualIds = media.filter((f) => f.kind === 'image' || f.kind === 'video').map((f) => f.id);
  const [over, setOver] = useState(null);
  const dragId = useRef(null);
  const setBlock = (id, patch) => onChange((bs) => bs.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  const move = (id, dir) => onChange((bs) => { const c = [...bs]; const i = c.findIndex((b) => b.id === id), j = i + dir; if (i < 0 || j < 0 || j >= c.length) return bs; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const dup = (id) => { const nb = dupBlock(blocks.find((b) => b.id === id)); onChange((bs) => { const c = [...bs]; c.splice(c.findIndex((b) => b.id === id) + 1, 0, nb); return c; }); setSel(nb.id); };
  const remove = (id) => { onChange((bs) => bs.filter((b) => b.id !== id)); if (sel === id) setSel(null); };
  const add = (kind) => {
    const nbs = sectionBlocks(kind, visualIds);
    onChange((bs) => { const c = [...bs]; const i = c.findIndex((b) => b.id === sel); c.splice(i < 0 ? c.length : i + 1, 0, ...nbs); return c; });
    setSel(nbs[nbs.length - 1].id);
  };
  const dropOn = (id) => {
    const from = dragId.current; dragId.current = null; setOver(null);
    if (!from || from === id) return;
    onChange((bs) => { const c = bs.filter((b) => b.id !== from); const f = bs.find((b) => b.id === from); c.splice(c.findIndex((b) => b.id === id), 0, f); return c; });
  };
  return (
    <>
      <ul className="pe-blocks">
        {blocks.map((b) => (
          <li key={b.id} className={'pe-blk' + (sel === b.id ? ' on' : '') + (over === b.id ? ' over' : '')} data-b={b.id}
            onDragOver={(e) => { if (!dragId.current) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== b.id) setOver(b.id); }}
            onDrop={(e) => { e.preventDefault(); dropOn(b.id); }}>
            <div className="pe-brow" draggable onDragStart={(e) => { dragId.current = b.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); }} onDragEnd={() => { dragId.current = null; setOver(null); }}>
              <span className="pe-grip" aria-hidden="true"><Icon name="drag" size={16} /></span>
              <button className="pe-bopen" aria-expanded={sel === b.id} onClick={() => setSel(sel === b.id ? null : b.id)}>
                <span className="pe-bico"><BIcon t={b.t} /></span>
                <span className="pe-bt"><b>{t('peB_' + b.t)}{b.t === 'heading' ? ' · H' + (b.level || 2) : ''}</b><span>{summary(b, media)}</span></span>
              </button>
            </div>
            {sel === b.id && <div className="pe-bed">
              <div className="pe-bact" role="group" aria-label={t('peB_' + b.t)}>
                <button aria-label={t('peUp')} title={t('peUp')} onClick={() => move(b.id, -1)}>↑</button>
                <button aria-label={t('peDown')} title={t('peDown')} onClick={() => move(b.id, 1)}>↓</button>
                <button aria-label={t('peDuplicate')} title={t('peDuplicate') + ' (Ctrl+D)'} onClick={() => dup(b.id)}>⧉</button>
                <button aria-label={t('delete')} title={t('delete') + ' (Delete)'} className="del" onClick={() => remove(b.id)}><Icon name="trash" size={14} /></button>
              </div>
              <BlockEditor b={b} set={(p) => setBlock(b.id, p)} media={media} cards={cards} setCard={setCard} layout={layout} /><BlockStyle b={b} set={(p) => setBlock(b.id, p)} palette={palette} /></div>}
          </li>
        ))}
        {!blocks.length && <li className="pe-hint">{t('peNoBlocks')}</li>}
      </ul>
      <p className="pe-h">{t('peAddBlock')}</p>
      <div className="pe-add" role="group" aria-label={t('peAddBlock')}>
        {SECTIONS.map((k) => <button key={k} onClick={() => add(k)}><BIcon t={k} /><span>{t('peB_' + k)}</span></button>)}
      </div>
    </>
  );
}

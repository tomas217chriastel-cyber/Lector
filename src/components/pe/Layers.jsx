import { useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import Icon from '../Icon.jsx';
import { pageLabel } from '../../lib/site.js';
import { BIcon, summary } from './Blocks.jsx';
import { ShapeIcon, shapeName } from './Shapes.jsx';

const SV = (d) => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
const EYE = 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z';
const EYE_OFF = 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2';
const LOCK = 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4';
const OPEN = 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2';
const plain = (s) => String(s || '').replace(/\*\*|\*|==/g, '').replace(/\s+/g, ' ').trim();
// a layer's own name, or a description of what it is
export const blockName = (b, media) => (b.name && b.name.trim()) || summary(b, media) || t('peB_' + b.t);
export const itemName = (x, media) => {
  if (x.name && x.name.trim()) return x.name.trim();
  if (x.k === 'text' || x.k === 'btn') return plain(x.text) || t(x.k === 'btn' ? 'v4K_btn' : 'peB_text');
  if (x.k !== 'file') return t('v4K_' + x.k);
  if (x.k === 'shape') return shapeName(x.shape);
  const f = media.find((m) => m.id === x.fid); return f ? f.name : t('pePiece');
};

// the name field that replaces a layer's label while renaming it
function Rename({ value, onDone }) {
  const [v, setV] = useState(value);
  const done = useRef(false);
  const end = (keep) => { if (done.current) return; done.current = true; onDone(keep ? v : null); };
  return <input className="pe-lyr" autoFocus value={v} aria-label={t('cmRename')} onFocus={(e) => e.target.select()} onChange={(e) => setV(e.target.value)}
    onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') end(true); if (e.key === 'Escape') end(false); }} onBlur={() => end(true)} />;
}

// Pages and every element of the current page, like a design tool's layer list.
export default function Layers({ c, page, setPageId, pageOps, onBlocks, sel, item, pick, media, picking, onMenu, ren, onRename }) {
  const menu = (e, at) => { if (!onMenu) return; e.preventDefault(); onMenu(e, at); };
  const isRen = (bid, iid) => ren && ren.bid === bid && (ren.iid || null) === (iid || null);
  const [over, setOver] = useState(null);
  const drag = useRef(null);
  const blocks = page.blocks;
  const setB = (id, p) => onBlocks((bs) => bs.map((b) => (b.id === id ? { ...b, ...p } : b)));
  const moveTo = (from, before) => onBlocks((bs) => {
    const f = bs.find((b) => b.id === from); if (!f || from === before) return bs;
    const n = bs.filter((b) => b.id !== from); const i = before ? n.findIndex((b) => b.id === before) : n.length;
    n.splice(i < 0 ? n.length : i, 0, f); return n;
  });
  const key = (e, b) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const i = blocks.findIndex((x) => x.id === b.id), j = i + (e.key === 'ArrowUp' ? -1 : 1);
    if (j < 0 || j >= blocks.length) return;
    moveTo(b.id, e.key === 'ArrowUp' ? blocks[j].id : blocks[j + 1] ? blocks[j + 1].id : null);
  };
  return (
    <>
      <div className="pe-group">
        <p className="pe-h">{t('pePages')}</p>
        <ul className="pe-pages">
          {c.pages.map((pg, i) => <li key={pg.id}><button aria-current={pg.id === page.id ? 'page' : undefined} className={(picking ? 'picking' : '') + (pg.name ? '' : ' unnamed')} onClick={() => setPageId(pg.id)} onContextMenu={(e) => menu(e, { page: pg.id })}>{pageLabel(pg, i)}</button></li>)}
          <li><button className="add" onClick={pageOps.add}>+ {t('peAddPage')}</button></li>
        </ul>
        <div className="pe-prow">
          <input className="input" id="pe-pname" value={page.name} placeholder={pageLabel(page, c.pages.indexOf(page))} aria-label={t('pePageName')} onChange={(e) => pageOps.rename(e.target.value)} />
          <span className="pe-mv">
            <button aria-label={t('peMoveU')} title={t('peMoveU')} onClick={() => pageOps.move(-1)}>↑</button>
            <button aria-label={t('peMoveD')} title={t('peMoveD')} onClick={() => pageOps.move(1)}>↓</button>
            <button aria-label={t('peDupPage')} title={t('peDupPage')} onClick={pageOps.dup}>⧉</button>
            <button aria-label={t('peDelPage')} title={t('peDelPage')} className="del" disabled={c.pages.length < 2} onClick={pageOps.del}><Icon name="trash" size={14} /></button>
          </span>
        </div>
      </div>
      <div className="pe-group">
        <p className="pe-h">{t('peLayers')}</p>
        <ul className="pe-lys" role="list">
          {blocks.map((b) => {
            const on = sel === b.id && !item;
            return (
              <li key={b.id} className={'pe-lyw' + (over === b.id ? ' over' : '')}
                onDragOver={(e) => { if (!drag.current) return; e.preventDefault(); if (over !== b.id) setOver(b.id); }}
                onDrop={(e) => { e.preventDefault(); const f = drag.current; drag.current = null; setOver(null); if (f) moveTo(f, b.id); }}>
                <div className={'pe-ly' + (on ? ' on' : '') + (b.hide ? ' off' : '')} draggable
                  onDragStart={(e) => { drag.current = b.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', b.id); }}
                  onDragEnd={() => { drag.current = null; setOver(null); }}
                  onContextMenu={(e) => menu(e, { bid: b.id })}>
                  {isRen(b.id) ? <span className="pe-lyn"><span className="pe-lyi"><BIcon t={b.t} /></span><Rename value={blockName(b, media)} onDone={(v) => onRename(b.id, null, v)} /></span>
                    : <button className="pe-lyn" aria-pressed={on} onClick={() => pick(b.id, null)} onDoubleClick={() => onRename(b.id, null, undefined)} onKeyDown={(e) => key(e, b)} title={t('peLayerKeys')}>
                    <span className="pe-lyi"><BIcon t={b.t} /></span>
                    <span className={'pe-lyt' + (b.name ? ' named' : '')}>{blockName(b, media)}</span>
                  </button>}
                  <button className={'pe-lyb' + (b.hide ? ' set' : '')} aria-pressed={!!b.hide} aria-label={t(b.hide ? 'peShow' : 'peHide')} title={t(b.hide ? 'peShow' : 'peHide')} onClick={() => setB(b.id, { hide: b.hide ? undefined : true })}>{SV(b.hide ? EYE_OFF : EYE)}</button>
                  <button className={'pe-lyb' + (b.lock ? ' set' : '')} aria-pressed={!!b.lock} aria-label={t(b.lock ? 'peUnlock' : 'peLock')} title={t(b.lock ? 'peUnlock' : 'peLock')} onClick={() => setB(b.id, { lock: b.lock ? undefined : true })}>{SV(b.lock ? LOCK : OPEN)}</button>
                </div>
                {b.t === 'free' && (b.items || []).length > 0 && (
                  <ul className="pe-lys sub">
                    {b.items.map((x, i) => [x, i]).sort(([p, i], [q, j]) => (q.z || 0) - (p.z || 0) || j - i).map(([x]) => {
                      const son = sel === b.id && item === x.id;
                      const ico = <span className="pe-lyi">{x.k === 'shape' ? <ShapeIcon s={x.shape} /> : <BIcon t={x.k === 'text' ? 'text' : x.k === 'btn' ? 'links' : 'gallery'} />}</span>;
                      return <li key={x.id}><div className={'pe-ly' + (son ? ' on' : '')} onContextMenu={(e) => menu(e, { bid: b.id, iid: x.id })}>
                        {isRen(b.id, x.id) ? <span className="pe-lyn">{ico}<Rename value={itemName(x, media)} onDone={(v) => onRename(b.id, x.id, v)} /></span>
                          : <button className="pe-lyn" aria-pressed={son} onClick={() => pick(b.id, x.id)} onDoubleClick={() => onRename(b.id, x.id, undefined)}>
                          {ico}<span className={'pe-lyt' + (x.name ? ' named' : '')}>{itemName(x, media)}</span>
                        </button>}
                      </div></li>;
                    })}
                  </ul>
                )}
              </li>
            );
          })}
          {!blocks.length && <li className="pe-hint">{t('peNoBlocks2')}</li>}
        </ul>
        <p className="pe-hint">{t('peLayersHint')}</p>
      </div>
    </>
  );
}

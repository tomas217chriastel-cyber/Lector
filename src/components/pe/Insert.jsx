import { useEffect, useRef } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SECTIONS, TEMPLATES } from '../../lib/site.js';
import { BIcon } from './Blocks.jsx';
import { KIND_ICON } from './ItemPanel.jsx';

const PIECE_LIST = ['text', 'btn', 'file', 'carousel', 'hero', 'ba', 'tabs'];
const PSvg = ({ k }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={KIND_ICON[k]} /></svg>;

const KEYS = { text: 'T', gallery: 'I', free: 'R', links: 'B' };

// The Insert menu: a section after the selected one, or a whole page from a template.
export default function Insert({ onAdd, onTemplate, onClose, tplIcon, freePage, onPiece, onMakeFree }) {
  const box = useRef(null);
  useEffect(() => {
    const first = box.current && box.current.querySelector('button'); if (first) first.focus();
    const out = (e) => { if (box.current && !box.current.contains(e.target) && !e.target.closest('.pe-insb')) onClose(); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc, true); };
  }, [onClose]);
  return (
    <div className="pe-ins" ref={box} role="dialog" aria-label={t('peInsert')}>
      <p className="pe-h">{t('v4Pieces')}</p>
      <div className="pe-add v4-pieces">
        {PIECE_LIST.map((k) => <button key={k} onClick={() => { onPiece(k); onClose(); }}><PSvg k={k} /><span className="v4-pt"><b>{t('v4K_' + k)}</b><small>{t('v4D_' + k)}</small></span></button>)}
      </div>
      {!freePage && <><p className="pe-hint">{t('v4NotFree')}</p><button className="pe-wide" onClick={() => { onMakeFree(); onClose(); }}>{t('v4MakeFree')}</button></>}
      {freePage && <p className="pe-hint">{t('v4PiecesHint')}</p>}
      {!freePage && <>
      <p className="pe-h">{t('peAddBlock')}</p>
      <div className="pe-add">
        {SECTIONS.map((k) => <button key={k} onClick={() => { onAdd(k); onClose(); }}><BIcon t={k} /><span>{t('peB_' + k)}</span>{KEYS[k] && <kbd>{KEYS[k]}</kbd>}</button>)}
      </div>
      </>}
      <p className="pe-h">{t('peTemplates')}</p>
      <div className="pe-tpls">
        {TEMPLATES.map((id) => <button key={id} className="pe-tpl" onClick={() => { onTemplate(id); onClose(); }}>{tplIcon(id)}<span>{t('peT_' + id)}</span></button>)}
      </div>
      <p className="pe-hint">{t('peTplHint')}</p>
    </div>
  );
}

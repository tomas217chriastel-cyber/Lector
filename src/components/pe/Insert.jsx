import { useEffect, useRef } from 'react';
import { t } from '../../lib/i18n.jsx';
import { SECTIONS, TEMPLATES } from '../../lib/site.js';
import { BIcon } from './Blocks.jsx';

const KEYS = { text: 'T', gallery: 'I', free: 'R', links: 'B' };

// The Insert menu: a section after the selected one, or a whole page from a template.
export default function Insert({ onAdd, onTemplate, onClose, tplIcon }) {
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
      <p className="pe-h">{t('peAddBlock')}</p>
      <div className="pe-add">
        {SECTIONS.map((k) => <button key={k} onClick={() => { onAdd(k); onClose(); }}><BIcon t={k} /><span>{t('peB_' + k)}</span>{KEYS[k] && <kbd>{KEYS[k]}</kbd>}</button>)}
      </div>
      <p className="pe-h">{t('peTemplates')}</p>
      <div className="pe-tpls">
        {TEMPLATES.map((id) => <button key={id} className="pe-tpl" onClick={() => { onTemplate(id); onClose(); }}>{tplIcon(id)}<span>{t('peT_' + id)}</span></button>)}
      </div>
      <p className="pe-hint">{t('peTplHint')}</p>
    </div>
  );
}

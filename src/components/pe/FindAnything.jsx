import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { slugify } from '../../lib/site.js';
import { BIcon } from './Blocks.jsx';

const norm = (s) => slugify(s || '').replace(/-/g, ' ');

/* Ctrl K: type what you want and go straight to it.
   commands: [{ id, label, where, words, run }]; places: pages and named elements. */
export default function FindAnything({ commands, places, onClose }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const inp = useRef(null);
  // focus the box, and give it back to where it was when Find closes
  useEffect(() => { const back = document.activeElement; inp.current && inp.current.focus(); return () => { if (back && back.focus && document.contains(back)) back.focus(); }; }, []);
  const groups = useMemo(() => {
    const w = norm(q).split(' ').filter(Boolean);
    const hit = (s) => w.every((x) => norm(s).includes(x));
    const cmd = commands.filter((c) => !w.length || hit(c.label + ' ' + c.where + ' ' + (c.words || '')));
    const pl = w.length ? places.filter((p) => hit(p.label + ' ' + (p.where || '') + ' ' + (p.anchor || ''))) : places.filter((p) => p.kind === 'page');
    return [[t('fdDo'), cmd], [w.length ? t('fdOn') : t('fdPages'), pl.slice(0, 8)]].filter((g) => g[1].length);
  }, [q, commands, places]);
  const flat = groups.flatMap((g) => g[1]);
  useEffect(() => { setAt(0); }, [q]);
  const go = (r) => { if (!r) return; onClose(); setTimeout(r.run, 0); };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(flat.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(flat[at]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onClose(); }
  };
  let n = -1;
  return (
    <div className="pe-find-bg" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="pe-find" role="dialog" aria-modal="true" aria-label={t('fdFind')}>
        <div className="pe-findq">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          <input ref={inp} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder={t('fdPh')} aria-label={t('fdFind')}
            role="combobox" aria-expanded="true" aria-controls="pe-fl" aria-activedescendant={flat[at] ? 'pe-findo' + at : undefined} autoComplete="off" spellCheck="false" />
          <kbd>Esc</kbd>
        </div>
        <div className="pe-findl" id="pe-fl" role="listbox" aria-label={t('fdFind')}>
          {groups.map(([title, rows]) => (
            <div key={title} role="group" aria-label={title}>
              <p className="pe-findh">{title}</p>
              {rows.map((r) => { n++; const i = n; return (
                <div key={r.id} id={'pe-findo' + i} role="option" aria-selected={i === at} className={'pe-findo' + (i === at ? ' on' : '')} onMouseEnter={() => setAt(i)} onMouseDown={(e) => { e.preventDefault(); go(r); }}>
                  <span className="ic" aria-hidden="true">{r.kind && r.kind !== 'page' ? <BIcon t={r.kind} /> : r.swatch ? <i style={{ background: r.swatch }} /> : r.kind === 'page' ? <BIcon t="credits" /> : <b>{r.glyph || '•'}</b>}</span>
                  <span className="tx"><b>{r.label}</b>{r.where && <span>{r.where}</span>}</span>
                  {i === at && <kbd>Enter</kbd>}
                </div>
              ); })}
            </div>
          ))}
          {!flat.length && <p className="pe-hint pe-fnone">{t('fdNone')}</p>}
        </div>
      </div>
    </div>
  );
}

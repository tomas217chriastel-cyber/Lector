import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { targetsOf, suggestAnchor, slugify } from '../../lib/site.js';
import { BIcon } from './Blocks.jsx';

/* After a page is picked for a button: type # and the element to land on.
   Elements that have an anchor name come first; any other element can be picked too
   and gets a name made from its words. */
export default function LinkPicker({ page, label, buttons, which, setWhich, onPick, onCancel }) {
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const inp = useRef(null);
  useEffect(() => { inp.current && inp.current.focus(); }, []);
  const all = useMemo(() => targetsOf(page).filter((x) => x.kind !== 'spacer' && x.kind !== 'divider'), [page]);
  const taken = all.map((x) => x.anchor).filter(Boolean);
  const qq = slugify(q.replace(/^#/, ''));
  const list = useMemo(() => {
    const named = all.filter((x) => x.anchor && (!qq || x.anchor.includes(qq) || slugify(x.label).includes(qq)));
    const other = all.filter((x) => !x.anchor && x.label && (!qq || slugify(x.label).includes(qq)));
    const rows = [{ top: true }, ...named, ...other.map((x) => ({ ...x, fresh: suggestAnchor(x.label, taken) }))];
    return qq ? rows.filter((r) => !r.top) : rows;
  }, [all, qq, taken]);
  useEffect(() => { setAt(0); }, [qq]);
  const choose = (r) => {
    if (!r) { if (qq) onPick({ anchor: qq }); return; }
    if (r.top) onPick({ anchor: '' });
    else if (r.anchor) onPick({ anchor: r.anchor });
    else onPick({ anchor: r.fresh, name: { bid: r.bid, iid: r.iid, anchor: r.fresh } });
  };
  const key = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setAt((i) => Math.min(list.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); choose(list[at]); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onCancel(); }
  };
  return (
    <div className="pe-lpick" role="dialog" aria-label={t('lkElement').replace('{x}', label)}>
      {buttons.length > 1 && (
        <label className="pe-lrow"><span>{t('lkWhich')}</span>
          <select className="input" value={which} onChange={(e) => setWhich(+e.target.value)}>
            {buttons.map((b, i) => <option key={i} value={i}>{b.label || '…'}</option>)}
          </select>
        </label>
      )}
      <label className="pe-h" htmlFor="pe-lq">{t('lkElement').replace('{x}', label)}</label>
      <div className="pe-hash big"><span aria-hidden="true">#</span>
        <input id="pe-lq" ref={inp} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} spellCheck="false" autoCapitalize="off" autoComplete="off"
          role="combobox" aria-expanded="true" aria-controls="pe-lopts" aria-activedescendant={list[at] ? 'pe-lo' + at : undefined} />
      </div>
      <ul className="pe-lopts" id="pe-lopts" role="listbox">
        {list.map((r, i) => (
          <li key={r.top ? 'top' : r.bid + (r.iid || '')} id={'pe-lo' + i} role="option" aria-selected={i === at} className={i === at ? 'on' : ''} onMouseEnter={() => setAt(i)} onMouseDown={(e) => { e.preventDefault(); choose(r); }}>
            {r.top ? <><b>{t('lkTop')}</b><span>{t('lkNoHash')}</span></>
              : <><BIcon t={r.kind} /><b>#{r.anchor || r.fresh}</b><span>{r.label}{r.fresh ? ' · ' + t('lkNew') : ''}</span></>}
          </li>
        ))}
        {!list.length && qq && <li className="on" role="option" aria-selected="true" onMouseDown={(e) => { e.preventDefault(); choose(null); }}><b>#{qq}</b><span>{t('lkNew')}</span></li>}
      </ul>
      <p className="pe-hint">{t('lkEnter')}</p>
      <button className="btn sm ghost" onClick={onCancel}>{t('lkCancel')}</button>
    </div>
  );
}

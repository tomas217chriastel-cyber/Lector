import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';

// Five stops, each pointing at the part of the editor it is about.
const STOPS = [['pages', 'tour1'], ['qbar', 'tour2'], ['stage', 'tour3'], ['link', 'tour4'], ['find', 'tour5']];

export default function Tour({ onEnd }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState(null);
  const card = useRef(null);
  const [tgt, key] = STOPS[i];
  useLayoutEffect(() => {
    const place = () => {
      const el = document.querySelector(`[data-tour="${tgt}"]`);
      const r = el && el.getBoundingClientRect();
      setBox(r && r.width ? { x: r.left, y: r.top, w: r.width, h: r.height } : null);
    };
    place();
    addEventListener('resize', place);
    return () => removeEventListener('resize', place);
  }, [tgt]);
  useEffect(() => { card.current && card.current.querySelector('.pe-tnext').focus(); }, [i]);
  useEffect(() => { const back = document.activeElement; return () => { if (back && back.focus && document.contains(back)) back.focus(); }; }, []);
  const last = i === STOPS.length - 1;
  const next = () => (last ? onEnd() : setI(i + 1));
  // the card sits below the highlighted part, or above it when there is no room
  const vw = innerWidth, vh = innerHeight, cw = Math.min(380, vw - 24);
  let pos = { left: (vw - cw) / 2, top: vh / 2 - 100 };
  if (box) {
    const below = box.y + box.h + 14, fitsBelow = below + 230 < vh;
    pos = { left: Math.max(12, Math.min(vw - cw - 12, box.x + Math.min(40, box.w / 2) - 30)), top: fitsBelow ? below : Math.max(12, box.y - 244) };
    if (box.h > vh * 0.5) pos = { left: Math.max(12, Math.min(vw - cw - 12, box.x + box.w / 2 - cw / 2)), top: box.y + 40 };
  }
  return (
    <div className="pe-tour" onKeyDown={(e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onEnd(); return; }
      if (e.key === 'Tab' && card.current) { // keep the keyboard inside the card
        const f = [...card.current.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
        e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    }}>
      <div className="pe-tspot" style={box ? { left: box.x - 4, top: box.y - 4, width: box.w + 8, height: box.h + 8 } : { left: '50%', top: '50%', width: 0, height: 0 }} aria-hidden="true" />
      <div className="pe-tcard" ref={card} role="dialog" aria-modal="true" aria-labelledby="pe-th" style={{ ...pos, width: cw }}>
        <div className="pe-tsteps" aria-label={t('tourStep').replace('{n}', i + 1).replace('{m}', STOPS.length)}>
          {STOPS.map((s, j) => <i key={s[0]} className={j === i ? 'on' : j < i ? 'done' : ''} />)}
        </div>
        <h2 id="pe-th">{t(key + 'h')}</h2>
        <p>{t(key + 'b')}</p>
        <div className="pe-tact">
          <button className="pe-tskip" onClick={onEnd}>{t('tourSkip')}</button>
          <span className="pe-fill" />
          {i > 0 && <button className="btn sm" onClick={() => setI(i - 1)}>{t('tourBack')}</button>}
          <button className="btn vi sm pe-tnext" onClick={next}>{last ? t('tourDone') : t('tourNext')}</button>
        </div>
      </div>
    </div>
  );
}

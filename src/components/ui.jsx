import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { capsOf, APPS, appName } from '../data/index.js';
import { keyName, t, getLang } from '../lib/i18n.jsx';
import { useApp } from '../lib/store.jsx';

export const Arrow = ({ size = 16 }) => (
  <svg className="arr" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Spark = ({ size = 18 }) => (
  <svg className="spark" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></svg>
);
export const Check = ({ size = 14, color = '#0b0b0c' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
);
export const Chevron = ({ dir = 'right' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} /></svg>
);
export const Upload = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V4M6 10l6-6 6 6M4 20h16" /></svg>
);
export const Send = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 12l16-8-6 16-2-6z" /></svg>
);
export const Logo = () => (
  <svg width="30" height="30" viewBox="0 0 34 34" aria-hidden="true"><polygon points="17,2 29,13 17,32 5,13" fill="var(--ac)" /><polygon points="17,2 17,32 5,13" fill="var(--ac2)" /><polygon points="17,2 29,13 17,17 5,13" fill="#fff" opacity=".75" /></svg>
);

export function Caps({ keys, xl, press }) {
  return (
    <span className="caps" style={xl ? { gap: 13 } : null}>
      {capsOf(keys).map((c, i) => c.sep
        ? <span key={i} className="sep">{c.sep}</span>
        : <span key={i} className={'cap' + (xl ? ' xl' : '') + (press ? ' press' : '')}>{keyName(c.key)}</span>)}
    </span>
  );
}

// Big headline whose words rise out of a mask one by one
export function Rise({ text, delay = 200 }) {
  return String(text).split(' ').map((w, i) => (
    <span key={i}>{i > 0 && ' '}<span className="mk"><span style={{ animationDelay: delay + i * 70 + 'ms' }}>{w}</span></span></span>
  ));
}

// Odometer: every digit rolls up from 0 each time the page opens.
export function Roll({ value, className, style }) {
  const s = String(value);
  const [on, setOn] = useState(false);
  useEffect(() => { let b; const a = requestAnimationFrame(() => { b = requestAnimationFrame(() => setOn(true)); }); return () => { cancelAnimationFrame(a); cancelAnimationFrame(b); }; }, []);
  const chars = s.split('');
  return (
    <span className={'roll' + (className ? ' ' + className : '')} style={style} role="text" aria-label={s}>
      {chars.map((ch, i) => {
        const fromRight = chars.length - i;
        if (!/\d/.test(ch)) return <span key={'c' + fromRight} aria-hidden="true">{ch}</span>;
        const d = Number(ch);
        return (
          <span key={'d' + fromRight} className="rd" aria-hidden="true">
            <span style={{ transform: `translateY(${on ? -(10 + d) * 5 : 0}%)`, transitionDelay: fromRight * 90 + 'ms' }}>
              {Array.from({ length: 20 }, (_, k) => <i key={k}>{k % 10}</i>)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

// Page head: G1 gradient swoosh and a soft accent aurora (L6) behind the title,
// a hairline that draws in under it (L9), section tabs and the program chooser.
export function PageHead({ title, sub, tabs, picker, back, children }) {
  return (
    <header className="phead">
      <div className="g1" aria-hidden="true"><i /></div>
      <div className="aurora" aria-hidden="true" />
      <div className="phead-t">
        {back && <a href={back[0]} className="m mute back-link">← {back[1]}</a>}
        <h1 className="h-xl"><Rise text={title} /></h1>
        {sub && <p className="sub bi" style={{ animationDelay: '260ms' }}>{sub}</p>}
      </div>
      <span className="phead-line" aria-hidden="true" />
      {(tabs || picker) && (
        <div className="phead-bar bi" style={{ animationDelay: '320ms' }}>
          {tabs && <Tabs items={tabs} />}
          {picker && <ProgramPicker />}
        </div>
      )}
      {children}
    </header>
  );
}

// Section tabs, in the same glass pill as the nav; the white indicator slides to the active one.
export function Tabs({ items, label }) {
  const wrap = useRef(null);
  const [ind, setInd] = useState(null);
  const active = items.findIndex((x) => x[2]);
  useLayoutEffect(() => {
    const el = active >= 0 && wrap.current && wrap.current.children[active + 1];
    setInd(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [active, items.length, getLang()]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <nav className="pill tabs" ref={wrap} aria-label={label || t('sections')}>
      <span className="ind" aria-hidden="true" style={ind ? { left: ind.left, width: ind.width } : { opacity: 0 }} />
      {items.map(([href, name, on]) => <a key={href} href={href} className={on ? 'on' : ''} aria-current={on ? 'page' : undefined}>{name}</a>)}
    </nav>
  );
}

// All / Ae / Pr / Fl inside a section: filters the content and morphs the accent colour (L15).
export function ProgramPicker() {
  const [app, setApp] = useApp();
  const wrap = useRef(null);
  const [ind, setInd] = useState(null);
  const ids = ['all', ...APPS.map((a) => a.id)];
  useLayoutEffect(() => {
    const el = wrap.current && wrap.current.children[ids.indexOf(app) + 1];
    setInd(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [app, getLang()]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="pill picker" ref={wrap} role="group" aria-label={t('program')}>
      <span className="ind" aria-hidden="true" style={ind ? { left: ind.left, width: ind.width } : { opacity: 0 }} />
      {ids.map((id) => (
        <button key={id} aria-pressed={app === id} onClick={() => setApp(id)} title={id === 'all' ? t('allPrograms') : appName(id)}>
          {id !== 'all' && <i className="pdot" data-app={id} aria-hidden="true" />}{id === 'all' ? t('all') : APPS.find((a) => a.id === id).short}
        </button>
      ))}
    </div>
  );
}

// Small program badge next to an item when a section shows all three.
export const AppTag = ({ app }) => <span className="apptag" data-app={app}>{APPS.find((a) => a.id === app).short}</span>;

// Detail pages take the accent of their own program while open.
export function useAccent(app) {
  useEffect(() => {
    if (!app) return undefined;
    const d = document.documentElement.dataset;
    d.page = app;
    return () => { delete d.page; };
  }, [app]);
}

export const pad = (n) => String(n).padStart(2, '0');

// Dialogs and the editor render on <body>, above the nav and header.
export const Portal = ({ children }) => createPortal(children, document.body);

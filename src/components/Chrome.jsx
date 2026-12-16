import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Logo, Spark } from './ui.jsx';
import { t, useLang, getLang } from '../lib/i18n.jsx';
import { useApp } from '../lib/store.jsx';
import { APPS, appName } from '../data/index.js';

// Two levels: the dashboard nav (Dashboard + the chosen program) and,
// inside a program, its own sections.
const APP_PAGES = ['lessons', 'lesson', 'shortcuts', 'tests', 'test', 'exercises', 'exercise', 'mentor'];
const APP_NAV = [
  ['programs', 'programs', ['programs'], true],
  ['lessons', 'lessons', ['lessons', 'lesson']],
  ['shortcuts', 'shortcuts', ['shortcuts']],
  ['tests', 'tests', ['tests', 'test']],
  ['exercises', 'exercises', ['exercises', 'exercise']],
  ['mentor', 'ask2', ['mentor']]
];

export function Header() {
  return (
    <>
      <div className="hdr-fade" aria-hidden="true" />
      <header className="hdr">
        <a className="logo" href="#home" aria-label={'Lector, ' + t('home')}><Logo />Lector</a>
        <span style={{ flex: 1 }} />
        <a className="ask" href="#mentor"><Spark size={15} /><span>{t('ask')}</span></a>
        <MoreMenu />
      </header>
    </>
  );
}

// Library, challenges, settings and the language switch live here.
function MoreMenu() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useLang();
  const box = useRef(null);
  useEffect(() => {
    const close = () => setOpen(false);
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    window.addEventListener('hashchange', close); document.addEventListener('pointerdown', out);
    return () => { window.removeEventListener('hashchange', close); document.removeEventListener('pointerdown', out); };
  }, []);
  return (
    <div className="more" ref={box}>
      <button className="icon-btn sm" aria-expanded={open} aria-label={t('more')} onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={open ? 'M6 6l12 12M18 6L6 18' : 'M4 8h16M4 16h16'} /></svg>
      </button>
      {open && (
        <div className="more-pop glass">
          <a href="#library">{t('library')}</a><a href="#challenges">{t('challenges')}</a><a href="#settings">{t('settings')}</a>
          <div className="seg2" role="group" aria-label={t('language')}>
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'sk'} onClick={() => setLang('sk')}>SK</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Nav({ page }) {
  const wrap = useRef(null);
  const [ind, setInd] = useState(null);
  const [hov, setHov] = useState(null);
  const [app] = useApp();
  const inApp = APP_PAGES.includes(page);
  const items = inApp ? APP_NAV : [['home', 'home', ['home', 'library', 'challenges', 'settings']], ['programs', 'programs', ['programs']]];
  const active = items.findIndex((n) => n[2].includes(page));
  const target = hov == null ? active : hov;
  const lang = getLang();
  useLayoutEffect(() => {
    const el = target >= 0 && wrap.current && wrap.current.querySelectorAll('a')[target];
    setInd(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [target, page, lang, inApp, app]);
  return (
    <nav className={'nav' + (inApp ? ' in-app' : '')} ref={wrap} aria-label="Menu" onMouseLeave={() => setHov(null)} key={inApp ? 'app' : 'main'}>
      {ind && <span className="ind" aria-hidden="true" style={{ left: ind.left, width: ind.width }} />}
      {items.map(([h, label, , back], i) => (
        <a key={h} href={'#' + h} className={(i === target ? 'on' : '') + (back ? ' back' : '')} aria-current={i === active ? 'page' : undefined} onMouseEnter={() => setHov(i)}>
          {back && <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>}
          {back ? <><span className="kb">{APPS.find((x) => x.id === app).short}</span><span className="nl">{appName(app)}</span></> : <span className="nl">{t(label)}</span>}
        </a>
      ))}
    </nav>
  );
}

// Grain, page curtain, trailing cursor and glitter on buttons
export function Effects({ routeKey }) {
  const ring = useRef(null), dot = useRef(null);
  useEffect(() => glitter(), []);
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('has-cursor');
    const f = { tx: -99, ty: -99, cx: -99, cy: -99, rx: -99, ry: -99 };
    const move = (e) => {
      f.tx = e.clientX; f.ty = e.clientY;
      const t = e.target.closest ? e.target : null;
      const r = ring.current;
      if (r && !document.documentElement.dataset.dragging) {
        const lab = t && t.closest('[data-cursor]');
        if (lab) { r.dataset.label = '1'; r.querySelector('b').textContent = lab.getAttribute('data-cursor'); }
        else { delete r.dataset.label; r.dataset.h = t && t.closest('a,button,input,textarea,label,[role=button]') ? '1' : ''; }
      }
    };
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      f.cx += (f.tx - f.cx) * 0.4; f.cy += (f.ty - f.cy) * 0.4; f.rx += (f.tx - f.rx) * 0.14; f.ry += (f.ty - f.ry) * 0.14;
      if (dot.current) dot.current.style.transform = `translate(${f.cx.toFixed(1)}px,${f.cy.toFixed(1)}px)`;
      if (ring.current) ring.current.style.transform = `translate(${f.rx.toFixed(1)}px,${f.ry.toFixed(1)}px)`;
    };
    window.addEventListener('pointermove', move);
    loop();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('pointermove', move); document.documentElement.classList.remove('has-cursor'); };
  }, []);
  return (
    <>
      <div key={routeKey} className="curtain" aria-hidden="true" />
      <svg className="grain" aria-hidden="true"><filter id="grainf"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch" /></filter><rect width="100%" height="100%" filter="url(#grainf)" /></svg>
      <div className="cur-ring" ref={ring} aria-hidden="true" style={{ transform: 'translate(-99px,-99px)' }}><i /><b /></div>
      <div className="cur-dot" ref={dot} aria-hidden="true" style={{ transform: 'translate(-99px,-99px)' }}><i /></div>
    </>
  );
}

// Hovering a button starts a shine sweep with glitter. The animation always plays
// to the end, even when the pointer leaves early; a new one starts only after it ends.
const SPARK_COLORS = ['#fff', 'var(--vi)', '#fff', 'var(--vi2)', '#fde68a'];
function glitter() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
  const layer = document.createElement('div');
  layer.className = 'glitter';
  layer.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layer);
  const play = (btn) => {
    if (btn.classList.contains('glint') || btn.disabled || document.documentElement.dataset.fx === 'off') return;
    btn.classList.add('glint');
    const done = (e) => { if (e.target === btn && e.animationName === 'glint') { btn.classList.remove('glint'); btn.removeEventListener('animationend', done); } };
    btn.addEventListener('animationend', done);
    const r = btn.getBoundingClientRect();
    const n = document.documentElement.dataset.fx === 'lite' ? 6 : 14;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i');
      const x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height;
      const ang = Math.random() * Math.PI * 2, dist = 21 + Math.random() * 44;
      const size = 6 + Math.random() * 8;
      p.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px;--dx:${(Math.cos(ang) * dist).toFixed(1)}px;--dy:${(Math.sin(ang) * dist - 13).toFixed(1)}px;--c:${SPARK_COLORS[i % SPARK_COLORS.length]};animation-delay:${Math.round(Math.random() * 340)}ms`;
      p.addEventListener('animationend', () => p.remove());
      layer.appendChild(p);
    }
  };
  const over = (e) => { const b = e.target.closest && e.target.closest('.btn, .icon-btn'); if (b && !b.contains(e.relatedTarget)) play(b); };
  const focus = (e) => { const b = e.target.closest && e.target.closest('.btn, .icon-btn'); if (b && b.matches(':focus-visible')) play(b); };
  document.addEventListener('pointerover', over);
  document.addEventListener('focusin', focus);
  return () => { document.removeEventListener('pointerover', over); document.removeEventListener('focusin', focus); layer.remove(); };
}

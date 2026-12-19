import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Logo } from './ui.jsx';
import Icon from './Icon.jsx';
import { t, useLang, getLang } from '../lib/i18n.jsx';
import { useInstall } from '../lib/install.js';
import { SECTIONS, sectionOf } from '../lib/sections.js';

// Logo on the left, the menu (settings, install, language) on the right.
export function Header() {
  return (
    <header className="hdr">
      <a className="logo" href="#home" aria-label={'Lector, ' + t('portfolio')}><Logo /><span>Lector</span></a>
      <Menu />
    </header>
  );
}

// Windows browsers (not the desktop app) get a one-click desktop shortcut with the Lector icon.
const WIN = typeof navigator !== 'undefined' && /Windows/.test(navigator.userAgent) && !/Electron/.test(navigator.userAgent);

function Menu() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useLang();
  const install = useInstall();
  const box = useRef(null);
  useEffect(() => {
    const close = () => setOpen(false);
    const out = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('hashchange', close); document.addEventListener('pointerdown', out); document.addEventListener('keydown', esc);
    return () => { window.removeEventListener('hashchange', close); document.removeEventListener('pointerdown', out); document.removeEventListener('keydown', esc); };
  }, []);
  return (
    <div className="menu" ref={box}>
      <button className="btn icon" aria-expanded={open} aria-label={t('menu')} onClick={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'gear'} size={19} />
      </button>
      {open && (
        <div className="menu-pop pill-glass" role="menu">
          <a href="#settings" role="menuitem"><Icon name="gear" size={17} />{t('settings')}</a>
          {install && <button role="menuitem" onClick={() => { setOpen(false); install(); }}><Icon name="down" size={17} />{t('installApp')}</button>}
          {WIN && <a href="./lector-shortcut.cmd" download="Lector shortcut.cmd" role="menuitem" title={t('shortcutHint')} onClick={() => setOpen(false)}><Icon name="down" size={17} />{t('desktopShortcut')}</a>}
          <div className="menu-lang" role="group" aria-label={t('language')}>
            <button aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button aria-pressed={lang === 'sk'} onClick={() => setLang('sk')}>SK</button>
          </div>
        </div>
      )}
    </div>
  );
}

// N1 frosted rail on the left (desktop) / N4 tab bar with labels (phone). Same markup, CSS decides.
export function Nav({ page }) {
  const wrap = useRef(null);
  const [ind, setInd] = useState(null);
  const active = sectionOf(page);
  const lang = getLang();
  useLayoutEffect(() => {
    const place = () => {
      const el = active >= 0 && wrap.current && wrap.current.querySelectorAll('a')[active];
      setInd(el ? { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight } : null);
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [active, lang]);
  return (
    <nav className="nv" ref={wrap} aria-label={t('sections')}>
      <span className="ind" aria-hidden="true" style={ind || { opacity: 0 }} />
      {SECTIONS.map(([href, icon, label], i) => (
        <a key={href} href={'#' + href} className={i === active ? 'on' : ''} aria-current={i === active ? 'page' : undefined} data-tip={t(label)}>
          <Icon name={icon} size={22} /><span className="nl">{t(label)}</span>
        </a>
      ))}
    </nav>
  );
}

// Spotlight edge (L5): cards light up along their border where the pointer is.
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    let last = null;
    const move = (e) => {
      const el = e.target.closest && e.target.closest('.card, .spot');
      if (last && last !== el) last.style.removeProperty('--sx');
      last = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--sx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--sy', (e.clientY - r.top) + 'px');
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
}

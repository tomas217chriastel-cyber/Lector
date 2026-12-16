import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Logo, Spark } from './ui.jsx';
import { useProgress, streak } from '../lib/store.jsx';
import { levelStats } from '../lib/levels.js';

export const NAV = [
  ['domov', 'Domov', ['domov']],
  ['lekcie', 'Lekcie', ['lekcie', 'lekcia']],
  ['skratky', 'Skratky', ['skratky']],
  ['testy', 'Testy', ['testy', 'test']],
  ['cvicenia', 'Cvičenia', ['cvicenia', 'cvicenie']],
  ['mentor', 'Mentor', ['mentor']]
];

export function Header() {
  const { p, where, status } = useProgress();
  const s = streak(p.days);
  const lv = levelStats(p, 1);
  return (
    <>
      <div className="hdr-fade" aria-hidden="true" />
      <header className="hdr">
        <a className="logo" href="#domov" aria-label="Učebňa, domov"><Logo />Učebňa</a>
        <div className="status m">
          <div><div><span className="lime">●</span> Séria {s} {s === 1 ? 'deň' : s >= 2 && s <= 4 ? 'dni' : 'dní'}</div><div className="mute">Úroveň 1 · {Math.round(lv.pct * 100)} %</div></div>
          <div><div><a href="#kniznica">Knižnica</a> · <a href="#vyzvy">Výzvy</a> · <a href="#nastavenia">Nastavenia</a></div><div className="mute">{status === 'loading' ? 'Načítavam postup…' : where === 'account' ? 'Postup v účte' : 'Postup v prehliadači'}</div></div>
        </div>
        <a className="btn" data-mag href="#mentor"><Spark />Opýtaj sa Clauda</a>
        <MoreMenu />
      </header>
    </>
  );
}

// Small screens hide the status bar, so its links move into this menu.
function MoreMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('hashchange', close);
    return () => window.removeEventListener('hashchange', close);
  }, []);
  return (
    <div className="more">
      <button className="icon-btn" aria-expanded={open} aria-label="Ďalšie stránky" onClick={() => setOpen(!open)}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
      </button>
      {open && (
        <div className="more-pop glass">
          <a href="#kniznica">Knižnica</a><a href="#vyzvy">Výzvy</a><a href="#nastavenia">Nastavenia</a>
        </div>
      )}
    </div>
  );
}

export function Nav({ page }) {
  const wrap = useRef(null);
  const [ind, setInd] = useState(null);
  const [hov, setHov] = useState(null);
  const active = NAV.findIndex((n) => n[2].includes(page));
  const target = hov == null ? active : hov;
  useLayoutEffect(() => {
    const el = target >= 0 && wrap.current && wrap.current.querySelectorAll('a')[target];
    setInd(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
  }, [target, page]);
  return (
    <nav className="nav" ref={wrap} aria-label="Hlavné menu" onMouseLeave={() => setHov(null)}>
      {ind && <span className="ind" aria-hidden="true" style={{ left: ind.left, width: ind.width }} />}
      {NAV.map(([h, label], i) => (
        <a key={h} href={'#' + h} className={i === target ? 'on' : ''} aria-current={i === active ? 'page' : undefined} onMouseEnter={() => setHov(i)}>{label}</a>
      ))}
    </nav>
  );
}

// Grain, page curtain, trailing cursor and magnetic buttons
export function Effects({ routeKey }) {
  const ring = useRef(null), dot = useRef(null);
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
      document.querySelectorAll('[data-mag]').forEach((el) => {
        const b = el.getBoundingClientRect(), dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
        el.style.translate = Math.hypot(dx, dy) < Math.max(b.width, b.height) * 0.9 ? (dx * 0.22).toFixed(1) + 'px ' + (dy * 0.3).toFixed(1) + 'px' : '0px 0px';
      });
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

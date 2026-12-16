import { useEffect, useMemo, useRef, useState } from 'react';
import { LESSONS, ytUrl } from '../data/lessons.js';
import { TESTS } from '../data/tests.js';
import { EXERCISES, challengeOf } from '../data/exercises.js';
import { ALL_SHORTCUTS, keysOf } from '../data/shortcuts.js';
import { useProgress, useOS, today } from '../lib/store.jsx';
import { lessonDone, testPassed, exerciseDone } from '../lib/levels.js';
import { Lock } from '../components/ui.jsx';
import { fxNow, fpsWatch } from '../lib/fx.js';

const COLS = 7;
const KIND = {
  L: { cat: 'Lekcia', bg: '#7c3aed' }, K: { cat: 'Skratka', bg: '#d9f99d' }, T: { cat: 'Test', bg: '#ff7a59' },
  C: { cat: 'Cvičenie', bg: '#93c5fd' }, V: { cat: 'Výzva dňa', bg: '#1e1b4b' }, M: { cat: 'Mentor', bg: '#f4f4f5' }, Y: { cat: 'Video', bg: '#fbbf24' }, B: { cat: 'Knižnica', bg: '#f4f4f5' }
};

function buildTiles(p, os) {
  const t = [];
  const L = LESSONS, E = EXERCISES;
  const pick = (id) => ALL_SHORTCUTS.find((s) => s.id === id);
  const key = (id) => { const s = pick(id); return { k: 'K', t: s.a, lv: 1, meta: keysOf(s, os), key: keysOf(s, os).split(' / ')[0].split(' + ').pop(), href: '#skratky', done: !!p.known[s.id], tags: [s.app, s.group] }; };
  const les = (l) => ({ k: 'L', t: l.title, lv: l.level, meta: l.mins + ' min', href: l.locked ? null : '#lekcia-' + l.id, locked: l.locked, done: lessonDone(p, l), tags: ['úroveň ' + l.level] });
  const ex = (e) => ({ k: 'C', t: e.title, lv: e.level, meta: e.mins + ' min', href: e.locked ? null : '#cvicenie-' + e.id, locked: e.locked, done: exerciseDone(p, e), tags: e.techniques.slice(0, 2) });
  const te = (x) => ({ k: 'T', t: x.title, lv: x.level, meta: x.questions.length + ' otázok', href: '#test-' + x.id, done: testPassed(p, x), tags: ['test'] });
  const ch = challengeOf(today());
  const vid = (li) => { const l = L[li], v = l.videos[0]; return { k: 'Y', t: v.t, lv: l.level, meta: v.by || 'YouTube', href: ytUrl(v), ext: true, tags: ['video'] }; };
  const lib = { k: 'B', t: 'Knižnica: všetko na jednom mieste', lv: 1, meta: 'hľadať', href: '#kniznica', tags: ['knižnica'] };
  // interleave so neighbouring tiles differ; only three locked tiles as a taste of what comes next
  t.push(les(L[0]), key('k1-31'), ex(E[0]), te(TESTS[0]), vid(0), { k: 'V', t: ch.t, lv: 1, meta: ch.mins + ' min', href: '#vyzvy', done: !!p.challenges[today()], tags: ['dnes'] }, les(L[1]));
  t.push(key('k1-19'), { k: 'M', t: 'Pošli snímky Claudovi', lv: 1, meta: 'video', href: '#mentor', tags: ['claude'] }, te(TESTS[3]), ex(E[1]), les(L[2]), key('k1-30'), vid(2));
  t.push(te(TESTS[1]), ex(E[2]), les(L[3]), key('k1-23'), vid(3), les(L[6]), key('k1-26'));
  t.push(les(L[4]), key('k1-35'), te(TESTS[2]), ex(E[3]), vid(4), key('k1-20'), les(L[5]));
  t.push(ex(E[7]), key('k1-18'), vid(5), key('k1-32'), lib, les(L[11]), vid(1));
  return t.map((x, i) => ({ ...x, i, code: 'Ú' + x.lv + ' · ' + String(i + 1).padStart(2, '0') }));
}

function Art({ k, keyLabel, delay }) {
  if (k === 'L') return (
    <svg viewBox="0 0 100 100" width="80%" height="80%" aria-hidden="true"><path d="M8 88 L92 88 M8 88 L8 8" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" fill="none" /><path d="M12 84 C 50 84, 50 16, 88 16" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" /><circle r="5" fill="#fff"><animateMotion dur="2.1s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keyPoints="0;1" keySplines=".42 0 .58 1" path="M12 84 C 50 84, 50 16, 88 16" /></circle></svg>
  );
  if (k === 'K') return <div className="hk" style={{ animationDelay: delay + 'ms' }}>{keyLabel}</div>;
  if (k === 'T') return (
    <div style={{ width: '70%', display: 'flex', flexDirection: 'column', gap: 8 }}><div className="hb" /><div className="hb on"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#0b0b0c" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg></div><div className="hb" /></div>
  );
  if (k === 'C') return (
    <div style={{ position: 'relative', width: '70%', height: '70%', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}><div className="hball" /><div style={{ position: 'absolute', bottom: 3, width: 34, height: 5, borderRadius: '50%', background: 'rgba(0,0,0,.25)' }} /></div>
  );
  if (k === 'V') return (
    <svg className="hspin" viewBox="0 0 60 100" width="45%" height="75%" aria-hidden="true"><polygon points="30,2 52,30 30,98 8,30" fill="#a78bfa" /><polygon points="30,2 30,98 8,30" fill="#7c3aed" /><polygon points="30,2 52,30 30,40 8,30" fill="#ddd6fe" /></svg>
  );
  if (k === 'M') return (
    <div style={{ width: '76%', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 5 }}>
      {[[20, 20], [45, 55], [60, 70], [80, 40]].map(([x, y], i) => (
        <div key={i} style={{ aspectRatio: '16/10', background: '#27272a', borderRadius: 3, position: 'relative', boxShadow: i === 2 ? '0 0 0 2px #ef4444' : 'none' }}><i style={{ position: 'absolute', left: x + '%', top: y + '%', width: 8, height: 8, borderRadius: '50%', background: '#a78bfa' }} /></div>
      ))}
    </div>
  );
  if (k === 'B') return (
    <svg viewBox="0 0 100 100" width="62%" height="62%" aria-hidden="true"><rect x="14" y="20" width="14" height="64" rx="2" fill="#7c3aed" /><rect x="31" y="14" width="14" height="70" rx="2" fill="#0b0b0c" /><rect x="48" y="26" width="14" height="58" rx="2" fill="#a3e635" /><rect x="64" y="22" width="14" height="62" rx="2" fill="#ff7a59" transform="rotate(12 71 84)" /><path d="M8 86h84" stroke="#0b0b0c" strokeWidth="3" /></svg>
  );
  return (
    <div style={{ position: 'relative', width: 55, height: 55 }}><div className="hpulse" /><div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: '#0b0b0c', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="21" height="21" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></div></div>
  );
}

export default function Home() {
  const { p } = useProgress();
  const [os] = useOS();
  const [view, setView] = useState('grid');
  const tiles = useMemo(() => buildTiles(p, os), [p, os]);
  const stage = useRef(null), lens = useRef(null), mb = useRef(null), ro = useRef(null);

  useEffect(() => {
    if (view !== 'grid') return;
    const st = stage.current; if (!st) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { ox: 0, oy: 0, vx: 0, vy: 0, sc: 1, rx: 0, ry: 0, drag: false, moved: 0, idle: 0, cx: -999, cy: -999, tx: -999, ty: -999, blur: false, hArt: null, lf: 0, gx: 0, gy: 0 };
    const ring = () => document.querySelector('.cur-ring');
    const down = (e) => { if (e.button !== 0 || !st.contains(e.target)) return; s.drag = true; s.moved = 0; s.lx = e.clientX; s.ly = e.clientY; s.vx = s.vy = 0; };
    const move = (e) => {
      s.tx = e.clientX; s.ty = e.clientY; s.idle = 0;
      const tile = !s.drag && e.target.closest ? e.target.closest('[data-tile]') : null;
      const art = tile ? tile.querySelector('.hart') : null;
      if (s.hArt && s.hArt !== art) s.hArt.style.transform = '';
      s.hArt = art;
      if (art && !reduce) {
        const r = tile.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        art.style.transform = `perspective(610px) rotateX(${(-py * 21).toFixed(1)}deg) rotateY(${(px * 21).toFixed(1)}deg) scale(1.08)`;
      }
      if (!s.drag) return;
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY;
      s.ox += dx / s.sc; s.oy += dy / s.sc; s.moved += Math.abs(dx) + Math.abs(dy);
      s.vx = s.vx * 0.5 + dx * 0.5; s.vy = s.vy * 0.5 + dy * 0.5;
      const r = ring(); if (r && s.moved > 6) { document.documentElement.dataset.dragging = '1'; }
    };
    const focus = (e) => {
      const el = e.target.closest && e.target.closest('[data-tile]');
      if (!el || !st.contains(el)) return;
      const i = [...st.querySelectorAll('[data-tile]')].indexOf(el);
      const W = st.clientWidth, H = st.clientHeight;
      const TW = Math.max(240, Math.ceil(W / 0.86 / 6)), TH = Math.max(TW, Math.ceil(H / 0.86 / 4));
      const n = st.querySelectorAll('[data-tile]').length, GW = COLS * TW, GH = Math.ceil(n / COLS) * TH;
      const c = i % COLS, r = Math.floor(i / COLS);
      const x = ((c * TW + s.ox) % GW + GW) % GW - (GW - W) / 2 - TW / 2;
      const y = ((r * TH + s.oy) % GH + GH) % GH - (GH - H) / 2 - TH / 2;
      s.gx = W / 2 - (x + TW / 2); s.gy = H / 2 - (y + TH / 2); s.vx = s.vy = 0; s.idle = 0;
      st.scrollLeft = 0; st.scrollTop = 0;
    };
    const leave = (e) => { if (!e.relatedTarget) { s.tx = s.ty = -999; } };
    const up = () => { s.drag = false; delete document.documentElement.dataset.dragging; };
    const click = (e) => { if (s.moved > 6 && st.contains(e.target)) { e.preventDefault(); e.stopPropagation(); } s.moved = 0; };
    const wheel = (e) => { if (!st.contains(e.target)) return; e.preventDefault(); s.vx -= e.deltaX * 0.06; s.vy -= e.deltaY * 0.06; };
    window.addEventListener('pointerdown', down); window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    window.addEventListener('click', click, true); document.addEventListener('mouseout', leave); st.addEventListener('focusin', focus); st.addEventListener('wheel', wheel, { passive: false });
    const cl = (v, m) => Math.max(-m, Math.min(m, v));
    let raf;
    const watch = fpsWatch();
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const fx = fxNow(), full = fx === 'full', off = fx === 'off' || reduce;
      if (now && !s.drag && fx === 'full' && document.documentElement.dataset.fxset !== '1') watch(now);
      s.cx += (s.tx - s.cx) * 0.25; s.cy += (s.ty - s.cy) * 0.25;
      if (s.gx || s.gy) { const ax = s.gx * 0.18, ay = s.gy * 0.18; s.ox += ax; s.oy += ay; s.gx -= ax; s.gy -= ay; if (Math.abs(s.gx) + Math.abs(s.gy) < 0.5) { s.ox += s.gx; s.oy += s.gy; s.gx = s.gy = 0; } }
      if (!s.drag) { s.ox += s.vx; s.oy += s.vy; s.vx *= 0.93; s.vy *= 0.93; if (++s.idle > 180 && !off) { s.ox -= 0.25; s.oy -= 0.12; } }
      else { s.vx *= 0.85; s.vy *= 0.85; }
      s.sc += ((s.drag && s.moved > 6 ? 0.86 : 1) - s.sc) * 0.12;
      const k = off ? 0 : 0.18;
      s.ry += (cl(s.vx * k, 5) - s.ry) * 0.1; s.rx += (cl(-s.vy * k, 5) - s.rx) * 0.1;
      const skx = off ? 0 : cl(-s.vx * 0.05, 3), sky = off ? 0 : cl(-s.vy * 0.03, 2);
      st.style.transform = `perspective(1600px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) skew(${skx.toFixed(2)}deg,${sky.toFixed(2)}deg) scale(${s.sc.toFixed(4)})`;
      // motion blur: directional blur + RGB split, driven by velocity
      const bx = Math.min(21, Math.abs(s.vx) * 0.6), by = Math.min(21, Math.abs(s.vy) * 0.6);
      if (!full || (bx < 0.35 && by < 0.35)) { if (s.blur) { st.style.filter = 'none'; s.blur = false; } }
      else if (mb.current && ro.current) {
        mb.current.setAttribute('stdDeviation', bx.toFixed(1) + ' ' + by.toFixed(1));
        ro.current.setAttribute('dx', cl(s.vx * 0.3, 13).toFixed(1)); ro.current.setAttribute('dy', cl(s.vy * 0.3, 13).toFixed(1));
        if (!s.blur) { st.style.filter = 'url(#mblur)'; s.blur = true; }
      }
      const W = st.clientWidth, H = st.clientHeight;
      const TW = Math.max(240, Math.ceil(W / 0.86 / 6)), TH = Math.max(TW, Math.ceil(H / 0.86 / 4));
      const els = st.querySelectorAll('[data-tile]');
      const rows = Math.ceil(els.length / COLS), GW = COLS * TW, GH = rows * TH;
      // curved wall: tiles sit on a cylinder, edges bend away; lens around the cursor pulls tiles forward and sharpens them
      const R = W * 1.2, LR = Math.max(260, Math.min(W, H) * 0.36);
      const lensOn = s.tx > -900 && !s.drag && !off;
      s.lf += ((lensOn ? 1 : 0) - s.lf) * 0.08;
      if (lens.current) { lens.current.style.transform = `translate(${s.cx.toFixed(1)}px,${s.cy.toFixed(1)}px) scale(${(0.6 + s.lf * 0.4).toFixed(3)})`; lens.current.style.opacity = s.lf.toFixed(3); lens.current.style.width = lens.current.style.height = LR * 2 + 'px'; lens.current.style.margin = -LR + 'px 0 0 ' + -LR + 'px'; }
      for (let i = 0; i < els.length; i++) {
        const c = i % COLS, r = Math.floor(i / COLS);
        const x = ((c * TW + s.ox) % GW + GW) % GW - (GW - W) / 2 - TW / 2;
        const y = ((r * TH + s.oy) % GH + GH) % GH - (GH - H) / 2 - TH / 2;
        const rel = x + TW / 2 - W / 2, th = off ? 0 : rel / R;
        let X = off ? x : W / 2 + R * Math.sin(th) - TW / 2, Y = y, Z = off ? 0 : R * (Math.cos(th) - 1);
        // lens influence
        const dx = X + TW / 2 - s.cx, dy = Y + TH / 2 - s.cy, d = Math.hypot(dx, dy);
        let f = Math.max(0, 1 - d / (LR + TW * 0.35)); f = f * f * (3 - 2 * f) * s.lf;
        if (f > 0.001) { const push = 34 * f / Math.max(d, 1); X += dx * push; Y += dy * push; Z += 89 * f; }
        const v = off ? 0 : (Y + TH / 2 - H / 2) / (H / 2);
        const el = els[i]; el.style.width = TW + 'px'; el.style.height = TH + 'px';
        el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${(th * (1 - 0.55 * f)).toFixed(4)}rad) rotateX(${(-v * 4 * (1 - f)).toFixed(2)}deg) scale(${(1 + 0.05 * f).toFixed(4)})`;
        // edge aberration + blur, removed under the lens
        const u = Math.abs(rel) / (W / 2);
        const e = !full ? 0 : Math.round(Math.min(1, Math.max(0, (u - 0.3) / 0.7)) * (1 - f) * 8) / 8;
        if (el._e !== e) {
          el._e = e; const inn = el.firstChild, sg = rel > 0 ? 1 : -1, o = (e * 5).toFixed(1);
          inn.style.filter = e === 0 ? '' : `blur(${(e * 2.6).toFixed(2)}px) drop-shadow(${sg * o}px 0 0 rgba(255,40,90,.55)) drop-shadow(${-sg * o}px 0 0 rgba(40,200,255,.55))`;
          inn.style.opacity = (1 - e * 0.35).toFixed(3);
        }
      }
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      window.removeEventListener('click', click, true); document.removeEventListener('mouseout', leave); st.removeEventListener('focusin', focus); st.removeEventListener('wheel', wheel);
      const r = ring(); if (r) delete r.dataset.label; delete document.documentElement.dataset.dragging;
    };
  }, [view]);

  return (
    <div className="home">
      {view === 'grid' ? (
        <>
          <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
            <filter id="mblur" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
              <feGaussianBlur ref={mb} in="SourceGraphic" stdDeviation="0 0" result="b" />
              <feColorMatrix in="b" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="r" />
              <feOffset ref={ro} in="r" dx="0" dy="0" result="ro" />
              <feColorMatrix in="b" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="gb" />
              <feBlend in="ro" in2="gb" mode="screen" />
            </filter>
          </svg>
          <div className="stage" ref={stage}>
            {tiles.map((x) => {
              const inner = (
                <div className="hin" style={{ animationDelay: ((x.i % COLS) + Math.floor(x.i / COLS)) * 55 + 'ms' }}>
                  <div className="m htop"><span>{x.code}</span><span className={x.done ? 'lime' : ''}>{x.done ? '✓ Hotovo' : KIND[x.k].cat}</span></div>
                  <div className="hart" style={{ background: KIND[x.k].bg, opacity: x.locked ? 0.35 : 1 }}><Art k={x.k} keyLabel={x.key} delay={(x.i * 377) % 2100} /></div>
                  <div className="hbot">
                    <div className="httl">{x.t}</div>
                    <div className="hmeta">
                      <span className="hcats">{x.locked ? <span className="tag"><Lock /> čoskoro</span> : x.tags.map((g) => <span key={g} className="tag">{g}</span>)}</span>
                      <span className="m mute">{x.meta}</span>
                    </div>
                  </div>
                </div>
              );
              return x.href
                ? <a key={x.i} data-tile className="htile" href={x.href} target={x.ext ? '_blank' : undefined} rel={x.ext ? 'noopener noreferrer' : undefined} aria-label={KIND[x.k].cat + ': ' + x.t}>{inner}</a>
                : <div key={x.i} data-tile className="htile locked" aria-label={x.t + ', pripravujem'}>{inner}</div>;
            })}
          </div>
          <div className="hedge l" aria-hidden="true" /><div className="hedge r" aria-hidden="true" />
          <svg className="hgrain" aria-hidden="true"><filter id="hgrainf"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#hgrainf)" /></svg>
          <div className="lens" ref={lens} aria-hidden="true"><i /></div>
          <div className="hfade-b" aria-hidden="true" />
        </>
      ) : (
        <HomeList tiles={tiles} />
      )}
      <div className="seg vtoggle" role="group" aria-label="Zobrazenie">
        <span className="ind" style={{ left: view === 'grid' ? 3 : 50, width: 44 }} />
        <button aria-pressed={view === 'grid'} aria-label="Mriežka" onClick={() => setView('grid')} style={{ width: 44, padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></svg>
        </button>
        <button aria-pressed={view === 'list'} aria-label="Zoznam" onClick={() => setView('list')} style={{ width: 44, padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>
    </div>
  );
}

function HomeList({ tiles }) {
  const [f, setF] = useState('all');
  const F = [['all', 'Všetko'], ['L', 'Lekcie'], ['K', 'Skratky'], ['T', 'Testy'], ['C', 'Cvičenia'], ['Y', 'Videá']];
  const shown = tiles.filter((t) => f === 'all' || t.k === f);
  const groups = [1, 2, 3, 4].map((lv) => ({ lv, rows: shown.filter((t) => t.lv === lv) })).filter((g) => g.rows.length);
  const names = ['Začiatočník', 'Mierne pokročilý', 'Pokročilý', 'Expert'];
  return (
    <div className="page">
      <div className="bi" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '13px 89px' }}>
        <h1 className="h-xl" style={{ textTransform: 'none' }}>{F.find((x) => x[0] === f)[1]}</h1>
        <span className="h-l" style={{ color: '#5f5f68' }}>{shown.length} položiek</span>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {F.map(([id, label]) => <button key={id} className="btn sm ghost" aria-pressed={f === id} onClick={() => setF(id)} style={f === id ? { background: '#fff', color: '#0b0b0c' } : null}>{label}</button>)}
      </div>
      {groups.map((g) => (
        <section key={g.lv} className="phi">
          <div><div className="h-s">Úroveň {g.lv}</div><div className="m mute">{names[g.lv - 1]}</div></div>
          <div>
            {g.rows.map((t) => {
              const body = (<>
                <span className="dot" style={{ background: KIND[t.k].bg }} />
                <span className="slide" style={{ fontSize: 16, fontWeight: 500 }}>{t.t}</span>
                <span className="tag">{KIND[t.k].cat}</span>
                <span className={'m ' + (t.done ? 'lime' : 'mute')} style={{ textAlign: 'right' }}>{t.locked ? 'Čoskoro' : t.done ? '✓ Hotovo' : t.meta}</span>
              </>);
              const st = { display: 'grid', gridTemplateColumns: '21px minmax(0,1fr) auto 89px', alignItems: 'center', gap: 13, minHeight: 55, padding: '0 8px', textDecoration: 'none' };
              return t.href ? <a key={t.i} className="hover-row row-line" href={t.href} target={t.ext ? '_blank' : undefined} rel={t.ext ? 'noopener noreferrer' : undefined} style={st}>{body}</a> : <div key={t.i} className="row-line" style={{ ...st, opacity: 0.5 }}>{body}</div>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

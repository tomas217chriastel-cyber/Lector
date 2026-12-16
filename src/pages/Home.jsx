import { useEffect, useMemo, useRef, useState } from 'react';
import { content, challengeOf, ytUrl, keysOf, appName } from '../data/index.js';
import { useProgress, useOS, useApp, today } from '../lib/store.jsx';
import { lessonDone, testPassed, exerciseDone } from '../lib/levels.js';
import { t, L, word } from '../lib/i18n.jsx';
import { fxNow, fpsWatch } from '../lib/fx.js';
import { useFiles, fmtSize, bpmLabel } from '../lib/files.js';
import { Caps, Spark, pad } from '../components/ui.jsx';
import { TOOLS, toolsFor, toolName, ToolArt } from '../components/Tools.jsx';

const COLS = 7;
const CAT = { L: 'lessons', K: 'shortcuts', T: 'tests', C: 'exercises', V: 'challenges', M: 'mentor', Y: 'video', W: 'tool', F: 'yourFile' };
const thumb = (id) => 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };

// Every item appears once. Kinds take turns so neighbours differ; your files land in random places.
function buildTiles(p, os, app, files) {
  const c = content(app);
  const ch = challengeOf(app, today());
  const seen = new Set();
  const vids = c.lessons.flatMap((l) => l.videos).filter((v) => (seen.has(v.id) ? false : seen.add(v.id)));
  const lessonVid = new Set(c.lessons.map((l) => l.videos[0] && l.videos[0].id));
  const pools = {
    W: toolsFor(app).map((tool) => ({ k: 'W', tool: tool.id, t: toolName(tool), meta: L(tool.d) })),
    L: c.lessons.map((l, i) => ({ k: 'L', n: i + 1, t: L(l.title), meta: l.mins + ' min', href: '#lesson-' + l.id, done: lessonDone(p, l), img: l.videos[0] && thumb(l.videos[0].id) })),
    Y: vids.filter((v) => !lessonVid.has(v.id)).slice(0, 8).map((v) => ({ k: 'Y', t: v.t, meta: v.by, href: ytUrl(v), ext: true, img: thumb(v.id) })),
    T: c.tests.map((x) => ({ k: 'T', t: L(x.title), meta: x.questions.length + ' ' + word(x.questions.length, 'question'), href: '#test-' + x.id, done: testPassed(p, x), q: x.questions[0] && L(x.questions[0].q) })),
    C: c.exercises.map((e) => ({ k: 'C', t: L(e.title), meta: e.mins + ' min', href: '#exercise-' + e.id, done: exerciseDone(p, e), up: e.upload || 'video', tech: e.techniques.slice(0, 3).map((x) => L(x) || x) })),
    K: shuffle(c.shortcuts.filter((s) => !keysOf(s, os).includes(' / '))).map((s) => ({ k: 'K', t: L(s.a), meta: keysOf(s, os), keys: keysOf(s, os), href: '#shortcuts', done: !!p.known[s.id] }))
  };
  const one = [
    { k: 'M', t: t('ask'), meta: appName(app), href: '#mentor' },
    { k: 'V', t: L(ch.t), meta: ch.mins + ' min', href: '#challenges', done: !!p.challenges[today()] }
  ];
  const mine = shuffle(files || []).slice(0, 12).map((f) => ({ k: 'F', t: f.name, meta: bpmLabel(f) || (f.tags && f.tags.length ? f.tags.map((g) => '#' + g).join(' ') : fmtSize(f.size)), href: '#library-' + f.id, file: f }));
  const order = ['W', 'L', 'K', 'Y', 'T', 'W', 'C', 'K', 'L', 'W'];
  const used = { W: 0, L: 0, K: 0, Y: 0, T: 0, C: 0 };
  const base = [...one];
  const fixed = base.length + mine.length + pools.W.length + pools.L.length + pools.Y.length + pools.T.length + pools.C.length;
  const total = Math.max(35, Math.min(49, Math.ceil(fixed / COLS) * COLS));
  const keyBudget = Math.max(0, total - fixed);
  const out = [];
  for (let i = 0; out.length + base.length + mine.length < total && i < 400; i++) {
    const k = order[i % order.length];
    if (k === 'K' && used.K >= keyBudget) continue;
    const pool = pools[k];
    if (used[k] < pool.length) out.push(pool[used[k]++]);
    else if (used.K < Math.min(pools.K.length, keyBudget + 20)) out.push(pools.K[used.K++]);
  }
  out.splice(3, 0, one[0]); out.splice(16, 0, one[1]);
  for (const f of mine) out.splice(Math.floor(Math.random() * (out.length + 1)), 0, f);
  return out.slice(0, total).map((x, i) => ({ ...x, i }));
}

function Art({ x }) {
  if (x.k === 'W') return <ToolArt id={x.tool} />;
  if (x.k === 'L') return (
    <>{x.img ? <img src={x.img} alt="" loading="lazy" draggable="false" referrerPolicy="no-referrer" /> : null}<span className="hnum">{pad(x.n)}</span></>
  );
  if (x.k === 'Y') return (
    <><img src={x.img} alt="" loading="lazy" draggable="false" referrerPolicy="no-referrer" /><span className="hplay"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span></>
  );
  if (x.k === 'K') return <Caps keys={x.keys} />;
  if (x.k === 'T') return <div className="hq"><span className="m">01</span><p>{x.q}</p><div><i /><i className="on" /><i /></div></div>;
  if (x.k === 'C') return (
    <div className="hex"><span className="hup m">{x.up === 'audio' ? '♪ WAV / MP3' : x.up === 'image' ? '▣ PNG / JPG' : '▶ MP4'}</span><div>{x.tech.map((s) => <span key={s} className="chip sm">{s}</span>)}</div></div>
  );
  if (x.k === 'V') { const d = new Date(); return <div className="hday"><b>{d.getDate()}</b><span className="m">{d.toLocaleDateString(undefined, { month: 'short' })}</span></div>; }
  if (x.k === 'M') return <div className="hask"><Spark size={34} /><span>{t('askAbout')} {x.meta}</span></div>;
  if (x.k === 'F') {
    const f = x.file;
    if (f.kind === 'color') return <div className="hfile" style={{ background: f.color }}><b style={{ color: '#fff', mixBlendMode: 'difference' }}>{f.color}</b></div>;
    if (f.kind === 'note') return <div className="hfile hnote"><span>{f.text || '…'}</span></div>;
    if (f.thumbUrl) return <><img src={f.thumbUrl} alt="" draggable="false" />{f.kind === 'audio' && <span className="hplay"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></span>}</>;
    return <div className="hfile"><b>.{(f.name.split('.').pop() || '').toLowerCase()}</b><span className="m">{t(f.kind === 'project' ? 'project' : 'file')}</span></div>;
  }
  return null;
}
const media = (x) => x.k === 'L' || x.k === 'Y' || (x.k === 'F' && x.file.thumbUrl);

// A tool opened from the home wall: a window you can drag (desktop) or a sheet (phone).
function ToolWindow({ w, onClose, onFocus, onMove }) {
  const tool = TOOLS.find((x) => x.id === w.id);
  const drag = useRef(null);
  const C = tool.C;
  return (
    <section className="twin glass" role="dialog" aria-label={toolName(tool)} style={{ left: w.x, top: w.y, zIndex: 60 + w.z }} onPointerDown={onFocus}>
      <header className="twin-h"
        onPointerDown={(e) => { if (e.target.closest('button')) return; drag.current = { x: e.clientX - w.x, y: e.clientY - w.y }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) onMove(Math.max(0, Math.min(window.innerWidth - 120, e.clientX - drag.current.x)), Math.max(60, Math.min(window.innerHeight - 60, e.clientY - drag.current.y))); }}
        onPointerUp={() => { drag.current = null; }}>
        <span className="twin-a"><ToolArt id={tool.id} /></span>
        <div><b>{toolName(tool)}</b><span className="m mute">{L(tool.d)}</span></div>
        <button className="icon-btn sm" onClick={onClose} aria-label={t('close')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div className="twin-b"><C /></div>
    </section>
  );
}

const tileSize = (W, H) => {
  const TW = W < 600 ? Math.round(W * 0.62) : Math.max(270, Math.ceil(W / 0.86 / 5));
  return [TW, Math.max(Math.round(TW * 1.16), W < 600 ? 0 : Math.ceil(H / 0.86 / 3.6))];
};

export default function Home() {
  const { p } = useProgress();
  const [os] = useOS();
  const [app] = useApp();
  const files = useFiles();
  const [view, setView] = useState('grid');
  const [wins, setWins] = useState([]);
  const fileKey = files ? files.map((f) => f.id).join() : '';
  const tiles = useMemo(() => buildTiles(p, os, app, files), [p, os, app, fileKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const stage = useRef(null), lens = useRef(null), mb = useRef(null), ro = useRef(null);

  const openTool = (id) => setWins((ws) => {
    const top = ws.reduce((m, w) => Math.max(m, w.z), 0) + 1;
    if (ws.some((w) => w.id === id)) return ws.map((w) => (w.id === id ? { ...w, z: top } : w));
    const n = ws.length, W = window.innerWidth;
    return [...ws, { id, z: top, x: Math.max(16, Math.min(W - 460, W / 2 - 210 + (n - 1) * 36)), y: 96 + n * 32 }];
  });
  const close = (id) => setWins((ws) => ws.filter((w) => w.id !== id));
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') setWins((ws) => { if (!ws.length) return ws; const top = ws.reduce((a, b) => (b.z > a.z ? b : a)); return ws.filter((w) => w !== top); }); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);

  useEffect(() => {
    if (view !== 'grid') return;
    const st = stage.current; if (!st) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const s = { ox: 0, oy: 0, vx: 0, vy: 0, sc: 1, rx: 0, ry: 0, drag: false, moved: 0, idle: 0, cx: -999, cy: -999, tx: -999, ty: -999, blur: false, hArt: null, lf: 0, gx: 0, gy: 0, touch: false, t0: 0, held: false };
    const down = (e) => {
      if (e.button !== 0 || !st.contains(e.target)) return;
      s.drag = true; s.moved = 0; s.lx = e.clientX; s.ly = e.clientY; s.vx = s.vy = 0; s.held = false;
      s.touch = e.pointerType !== 'mouse';
      if (s.touch) { s.tx = s.cx = e.clientX; s.ty = s.cy = e.clientY; s.t0 = performance.now(); }
    };
    const move = (e) => {
      if (e.target.closest && e.target.closest('.twin')) { if (!s.drag) { s.tx = s.ty = -999; } return; }
      if (e.pointerType === 'mouse' || s.drag) { s.tx = e.clientX; s.ty = e.clientY; }
      s.idle = 0;
      const tile = !s.drag && e.pointerType === 'mouse' && e.target.closest ? e.target.closest('[data-tile]') : null;
      const art = tile ? tile.querySelector('.hart') : null;
      if (s.hArt && s.hArt !== art) s.hArt.style.transform = '';
      s.hArt = art;
      if (art && !reduce) {
        const r = tile.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        art.style.transform = `perspective(610px) rotateX(${(-py * 14).toFixed(1)}deg) rotateY(${(px * 14).toFixed(1)}deg) scale(1.04)`;
      }
      if (!s.drag) return;
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY;
      // while the finger holds the lens, move the lens, not the wall
      if (s.touch && s.held) return;
      s.ox += dx / s.sc; s.oy += dy / s.sc; s.moved += Math.abs(dx) + Math.abs(dy);
      s.vx = s.vx * 0.5 + dx * 0.5; s.vy = s.vy * 0.5 + dy * 0.5;
      if (s.moved > 6) document.documentElement.dataset.dragging = '1';
    };
    const focus = (e) => {
      const el = e.target.closest && e.target.closest('[data-tile]');
      if (!el || !st.contains(el)) return;
      const all = [...st.querySelectorAll('[data-tile]')], i = all.indexOf(el);
      const W = st.clientWidth, H = st.clientHeight, [TW, TH] = tileSize(W, H);
      const GW = COLS * TW, GH = Math.ceil(all.length / COLS) * TH;
      const c = i % COLS, r = Math.floor(i / COLS);
      const x = ((c * TW + s.ox) % GW + GW) % GW - (GW - W) / 2 - TW / 2;
      const y = ((r * TH + s.oy) % GH + GH) % GH - (GH - H) / 2 - TH / 2;
      s.gx = W / 2 - (x + TW / 2); s.gy = H / 2 - (y + TH / 2); s.vx = s.vy = 0; s.idle = 0;
      st.scrollLeft = 0; st.scrollTop = 0;
    };
    const leave = (e) => { if (!e.relatedTarget) { s.tx = s.ty = -999; } };
    const up = () => {
      s.drag = false; delete document.documentElement.dataset.dragging;
      if (s.touch) { s.tx = s.ty = -999; }
    };
    const click = (e) => {
      if ((s.moved > 6 || s.held) && st.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
      s.moved = 0; s.held = false;
    };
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
      // touch: press and hold (without dragging) to magnify; the lens follows the finger
      if (s.touch && s.drag && !s.held && s.moved <= 6 && performance.now() - s.t0 > 220) s.held = true;
      s.cx += (s.tx - s.cx) * (s.touch ? 0.5 : 0.25); s.cy += (s.ty - s.cy) * (s.touch ? 0.5 : 0.25);
      if (s.gx || s.gy) { const ax = s.gx * 0.18, ay = s.gy * 0.18; s.ox += ax; s.oy += ay; s.gx -= ax; s.gy -= ay; if (Math.abs(s.gx) + Math.abs(s.gy) < 0.5) { s.ox += s.gx; s.oy += s.gy; s.gx = s.gy = 0; } }
      if (!s.drag) { s.ox += s.vx; s.oy += s.vy; s.vx *= 0.93; s.vy *= 0.93; if (++s.idle > 180 && !off) { s.ox -= 0.25; s.oy -= 0.12; } }
      else { s.vx *= 0.85; s.vy *= 0.85; }
      s.sc += ((s.drag && s.moved > 6 ? 0.86 : 1) - s.sc) * 0.12;
      const k = off ? 0 : 0.18;
      s.ry += (cl(s.vx * k, 5) - s.ry) * 0.1; s.rx += (cl(-s.vy * k, 5) - s.rx) * 0.1;
      const skx = off ? 0 : cl(-s.vx * 0.05, 3), sky = off ? 0 : cl(-s.vy * 0.03, 2);
      st.style.transform = `perspective(1600px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) skew(${skx.toFixed(2)}deg,${sky.toFixed(2)}deg) scale(${s.sc.toFixed(4)})`;
      const bx = Math.min(21, Math.abs(s.vx) * 0.6), by = Math.min(21, Math.abs(s.vy) * 0.6);
      if (!full || (bx < 0.35 && by < 0.35)) { if (s.blur) { st.style.filter = 'none'; s.blur = false; } }
      else if (mb.current && ro.current) {
        mb.current.setAttribute('stdDeviation', bx.toFixed(1) + ' ' + by.toFixed(1));
        ro.current.setAttribute('dx', cl(s.vx * 0.3, 13).toFixed(1)); ro.current.setAttribute('dy', cl(s.vy * 0.3, 13).toFixed(1));
        if (!s.blur) { st.style.filter = 'url(#mblur)'; s.blur = true; }
      }
      const W = st.clientWidth, H = st.clientHeight, [TW, TH] = tileSize(W, H);
      const els = st.querySelectorAll('[data-tile]');
      const rows = Math.ceil(els.length / COLS), GW = COLS * TW, GH = rows * TH;
      const R = W * 1.2, phone = W < 600, LR = phone ? Math.round(W * 0.3) : Math.max(240, Math.min(W, H) * 0.34);
      const lensOn = s.tx > -900 && !off && (s.touch ? s.held : !(s.drag && s.moved > 6));
      s.lf += ((lensOn ? 1 : 0) - s.lf) * (s.touch ? 0.25 : 0.08);
      if (lens.current) { lens.current.style.transform = `translate(${s.cx.toFixed(1)}px,${s.cy.toFixed(1)}px) scale(${(0.6 + s.lf * 0.4).toFixed(3)})`; lens.current.style.opacity = s.lf.toFixed(3); lens.current.style.width = lens.current.style.height = LR * 2 + 'px'; lens.current.style.margin = -LR + 'px 0 0 ' + -LR + 'px'; }
      for (let i = 0; i < els.length; i++) {
        const c = i % COLS, r = Math.floor(i / COLS);
        const x = ((c * TW + s.ox) % GW + GW) % GW - (GW - W) / 2 - TW / 2;
        const y = ((r * TH + s.oy) % GH + GH) % GH - (GH - H) / 2 - TH / 2;
        const rel = x + TW / 2 - W / 2, th = off ? 0 : rel / R;
        let X = off ? x : W / 2 + R * Math.sin(th) - TW / 2, Y = y, Z = off ? 0 : R * (Math.cos(th) - 1);
        const dx = X + TW / 2 - s.cx, dy = Y + TH / 2 - s.cy, d = Math.hypot(dx, dy);
        let f = s.lf > 0.001 ? Math.max(0, 1 - d / (LR + TW * 0.35)) : 0; f = f * f * (3 - 2 * f) * s.lf;
        const zoom = phone ? 0.16 : 0.05, lift = phone ? 60 : 89;
        if (f > 0.001) { const push = (phone ? 20 : 34) * f / Math.max(d, 1); X += dx * push; Y += dy * push; Z += lift * f; }
        const v = off ? 0 : (Y + TH / 2 - H / 2) / (H / 2);
        const el = els[i]; el.style.width = TW + 'px'; el.style.height = TH + 'px';
        el.style.zIndex = f > 0.05 ? '2' : '';
        el.style.transform = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${(th * (1 - 0.55 * f)).toFixed(4)}rad) rotateX(${(-v * 4 * (1 - f)).toFixed(2)}deg) scale(${(1 + zoom * f).toFixed(4)})`;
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
      delete document.documentElement.dataset.dragging;
    };
  }, [view]);

  const tile = (x) => {
    const inner = (
      <div className="hin" style={{ animationDelay: ((x.i % COLS) + Math.floor(x.i / COLS)) * 55 + 'ms' }}>
        <div className="m htop"><span>{t(CAT[x.k])}</span>{x.done && <span className="lime">✓</span>}</div>
        <div className={'hart k' + x.k + (media(x) ? ' media' : '')}><Art x={x} /></div>
        <div className="hbot"><div className="httl">{x.t}</div><span className="m mute">{x.meta}</span></div>
      </div>
    );
    if (x.k === 'W') return <button key={app + x.i} data-tile className="htile tool" onClick={() => openTool(x.tool)} aria-label={t('tool') + ': ' + x.t}>{inner}</button>;
    return <a key={app + x.i} data-tile className="htile" href={x.href} target={x.ext ? '_blank' : undefined} rel={x.ext ? 'noopener noreferrer' : undefined} aria-label={t(CAT[x.k]) + ': ' + x.t}>{inner}</a>;
  };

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
          <div className="stage" ref={stage}>{tiles.map(tile)}</div>
          <div className="hedge l" aria-hidden="true" /><div className="hedge r" aria-hidden="true" />
          <svg className="hgrain" aria-hidden="true"><filter id="hgrainf"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter><rect width="100%" height="100%" filter="url(#hgrainf)" /></svg>
          <div className="lens" ref={lens} aria-hidden="true"><i /></div>
          <div className="hfade-b" aria-hidden="true" />
        </>
      ) : (
        <HomeList tiles={tiles} openTool={openTool} />
      )}
      {wins.map((w) => (
        <ToolWindow key={w.id} w={w} onClose={() => close(w.id)}
          onFocus={() => setWins((ws) => { const top = ws.reduce((m, x) => Math.max(m, x.z), 0); return w.z === top ? ws : ws.map((x) => (x.id === w.id ? { ...x, z: top + 1 } : x)); })}
          onMove={(x, y) => setWins((ws) => ws.map((o) => (o.id === w.id ? { ...o, x, y } : o)))} />
      ))}
      <div className="seg vtoggle" role="group" aria-label={t('grid') + ' / ' + t('list')}>
        <span className="ind" style={{ left: view === 'grid' ? 3 : 50, width: 44 }} />
        <button aria-pressed={view === 'grid'} aria-label={t('grid')} onClick={() => setView('grid')} style={{ width: 44, padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><rect x="14" y="14" width="6" height="6" /></svg>
        </button>
        <button aria-pressed={view === 'list'} aria-label={t('list')} onClick={() => setView('list')} style={{ width: 44, padding: 0 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
      </div>
    </div>
  );
}

function HomeList({ tiles, openTool }) {
  const [f, setF] = useState('all');
  const F = ['all', 'W', 'L', 'K', 'T', 'C', 'Y', 'F'].filter((id) => id === 'all' || tiles.some((x) => x.k === id));
  const shown = tiles.filter((x) => f === 'all' || x.k === f);
  return (
    <div className="page">
      <div className="chips">{F.map((id) => <button key={id} className="chip" aria-pressed={f === id} onClick={() => setF(id)}>{id === 'all' ? t('all') : t(CAT[id])}</button>)}</div>
      <div style={{ borderTop: '1px solid var(--line)' }}>
        {shown.map((x) => {
          const body = (<>
            <span className="m mute hl-k">{t(CAT[x.k])}</span>
            <span className="grow slide" style={{ fontWeight: 500, minWidth: 0 }}>{x.t}</span>
            <span className={'m ' + (x.done ? 'lime' : 'mute') + ' hl-m'}>{x.done ? '✓' : x.meta}</span>
          </>);
          return x.k === 'W'
            ? <button key={x.i} className="row hover-row hl-row" onClick={() => openTool(x.tool)}>{body}</button>
            : <a key={x.i} className="row hover-row hl-row" href={x.href} target={x.ext ? '_blank' : undefined} rel={x.ext ? 'noopener noreferrer' : undefined}>{body}</a>;
        })}
      </div>
    </div>
  );
}

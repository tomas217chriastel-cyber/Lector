import { useEffect, useMemo, useRef, useState } from 'react';
import { useFiles, addFile, updateFile, bpmLabel, fmtSize } from '../lib/files.js';
import { usePlayer } from '../lib/player.jsx';
import PortfolioEditor from '../components/PortfolioEditor.jsx';
import { t } from '../lib/i18n.jsx';
import { Waveform } from '../components/fx.jsx';
import { ProgramArt } from '../components/Art.jsx';
import Icon from '../components/Icon.jsx';

// Portfolio: your own images, videos and audio on a curved wall you drag around.
const MEDIA = ['image', 'video', 'audio'];
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const tileSize = (W) => {
  const TW = W < 600 ? Math.round(W * 0.46) : Math.round(Math.min(320, Math.max(220, W / 5.2)));
  return [TW, Math.round(TW * 1.236)];
};

// Cells nearest the centre first, so pinned pieces sit in the middle when the wall opens.
function layout(items, W, H) {
  const n = items.length;
  if (!n) return { cells: [], cols: 1, rows: 1, wrap: false };
  const [TW, TH] = tileSize(W);
  let cols = Math.max(1, Math.min(n, Math.round(Math.sqrt(n * 1.6))));
  if (n > 24) cols = Math.max(cols, 7);
  const rows = Math.ceil(n / cols);
  const wrap = cols * TW > W * 1.15 && rows * TH > H * 1.15;
  const cc = (cols - 1) / 2, rc = (rows - 1) / 2;
  const order = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) order.push([c, r, Math.hypot((c - cc) * TW, (r - rc) * TH)]);
  order.sort((a, b) => a[2] - b[2]);
  return { cells: items.map((rec, i) => ({ rec, c: order[i][0], r: order[i][1] })), cols, rows, wrap };
}

function matches(f, q) {
  if (!q) return true;
  const hay = [f.name, f.kind, ...(f.tags || []).map((x) => '#' + x), f.bpm ? Math.round(f.bpm) + ' bpm' : '', f.key ? f.key.name + ' ' + f.key.camelot : ''].join(' ').toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
}

const edge = (v, max) => (max <= 0 || Math.abs(v) > max ? 0.35 : 1);

export default function Home() {
  const files = useFiles();
  const pl = usePlayer();
  const [q, setQ] = useState('');
  const [view, setView] = useState(null);
  const [busy, setBusy] = useState(0);
  const [drop, setDrop] = useState(false);
  const [editing, setEditing] = useState(false);
  const [size, setSize] = useState(() => [window.innerWidth, window.innerHeight]);
  const stage = useRef(null);
  const nav = useRef({});

  const items = useMemo(() => (files || []).filter((f) => MEDIA.includes(f.kind) && (f.blob || f.thumbUrl))
    .sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.created - a.created), [files]);
  const lay = useMemo(() => layout(items, size[0], size[1]), [items, size]);
  const hits = items.filter((f) => matches(f, q));

  useEffect(() => {
    const r = () => setSize([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', r); return () => window.removeEventListener('resize', r);
  }, []);

  const upload = async (list) => {
    const fs = [...list].filter((f) => /^(image|video|audio)\//.test(f.type) || /\.(wav|mp3|flac|ogg|m4a|aiff?|mp4|mov|webm|png|jpe?g|gif|webp)$/i.test(f.name));
    if (!fs.length) return;
    setBusy((n) => n + fs.length);
    for (const f of fs) { try { await addFile(f, { source: 'portfolio' }); } catch { /* skip */ } setBusy((n) => n - 1); }
  };
  const uploadRef = useRef(upload); uploadRef.current = upload;

  // Drop files anywhere on the portfolio.
  useEffect(() => {
    let depth = 0;
    const isFiles = (e) => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
    const over = (e) => { if (isFiles(e)) e.preventDefault(); };
    const enter = (e) => { if (isFiles(e)) { depth++; setDrop(true); } };
    const leave = () => { depth = Math.max(0, depth - 1); if (!depth) setDrop(false); };
    const dropped = (e) => { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); depth = 0; setDrop(false); uploadRef.current(e.dataTransfer.files); };
    window.addEventListener('dragover', over); window.addEventListener('dragenter', enter); window.addEventListener('dragleave', leave); window.addEventListener('drop', dropped);
    return () => { window.removeEventListener('dragover', over); window.removeEventListener('dragenter', enter); window.removeEventListener('dragleave', leave); window.removeEventListener('drop', dropped); };
  }, []);

  // The wall: drag or middle-mouse pan with inertia (L2), cylinder curvature, velocity tilt, scale while dragging.
  const layRef = useRef(lay); layRef.current = lay;
  const hasItems = items.length > 0;
  useEffect(() => {
    const st = stage.current; if (!st) return undefined;
    const still = reduced();
    const s = { ox: 0, oy: 0, vx: 0, vy: 0, sc: 1, rx: 0, ry: 0, drag: false, moved: 0, idle: 0, gx: 0, gy: 0, lx: 0, ly: 0 };
    const pos = (cell, W, H, TW, TH, L) => {
      const GW = L.cols * TW, GH = L.rows * TH;
      if (L.wrap) return [((cell.c * TW + s.ox) % GW + GW) % GW - (GW - W) / 2 - TW / 2, ((cell.r * TH + s.oy) % GH + GH) % GH - (GH - H) / 2 - TH / 2];
      return [cell.c * TW - GW / 2 + W / 2 + s.ox, cell.r * TH - GH / 2 + H / 2 + s.oy];
    };
    const down = (e) => {
      if (e.button !== 0 && e.button !== 1) return;
      if (e.button === 1) e.preventDefault();
      if (e.target.closest('.pin')) return;
      s.drag = true; s.moved = 0; s.lx = e.clientX; s.ly = e.clientY; s.vx = s.vy = 0; s.gx = s.gy = 0;
    };
    const move = (e) => {
      if (!s.drag) return;
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY;
      const L = layRef.current, [TW, TH] = tileSize(st.clientWidth);
      // past the edge of a small wall, it resists (rubber band)
      const kx = L.wrap ? 1 : edge(s.ox, (L.cols * TW - st.clientWidth) / 2 + TW * 0.4);
      const ky = L.wrap ? 1 : edge(s.oy, (L.rows * TH - st.clientHeight) / 2 + TH * 0.4);
      s.ox += (dx / s.sc) * kx; s.oy += (dy / s.sc) * ky; s.moved += Math.abs(dx) + Math.abs(dy);
      s.vx = s.vx * 0.5 + dx * kx * 0.5; s.vy = s.vy * 0.5 + dy * ky * 0.5; s.idle = 0;
      if (s.moved > 6) st.classList.add('dragging');
    };
    const up = () => { s.drag = false; st.classList.remove('dragging'); };
    const click = (e) => { if (s.moved > 6) { e.preventDefault(); e.stopPropagation(); } s.moved = 0; };
    const aux = (e) => { if (e.button === 1) e.preventDefault(); };
    const wheel = (e) => { e.preventDefault(); s.vx -= e.deltaX * 0.08; s.vy -= e.deltaY * 0.08; s.idle = 0; };
    st.addEventListener('pointerdown', down); window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
    st.addEventListener('click', click, true); st.addEventListener('auxclick', aux); st.addEventListener('wheel', wheel, { passive: false });
    const cl = (v, m) => Math.max(-m, Math.min(m, v));
    let raf;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const L = layRef.current, W = st.clientWidth, H = st.clientHeight, [TW, TH] = tileSize(W);
      const GW = L.cols * TW, GH = L.rows * TH;
      if (s.gx || s.gy) { const ax = s.gx * 0.14, ay = s.gy * 0.14; s.ox += ax; s.oy += ay; s.gx -= ax; s.gy -= ay; if (Math.abs(s.gx) + Math.abs(s.gy) < 0.5) s.gx = s.gy = 0; }
      if (!s.drag) {
        s.ox += s.vx; s.oy += s.vy; s.vx *= 0.92; s.vy *= 0.92;
        if (L.wrap) { if (++s.idle > 240 && !still) { s.ox -= 0.2; s.oy -= 0.08; } }
        else {
          // small wall: spring back inside its bounds
          const mx = Math.max(0, (GW - W) / 2 + TW * 0.15), my = Math.max(0, (GH - H) / 2 + TH * 0.15);
          if (s.ox > mx) { s.ox += (mx - s.ox) * 0.14; s.vx *= 0.6; } else if (s.ox < -mx) { s.ox += (-mx - s.ox) * 0.14; s.vx *= 0.6; }
          if (s.oy > my) { s.oy += (my - s.oy) * 0.14; s.vy *= 0.6; } else if (s.oy < -my) { s.oy += (-my - s.oy) * 0.14; s.vy *= 0.6; }
        }
      } else { s.vx *= 0.85; s.vy *= 0.85; }
      s.sc += ((s.drag && s.moved > 6 ? 0.88 : 1) - s.sc) * 0.12;
      const k = still ? 0 : 0.18;
      s.ry += (cl(s.vx * k, 5) - s.ry) * 0.1; s.rx += (cl(-s.vy * k, 5) - s.rx) * 0.1;
      st.style.transform = `perspective(1600px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg) scale(${s.sc.toFixed(4)})`;
      const els = st.children, R = W * 1.2;
      for (let i = 0; i < els.length; i++) {
        const el = els[i], cell = L.cells[i]; if (!cell) continue;
        const [x, y] = pos(cell, W, H, TW, TH, L);
        const rel = x + TW / 2 - W / 2, th = still ? 0 : rel / R;
        const X = still ? x : W / 2 + R * Math.sin(th) - TW / 2, Z = still ? 0 : R * (Math.cos(th) - 1);
        const v = still ? 0 : (y + TH / 2 - H / 2) / (H / 2);
        el.style.width = TW + 'px'; el.style.height = TH + 'px';
        el.style.transform = `translate3d(${X.toFixed(1)}px,${y.toFixed(1)}px,${Z.toFixed(1)}px) rotateY(${th.toFixed(4)}rad) rotateX(${(-v * 4).toFixed(2)}deg)`;
      }
    };
    loop();
    // glide so a given piece sits in the centre
    nav.current.focus = (id) => {
      const L = layRef.current, cell = L.cells.find((x) => x.rec.id === id); if (!cell) return;
      const W = st.clientWidth, H = st.clientHeight, [TW, TH] = tileSize(W);
      const [x, y] = pos(cell, W, H, TW, TH, L);
      s.gx = W / 2 - (x + TW / 2); s.gy = H / 2 - (y + TH / 2); s.vx = s.vy = 0;
    };
    return () => {
      cancelAnimationFrame(raf);
      st.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up);
      st.removeEventListener('click', click, true); st.removeEventListener('auxclick', aux); st.removeEventListener('wheel', wheel);
    };
  }, [hasItems]);

  const hitIds = new Set(hits.map((f) => f.id));
  const open = (f) => { if (f.kind === 'audio') pl.play(f, items); else setView(f.id); };
  const viewing = view && items.find((f) => f.id === view);
  const visual = items.filter((f) => f.kind !== 'audio');
  const picker = (
    <input type="file" multiple accept="image/*,video/*,audio/*" className="sr" onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
  );

  return (
    <div className={'pf' + (drop ? ' dropping' : '')}>
      <div className="pf-top">
        <div className="g9" aria-hidden="true"><i /><i /></div>
        <form className="search" role="search" onSubmit={(e) => { e.preventDefault(); if (hits[0] && nav.current.focus) nav.current.focus(hits[0].id); }}>
          <Icon name="search" size={18} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('pfSearch')} aria-label={t('pfSearch')} title={t('pfHint')} />
          {q && <span className="m mute s-count">{hits.length ? hits.length + ' ' + t('pfMatch') : t('pfNone')}</span>}
          {q && <button type="button" className="btn icon sm" onClick={() => setQ('')} aria-label={t('close')}><Icon name="close" size={14} /></button>}
        </form>
        <div className="pf-acts">
          <label className="btn icon" title={t('pfAdd')} aria-label={t('pfAdd')}>
            {busy ? <span className="loader" /> : <Icon name="plus" size={19} />}{picker}
          </label>
          {hasItems && <button className="btn icon" title={t('pfExport')} aria-label={t('pfExport')} onClick={() => setEditing(true)}><Icon name="edit" size={18} /></button>}
        </div>
      </div>

      {files === null && <div className="pf-load" aria-label={t('loading')}>{Array.from({ length: 8 }, (_, i) => <i key={i} className="shimmer" />)}</div>}

      {files !== null && !hasItems && (
        <div className="pf-empty">
          <ProgramArt app="all" seed={11} className="empty-art" />
          <h1 className="h-l"><span className="mk"><span>{t('pfEmptyT')}</span></span></h1>
          <p className="sub bi" style={{ animationDelay: '200ms' }}>{t('pfEmptyD')}</p>
          <label className="btn vi bi" style={{ animationDelay: '320ms' }}><Icon name="upload" size={18} /> {t('pfAdd')}{picker}</label>
        </div>
      )}

      {hasItems && (
        <div className="wall" ref={stage} aria-label={t('pfDrag')}>
          {lay.cells.map(({ rec }, i) => (
            <Piece key={rec.id} f={rec} i={i} dim={!!q && !hitIds.has(rec.id)} playing={!!(pl.cur && pl.cur.id === rec.id && pl.playing)} an={pl.an} onOpen={() => open(rec)} />
          ))}
        </div>
      )}
      {hasItems && <div className="pf-fade" aria-hidden="true" />}
      {drop && <div className="pf-drop" aria-hidden="true"><Icon name="upload" size={34} /><b>{t('pfAdd')}</b></div>}
      {viewing && <Viewer f={viewing} list={visual} onClose={() => setView(null)} onGo={setView} />}
      {editing && <PortfolioEditor files={items} onClose={() => setEditing(false)} />}
    </div>
  );
}

// One piece on the wall. Videos play muted while hovered (L13); audio shows a live waveform while it plays (L12).
function Piece({ f, i, dim, playing, an, onOpen }) {
  const [hover, setHover] = useState(false);
  const [src, setSrc] = useState(null);
  useEffect(() => {
    if (!hover || f.kind !== 'video' || !f.blob) return undefined;
    const u = URL.createObjectURL(f.blob); setSrc(u);
    return () => { URL.revokeObjectURL(u); setSrc(null); };
  }, [hover, f]);
  const meta = f.kind === 'audio' ? (bpmLabel(f) || t('audioW')) : f.kind === 'video' ? t('video') : fmtSize(f.size);
  return (
    <div className={'piece k-' + f.kind + (dim ? ' dim' : '') + (playing ? ' playing' : '') + (f.pin ? ' pinned' : '')} style={{ '--d': (i % 9) * 55 + 'ms' }}>
      <button className="piece-in" onClick={onOpen} aria-label={f.name}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }} onPointerLeave={() => setHover(false)}>
        {f.thumbUrl ? <img src={f.thumbUrl} alt="" draggable="false" /> : <span className="piece-ph"><Icon name={f.kind === 'audio' ? 'play' : 'portfolio'} size={28} /></span>}
        {src && <video src={src} muted loop playsInline autoPlay aria-hidden="true" />}
        {f.kind === 'audio' && <span className="piece-play"><Icon name={playing ? 'pause' : 'play'} size={18} /></span>}
        {playing && <Waveform analyser={an} bars className="piece-wave" />}
        {f.kind === 'video' && !src && <span className="piece-kind"><Icon name="play" size={12} /></span>}
        <span className="piece-cap"><b>{f.name}</b><span className="m">{meta}</span></span>
      </button>
      <button className={'pin' + (f.pin ? ' on' : '')} aria-pressed={!!f.pin} aria-label={f.pin ? t('pfUnpin') : t('pfPin')} title={f.pin ? t('pfUnpin') : t('pfPin')}
        onClick={() => updateFile(f.id, { pin: !f.pin })}><Icon name="spark" size={14} /></button>
    </div>
  );
}

// Full view for images and videos, with arrows between them.
function Viewer({ f, list, onClose, onGo }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!f.blob) { setUrl(f.thumbUrl); return undefined; }
    const u = URL.createObjectURL(f.blob); setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [f]);
  const i = list.findIndex((x) => x.id === f.id);
  const go = (d) => { if (list.length > 1) onGo(list[(i + d + list.length) % list.length].id); };
  const goRef = useRef(go); goRef.current = go;
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); if (e.key === 'ArrowRight') goRef.current(1); if (e.key === 'ArrowLeft') goRef.current(-1); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="viewer" role="dialog" aria-modal="true" aria-label={f.name} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <figure className="viewer-in">
        {url && (f.kind === 'video' ? <video key={url} src={url} controls autoPlay playsInline /> : <img src={url} alt={f.name} />)}
        <figcaption>
          <div className="viewer-t"><b>{f.name}</b><span className="m mute">{[fmtSize(f.size), ...(f.tags || []).map((x) => '#' + x)].filter(Boolean).join(' · ')}</span></div>
          <div className="viewer-acts">
            <button className={'btn sm' + (f.pin ? ' vi' : '')} aria-pressed={!!f.pin} onClick={() => updateFile(f.id, { pin: !f.pin })}><Icon name="spark" size={14} /> {f.pin ? t('pfUnpin') : t('pfPin')}</button>
            <a className="btn sm" href={'#library-' + f.id}>{t('pfOpen')}</a>
            {list.length > 1 && <button className="btn icon sm" onClick={() => go(-1)} aria-label={t('prev')}><Icon name="prev" size={14} /></button>}
            {list.length > 1 && <button className="btn icon sm" onClick={() => go(1)} aria-label={t('next')}><Icon name="next" size={14} /></button>}
            <button className="btn icon sm" onClick={onClose} aria-label={t('close')} autoFocus><Icon name="close" size={15} /></button>
          </div>
        </figcaption>
      </figure>
    </div>
  );
}

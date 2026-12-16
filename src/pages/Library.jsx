import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../lib/i18n.jsx';
import { useFiles, addFile, addPiece, updateFile, deleteFile, fmtSize, kindOf, analyseMissing, bpmLabel, allTags } from '../lib/files.js';
import { PageHead, Upload, Roll } from '../components/ui.jsx';

const KINDS = ['all', 'audio', 'video', 'image', 'project', 'note'];
const ICON = { audio: '♪', video: '▶', image: '▣', project: '◆', other: '•', note: '✎', color: '●' };
const cleanTag = (s) => s.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-').slice(0, 32);
const piece = (f) => f.kind === 'note' || f.kind === 'color';

// Your own things: uploads, renders, samples, project files, notes and colours.
// Shown as a grid or arranged freely on a moodboard; tags group them into collections.
export default function Library({ id }) {
  const files = useFiles();
  const [kind, setKind] = useState('all');
  const [tag, setTag] = useState(null);
  const [q, setQ] = useState('');
  const [view, setView] = useState(() => localStorage.getItem('lector-libview') || 'grid');
  const [busy, setBusy] = useState(0);
  const [open, setOpen] = useState(id || null);
  const [drop, setDrop] = useState(false);
  const [found, setFound] = useState([]);
  useEffect(() => { setOpen(id || null); }, [id]);
  useEffect(() => { analyseMissing().catch(() => {}); }, []);
  useEffect(() => { localStorage.setItem('lector-libview', view); }, [view]);
  const tags = useMemo(() => allTags(files), [files]);
  const add = async (list) => {
    const arr = [...list]; setBusy(arr.length); setFound([]);
    for (const f of arr) {
      try { const r = await addFile(f, { source: 'library', tags: tag ? [tag] : [] }); if (r.kind === 'audio') setFound((x) => [...x, r]); } catch { /* skip unreadable */ }
      setBusy((n) => n - 1);
    }
  };
  const ql = q.trim().toLowerCase();
  const shown = useMemo(() => (files || []).filter((f) =>
    (kind === 'all' || f.kind === kind || (kind === 'project' && f.kind === 'other') || (kind === 'note' && f.kind === 'color')) &&
    (!tag || (f.tags || []).includes(tag)) &&
    (!ql || f.name.toLowerCase().includes(ql) || (f.text || '').toLowerCase().includes(ql) || (f.tags || []).some((x) => x.includes(ql)))
  ), [files, kind, tag, ql]);
  const cur = open && files ? files.find((f) => f.id === open) : null;
  const has = files && files.length > 0;
  const total = fmtSize(shown.reduce((a, f) => a + (f.size || 0), 0));
  return (
    <div className="page" onDragOver={(e) => { e.preventDefault(); setDrop(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDrop(false); }}
      onDrop={(e) => { e.preventDefault(); setDrop(false); if (e.dataTransfer.files.length) add(e.dataTransfer.files); }}>
      <PageHead title={t('library')} sub={t('libSub')} />
      <section className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 21, animationDelay: '300ms' }}>
        <label className={'upl libdrop' + (drop ? ' on' : '')}>
          <input type="file" multiple className="sr" onChange={(e) => { const l = e.target.files; if (l && l.length) add(l); e.target.value = ''; }} />
          <Upload /> <span>{busy > 0 ? t('saving') + ' ' + busy + '…' : t('libAdd')}</span>
          <small className="m mute">{busy > 0 ? t('libListening') : tag ? t('libIntoTag') + ' #' + tag : t('libTypes')}</small>
        </label>
        {found.length > 0 && (
          <div className="libfound" role="status">
            {found.map((r) => (
              <div key={r.id} className="libfound-row">
                <span className="libname">{r.name}</span>
                {r.bpm ? <b className="libbpm">{Math.round(r.bpm * 10) / 10}<small> BPM</small></b> : <span className="m mute">{t('noTempo')}</span>}
                {r.key && <b className="libkey">{r.key.name}<small> · {r.key.camelot}</small></b>}
              </div>
            ))}
          </div>
        )}
        {has && (
          <div className="libbar">
            <div className="chips">{KINDS.map((k) => <button key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{t(k === 'all' ? 'all' : 'k_' + k)}</button>)}</div>
            <div className="libbar-r">
              <input className="input libq" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
              <div className="seg" role="group" aria-label={t('libView')}>
                <button aria-pressed={view === 'grid'} onClick={() => setView('grid')}>{t('libGrid')}</button>
                <button aria-pressed={view === 'board'} onClick={() => setView('board')}>{t('libBoard')}</button>
              </div>
            </div>
          </div>
        )}
        {tags.length > 0 && (
          <div className="chips libtags" aria-label={t('tags')}>
            <button className="chip" aria-pressed={!tag} onClick={() => setTag(null)}>{t('allTags')}</button>
            {tags.map((x) => <button key={x} className="chip" aria-pressed={tag === x} onClick={() => setTag(tag === x ? null : x)}>#{x}</button>)}
          </div>
        )}
        {files && files.length === 0 && <p className="sub" style={{ color: 'var(--mute)' }}>{t('libEmpty')}</p>}
        {has && <span className="m mute"><Roll value={shown.length} /> {t('filesW')}{total && ' · ' + total}{tag && ' · #' + tag}</span>}
        {view === 'grid' && (
          <div className="libgrid">
            {shown.map((f) => (
              <button key={f.id} className={'libcard card' + (open === f.id ? ' on' : '')} onClick={() => setOpen(open === f.id ? null : f.id)} aria-expanded={open === f.id}>
                <Thumb f={f} />
                <span className="libname">{f.kind === 'note' ? (f.text || '…').split('\n')[0] : f.name}</span>
                <span className="m mute">{t('k_' + f.kind)}{f.size ? ' · ' + fmtSize(f.size) : ''}{f.duration ? ' · ' + Math.round(f.duration) + ' s' : ''}</span>
                {bpmLabel(f) && <span className="m libtag">{bpmLabel(f)}</span>}
                {(f.tags || []).length > 0 && <span className="m libtagline">{f.tags.map((x) => '#' + x).join(' ')}</span>}
              </button>
            ))}
          </div>
        )}
        {view === 'board' && has && <Board items={shown} boardKey={tag || 'all'} tag={tag} onOpen={setOpen} />}
      </section>
      {cur && <Viewer f={cur} tags={tags} onClose={() => { setOpen(null); if (location.hash !== '#library') history.replaceState(null, '', '#library'); }} />}
    </div>
  );
}

function Thumb({ f }) {
  if (f.kind === 'color') return <span className="libthumb" style={{ background: f.color }}><i className="m">{f.color}</i></span>;
  if (f.kind === 'note') return <span className="libthumb libnote"><span>{f.text || '…'}</span></span>;
  return <span className="libthumb">{f.thumbUrl ? <img src={f.thumbUrl} alt="" /> : <b>.{(f.name.split('.').pop() || '').toLowerCase()}</b>}<i className="m">{ICON[f.kind]}</i></span>;
}

// ---------- moodboard ----------
// Positions are kept per board (a tag, or "all") as fractions of the board width,
// so the same arrangement fits a phone and a monitor.
function Board({ items, boardKey, tag, onOpen }) {
  const ref = useRef(null);
  const colorTimer = useRef(null);
  const drag = useRef(null);
  const [bw, setBw] = useState(800);
  const [live, setLive] = useState({}); // id -> {x,y,w} while dragging
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setBw(el.clientWidth)); ro.observe(el); setBw(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const cols = bw < 600 ? 2 : 4;
  const pos = (f, i) => live[f.id] || (f.pos && f.pos[boardKey]) || {
    x: 0.02 + (i % cols) * (0.96 / cols), y: 0.02 + Math.floor(i / cols) * (0.96 / cols) * 0.85, w: 0.96 / cols - 0.02
  };
  const all = items.map((f, i) => ({ f, p: pos(f, i) }));
  const height = Math.max(bw * 0.6, ...all.map(({ p }) => (p.y + p.w * 0.9) * bw + 60));
  const down = (e, f, p, mode) => {
    e.stopPropagation();
    if (mode === 'move' && e.target.closest('textarea')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: f.id, mode, sx: e.clientX, sy: e.clientY, p, moved: false, last: null };
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const dx = (e.clientX - d.sx) / bw, dy = (e.clientY - d.sy) / bw;
    if (Math.abs(dx) + Math.abs(dy) > 0.004) d.moved = true;
    const n = d.mode === 'move'
      ? { ...d.p, x: Math.max(0, Math.min(1 - d.p.w, d.p.x + dx)), y: Math.max(0, d.p.y + dy) }
      : { ...d.p, w: Math.max(0.1, Math.min(1 - d.p.x, d.p.w + dx)) };
    d.last = n;
    setLive((l) => ({ ...l, [d.id]: n }));
  };
  const up = (f) => {
    const d = drag.current; drag.current = null; if (!d) return;
    if (!d.moved) { if (d.mode === 'move' && !piece(f)) onOpen(f.id); return; }
    const n = d.last;
    if (n) updateFile(d.id, (r) => ({ pos: { ...(r.pos || {}), [boardKey]: n } })).then(() => setLive((l) => { const c = { ...l }; delete c[d.id]; return c; }));
  };
  const tags = tag ? [tag] : [];
  return (
    <div className="board-wrap">
      <div className="board-tools">
        <button className="btn sm ghost" onClick={() => addPiece('note', { text: '', tags })}>+ {t('libNote')}</button>
        <label className="btn sm ghost board-color">+ {t('libColor')}
          <input type="color" defaultValue="#8b5cf6" aria-label={t('libColor')}
            onChange={(e) => { const v = e.target.value; clearTimeout(colorTimer.current); colorTimer.current = setTimeout(() => addPiece('color', { color: v, tags }), 500); }} />
        </label>
        <span className="m mute">{t('libBoardHint')}{tag ? ' · #' + tag : ''}</span>
      </div>
      <div className="board" ref={ref} style={{ height }}>
        {all.map(({ f, p }) => (
          <div key={f.id} className={'bitem k-' + f.kind + (live[f.id] ? ' drag' : '')} style={{ left: p.x * bw, top: p.y * bw, width: p.w * bw }}
            onPointerDown={(e) => down(e, f, p, 'move')} onPointerMove={move} onPointerUp={() => up(f)} onPointerCancel={() => { drag.current = null; }}>
            {f.kind === 'note' ? <NoteEdit f={f} />
              : f.kind === 'color' ? <div className="bcolor" style={{ background: f.color }}><span className="m">{f.color}</span></div>
              : f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} draggable="false" />
              : <div className="bfile"><b>.{(f.name.split('.').pop() || '').toLowerCase()}</b><span>{f.name}</span></div>}
            {f.kind === 'audio' && bpmLabel(f) && <span className="bcap m">{bpmLabel(f)}</span>}
            {f.kind === 'video' && <span className="bcap m">▶ {f.name}</span>}
            {piece(f) && <button className="bx" aria-label={t('delete')} onPointerDown={(e) => e.stopPropagation()} onClick={() => deleteFile(f.id)}>×</button>}
            <span className="bres" aria-hidden="true" onPointerDown={(e) => down(e, f, p, 'size')} onPointerMove={move} onPointerUp={() => up(f)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function NoteEdit({ f }) {
  const [v, setV] = useState(f.text || '');
  return <textarea className="bnote" value={v} placeholder={t('libNoteHint')} aria-label={t('libNote')} onChange={(e) => setV(e.target.value)}
    onBlur={() => { if (v !== (f.text || '')) updateFile(f.id, { text: v, name: (v || 'Note').slice(0, 40) }); }} />;
}

// ---------- viewer ----------
function TagEdit({ f, tags }) {
  const [v, setV] = useState('');
  const mine = f.tags || [];
  const add = (x) => { const c = cleanTag(x); if (c && !mine.includes(c)) updateFile(f.id, { tags: [...mine, c] }); setV(''); };
  const sugg = tags.filter((x) => !mine.includes(x) && (!v || x.includes(cleanTag(v)))).slice(0, 6);
  return (
    <div className="tagedit">
      <div className="chips">
        {mine.map((x) => <button key={x} className="chip" aria-pressed="true" onClick={() => updateFile(f.id, { tags: mine.filter((y) => y !== x) })} aria-label={t('removeTag') + ' ' + x}>#{x} ×</button>)}
        <form onSubmit={(e) => { e.preventDefault(); add(v); }}>
          <input className="input tagin" value={v} onChange={(e) => setV(e.target.value)} placeholder={t('addTag')} aria-label={t('addTag')} autoCapitalize="off" enterKeyHint="done" />
        </form>
      </div>
      {sugg.length > 0 && <div className="chips">{sugg.map((x) => <button key={x} className="chip" onClick={() => add(x)}>+ #{x}</button>)}</div>}
    </div>
  );
}

function Viewer({ f, tags, onClose }) {
  const url = useMemo(() => (f.blob ? URL.createObjectURL(f.blob) : null), [f.blob]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !e.target.closest('input,textarea')) onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const kind = f.kind || kindOf(f.name, f.mime);
  return (
    <div className="libview" role="dialog" aria-label={f.name} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="libview-in glass">
        <header><b>{f.name}</b><button className="icon-btn sm" onClick={onClose} aria-label={t('close')}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></header>
        <div className="libmedia">
          {kind === 'image' && <img src={url} alt={f.name} />}
          {kind === 'video' && <video src={url} controls playsInline />}
          {kind === 'audio' && <>{f.thumbUrl && <img src={f.thumbUrl} alt="" />}<audio src={url} controls autoPlay /></>}
          {kind === 'audio' && (f.bpm || f.key) && <div className="libfound-row big">{f.bpm && <b className="libbpm">{Math.round(f.bpm * 10) / 10}<small> BPM</small></b>}{f.key && <b className="libkey">{f.key.name}<small> · {f.key.camelot}</small></b>}</div>}
          {kind === 'note' && <NoteEdit f={f} />}
          {kind === 'color' && <div className="bcolor big" style={{ background: f.color }}><span className="m">{f.color}</span></div>}
          {(kind === 'project' || kind === 'other') && <div className="hfile big"><b>.{(f.name.split('.').pop() || '').toLowerCase()}</b><span className="m">{t('projectHint')}</span></div>}
        </div>
        <TagEdit f={f} tags={tags} />
        <div className="m mute">{t('k_' + kind)}{f.size ? ' · ' + fmtSize(f.size) : ''} · {new Date(f.created).toLocaleString()} · {t('src_' + (f.source || 'library'))}</div>
        <div className="trow">
          {url && <a className="btn sm vi" href={url} download={f.name}>{t('download')}</a>}
          <button className="btn sm ghost" onClick={async () => { if (confirm(t('deleteQ') + ' ' + f.name + '?')) { await deleteFile(f.id); onClose(); } }}>{t('delete')}</button>
        </div>
      </div>
    </div>
  );
}

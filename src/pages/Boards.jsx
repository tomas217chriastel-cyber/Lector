import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../lib/i18n.jsx';
import { useProgress } from '../lib/store.jsx';
import { useFiles, addFile, addPiece, updateFile, deleteFile, bpmLabel } from '../lib/files.js';
import { libraryTabs } from '../lib/sections.js';
import { PageHead, Check, Arrow, Portal } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const VISUAL = ['image', 'video', 'audio', 'note', 'color'];

// Moodboards: several boards, each showing only what you put on it.
// Items are library files (ref), or things saved only to the board: pasted or
// dropped web images (a board-only file, or a remote url if it cannot be fetched),
// notes and colours. Positions are fractions of the board width.
export default function Boards({ id }) {
  const { p, change } = useProgress();
  const boards = p.boards || [];
  const files = useFiles({ withBoard: true });
  const board = id ? boards.find((b) => b.id === id) : null;
  const create = () => {
    const b = { id: uid(), name: t('boardNew') + ' ' + (boards.length + 1), created: Date.now(), items: [] };
    change((d) => { d.boards = [...(d.boards || []), b]; });
    location.hash = 'board-' + b.id;
  };
  if (id && board) return <BoardView board={board} files={files} />;
  return (
    <div className="page">
      <PageHead title={t('library')} sub={t('boardsSub')} tabs={libraryTabs('boards')} />
      <div className="cards boards stag">
        <button className="card board-card board-new" onClick={create} style={{ '--i': 0 }}>
          <span className="board-plus"><Icon name="plus" size={26} /></span>
          <b>{t('boardCreate')}</b><span className="m mute">{t('boardCreateD')}</span>
        </button>
        {boards.map((b, i) => <BoardCard key={b.id} b={b} files={files} i={i + 1} />)}
      </div>
    </div>
  );
}

function BoardCard({ b, files, i }) {
  const byId = useMemo(() => new Map((files || []).map((f) => [f.id, f])), [files]);
  const covers = b.items.map((it) => (it.url ? it.url : byId.get(it.ref) && byId.get(it.ref).thumbUrl)).filter(Boolean).slice(0, 4);
  return (
    <a className="card board-card" href={'#board-' + b.id} style={{ '--i': i }}>
      <span className={'board-cover n' + covers.length}>{covers.map((u, k) => <img key={k} src={u} alt="" />)}{!covers.length && <Icon name="board" size={28} />}</span>
      <b>{b.name}</b><span className="m mute">{b.items.length} {t('items')}</span>
    </a>
  );
}

function BoardView({ board, files }) {
  const { change } = useProgress();
  const ref = useRef(null);
  const drag = useRef(null);
  const colorTimer = useRef(null);
  const [bw, setBw] = useState(800);
  const [live, setLive] = useState({});
  const [picking, setPicking] = useState(false);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(0);
  const byId = useMemo(() => new Map((files || []).map((f) => [f.id, f])), [files]);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setBw(el.clientWidth)); ro.observe(el); setBw(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const setItems = (fn) => change((d) => { d.boards = (d.boards || []).map((b) => (b.id === board.id ? { ...b, items: fn(b.items) } : b)); });
  const cols = bw < 600 ? 2 : 4;
  const nextSpot = (n) => { const i = board.items.length + n; return { x: 0.02 + (i % cols) * (0.96 / cols), y: 0.02 + Math.floor(i / cols) * (0.96 / cols) * 0.85, w: 0.96 / cols - 0.02 }; };
  const addRefs = (ids) => setItems((items) => [...items, ...ids.filter((x) => !items.some((it) => it.ref === x)).map((x, n) => ({ k: uid(), ref: x, ...nextSpot(n) }))]);

  // pasted or dropped images become board-only files; a web image we cannot download stays a link
  const addBlobs = async (blobs) => {
    setBusy(blobs.length);
    const ids = [];
    for (const b of blobs) {
      try { const r = await addFile(b, { source: 'board', board: board.id, name: b.name || 'image-' + new Date().toISOString().slice(0, 10) + '.png' }); ids.push(r.id); } catch { /* skip */ }
      setBusy((n) => n - 1);
    }
    addRefs(ids);
  };
  const addUrl = async (url) => {
    try {
      const res = await fetch(url, { mode: 'cors' });
      const b = await res.blob();
      if (!b.type.startsWith('image/')) throw new Error('not an image');
      await addBlobs([new File([b], (url.split('/').pop() || 'web-image').split('?')[0].slice(0, 60) || 'web-image', { type: b.type })]);
    } catch { setItems((items) => [...items, { k: uid(), url, ...nextSpot(0) }]); }
  };
  useEffect(() => {
    const onPaste = (e) => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      const imgs = [...(e.clipboardData ? e.clipboardData.items : [])].filter((x) => x.type.startsWith('image/')).map((x) => x.getAsFile()).filter(Boolean);
      if (imgs.length) { e.preventDefault(); addBlobs(imgs); return; }
      const txt = e.clipboardData && e.clipboardData.getData('text/plain');
      if (txt && /^https?:\/\/\S+\.(png|jpe?g|gif|webp|avif)(\?\S*)?$/i.test(txt.trim())) { e.preventDefault(); addUrl(txt.trim()); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }); // re-bound each render so it sees the current board
  const onDrop = (e) => {
    e.preventDefault(); setOver(false);
    const fl = [...e.dataTransfer.files].filter((f) => f.type.startsWith('image/') || f.type.startsWith('video/'));
    if (fl.length) { addBlobs(fl); return; }
    const html = e.dataTransfer.getData('text/html');
    const m = html && html.match(/<img[^>]+src=["']([^"']+)["']/i);
    const url = (m && m[1]) || e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
    if (url && /^https?:\/\//.test(url.trim())) addUrl(url.trim().split('\n')[0]);
  };

  const pos = (it) => live[it.k] || it;
  const all = board.items.map((it) => ({ it, p: pos(it), f: it.ref ? byId.get(it.ref) : null })).filter((x) => x.it.url || x.f);
  const height = Math.max(bw * 0.62, ...all.map(({ p }) => (p.y + p.w * 0.9) * bw + 60));
  const down = (e, it, mode) => {
    e.stopPropagation();
    if (mode === 'move' && e.target.closest('textarea, button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { k: it.k, mode, sx: e.clientX, sy: e.clientY, p: pos(it), moved: false, last: null };
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const dx = (e.clientX - d.sx) / bw, dy = (e.clientY - d.sy) / bw;
    if (Math.abs(dx) + Math.abs(dy) > 0.004) d.moved = true;
    const n = d.mode === 'move'
      ? { ...d.p, x: Math.max(0, Math.min(1 - d.p.w, d.p.x + dx)), y: Math.max(0, d.p.y + dy) }
      : { ...d.p, w: Math.max(0.08, Math.min(1 - d.p.x, d.p.w + dx)) };
    d.last = n; setLive((l) => ({ ...l, [d.k]: n }));
  };
  const up = () => {
    const d = drag.current; drag.current = null; if (!d || !d.moved || !d.last) return;
    const n = d.last;
    setItems((items) => items.map((it) => (it.k === d.k ? { ...it, x: n.x, y: n.y, w: n.w } : it)));
    setLive((l) => { const c = { ...l }; delete c[d.k]; return c; });
  };
  const remove = (it, f) => {
    setItems((items) => items.filter((x) => x.k !== it.k));
    if (f && f.board === board.id) deleteFile(f.id); // board-only things go with the board
  };
  const toFront = (it) => setItems((items) => [...items.filter((x) => x.k !== it.k), it]);
  const piece = async (kind, extra) => { const r = await addPiece(kind, { ...extra, board: board.id }); addRefs([r.id]); };
  const rename = (name) => change((d) => { d.boards = d.boards.map((b) => (b.id === board.id ? { ...b, name: name.slice(0, 60) || b.name } : b)); });
  const delBoard = () => {
    if (!confirm(t('boardDeleteQ'))) return;
    (files || []).filter((f) => f.board === board.id).forEach((f) => deleteFile(f.id));
    change((d) => { d.boards = d.boards.filter((b) => b.id !== board.id); });
    location.hash = 'boards';
  };

  return (
    <div className="page board-page" onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOver(false); }} onDrop={onDrop}>
      <header className="phead board-head">
        <a href="#boards" className="m mute back-link">← {t('moodboards')}</a>
        <input className="board-name h-l" defaultValue={board.name} key={board.id} aria-label={t('boardName')} onBlur={(e) => rename(e.target.value.trim())} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
        <div className="board-tools">
          <button className="btn vi sm" onClick={() => setPicking(true)}><Icon name="plus" size={16} /> {t('boardFromLib')}</button>
          <button className="btn sm" onClick={() => piece('note', { text: '' })}>+ {t('libNote')}</button>
          <label className="btn sm board-color">+ {t('libColor')}
            <input type="color" defaultValue="#8b5cf6" aria-label={t('libColor')} onChange={(e) => { const v = e.target.value; clearTimeout(colorTimer.current); colorTimer.current = setTimeout(() => piece('color', { color: v }), 500); }} />
          </label>
          <label className="btn sm"><Icon name="image" size={16} /> {t('boardUpload')}
            <input type="file" accept="image/*,video/*" multiple className="sr" onChange={(e) => { const l = [...(e.target.files || [])]; e.target.value = ''; if (l.length) addBlobs(l); }} />
          </label>
          <button className="btn sm ghost icon" onClick={delBoard} aria-label={t('boardDelete')} title={t('boardDelete')}><Icon name="trash" size={17} /></button>
        </div>
        <span className="mute board-hint">{busy > 0 ? t('saving') + ' ' + busy + '…' : t('boardHint')}</span>
      </header>
      <div className={'board' + (over ? ' over' : '')} ref={ref} style={{ height }}>
        {!all.length && (
          <div className="board-empty">
            <Icon name="board" size={34} /><b>{t('boardEmptyT')}</b><span className="mute">{t('boardEmptyD')}</span>
            <button className="btn vi sm" onClick={() => setPicking(true)}>{t('boardFromLib')} <Arrow /></button>
          </div>
        )}
        {all.map(({ it, p, f }) => (
          <div key={it.k} className={'bitem' + (f ? ' k-' + f.kind : ' k-image') + (live[it.k] ? ' drag' : '')} style={{ left: p.x * bw, top: p.y * bw, width: p.w * bw }}
            onPointerDown={(e) => down(e, it, 'move')} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { drag.current = null; }} onDoubleClick={() => toFront(it)}>
            {it.url ? <img src={it.url} alt="" draggable="false" referrerPolicy="no-referrer" />
              : f.kind === 'note' ? <NoteEdit f={f} />
              : f.kind === 'color' ? <div className="bcolor" style={{ background: f.color }}><span className="m">{f.color}</span></div>
              : f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} draggable="false" />
              : <div className="bfile"><b>.{(f.name.split('.').pop() || '').toLowerCase()}</b><span>{f.name}</span></div>}
            {f && f.kind === 'audio' && bpmLabel(f) && <span className="bcap m">♪ {bpmLabel(f)}</span>}
            {f && f.kind === 'video' && <span className="bcap m">▶ {f.name}</span>}
            {f && f.board && f.kind === 'image' && <span className="bonly m" title={t('boardOnly')}>{t('boardOnlyS')}</span>}
            <button className="bx" aria-label={t('boardRemove')} onPointerDown={(e) => e.stopPropagation()} onClick={() => remove(it, f)}>×</button>
            <span className="bres" aria-hidden="true" onPointerDown={(e) => down(e, it, 'size')} onPointerMove={move} onPointerUp={up} />
          </div>
        ))}
      </div>
      {picking && <LibraryPicker files={files} have={board.items.map((it) => it.ref).filter(Boolean)} onAdd={(ids) => { addRefs(ids); setPicking(false); }} onClose={() => setPicking(false)} />}
    </div>
  );
}

function NoteEdit({ f }) {
  const [v, setV] = useState(f.text || '');
  return <textarea className="bnote" value={v} placeholder={t('libNoteHint')} aria-label={t('libNote')} onChange={(e) => setV(e.target.value)}
    onBlur={() => { if (v !== (f.text || '')) updateFile(f.id, { text: v, name: (v || 'Note').slice(0, 40) }); }} />;
}

// Tick the library files that should appear on this board.
function LibraryPicker({ files, have, onAdd, onClose }) {
  const [sel, setSel] = useState([]);
  const [q, setQ] = useState('');
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  const ql = q.trim().toLowerCase();
  const list = (files || []).filter((f) => !f.board && VISUAL.includes(f.kind) && !have.includes(f.id) &&
    (!ql || f.name.toLowerCase().includes(ql) || (f.tags || []).some((x) => x.includes(ql))));
  const toggle = (x) => setSel((s) => (s.includes(x) ? s.filter((y) => y !== x) : [...s, x]));
  return (
    <Portal>
    <div className="dlg-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dlg pill-glass pick-dlg" role="dialog" aria-modal="true" aria-label={t('boardFromLib')}>
        <header className="dlg-h">
          <Icon name="library" size={20} />
          <div><b>{t('boardFromLib')}</b><span className="m mute">{t('boardPickHint')}</span></div>
          <button className="btn icon sm" onClick={onClose} aria-label={t('close')}><Icon name="close" size={16} /></button>
        </header>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
        <div className="pick-grid">
          {list.map((f) => {
            const on = sel.includes(f.id);
            return (
              <button key={f.id} className={'pick-item' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(f.id)}>
                {f.kind === 'color' ? <span className="pick-th" style={{ background: f.color }} />
                  : f.kind === 'note' ? <span className="pick-th libnote"><span>{f.text || '…'}</span></span>
                  : <span className="pick-th">{f.thumbUrl ? <img src={f.thumbUrl} alt="" /> : <b>.{(f.name.split('.').pop() || '').toLowerCase()}</b>}</span>}
                <span className="pick-n">{f.kind === 'note' ? (f.text || '…').split('\n')[0] : f.name}</span>
                <span className={'chk' + (on ? ' on' : '')} aria-hidden="true">{on && <Check />}</span>
              </button>
            );
          })}
          {!list.length && <p className="mute">{(files || []).some((f) => !f.board) ? t('boardPickNone') : t('boardPickEmpty')}</p>}
        </div>
        <footer className="trow goal-f">
          <span className="m mute">{sel.length} {t('selected')}</span>
          <button className="btn vi" disabled={!sel.length} onClick={() => onAdd(sel)}>{t('boardAddN').replace('{n}', sel.length)}</button>
        </footer>
      </section>
    </div>
    </Portal>
  );
}

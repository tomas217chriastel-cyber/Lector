import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../lib/store.jsx';
import { t, getLang } from '../lib/i18n.jsx';
import {
  PRESETS, LAYOUTS, ENTERS, HOVERS, CLICKS, BGS, BSTYLES, SHADOWS, RATIOS, CASES, SPANS, ROLES, NAVS, BENTO,
  normalize, presetCfg, applyPreset, fontInfo, bgOf, siteHtml, siteCss, siteBody, fontsHrefs, runtimeCfg, usedCustom, usedIds,
  previewItems, exportItems, exportSrc, folderFiles, download, newPage, uid
} from '../lib/site.js';
import { makeZip } from '../lib/zip.js';
import { useCustomFonts, embedFonts } from '../lib/fonts.js';
import Icon from './Icon.jsx';
import { Portal } from './ui.jsx';
import { Sec, Seg, Field, Range, Toggle, ColorField, TextField } from './pe/controls.jsx';
import FontPicker from './pe/FontPicker.jsx';
import Blocks, { dupBlock } from './pe/Blocks.jsx';
import Albums from './pe/Albums.jsx';
import ExportDialog from './pe/ExportDialog.jsx';

const MEDIA = ['image', 'video', 'audio'];
const SIZE = { title: [32, 220], tagline: [12, 56], body: [12, 26], caption: [11, 30], button: [11, 26] };
const ratioName = (v) => (v === 'auto' ? t('peAuto') : v.replace('/', ':'));
// mini drawings of each layout: [x, y, w, h] in a 40 × 30 box
const LAY_ICON = {
  grid: [[2, 2, 11, 12], [15, 2, 11, 12], [28, 2, 10, 12], [2, 16, 11, 12], [15, 16, 11, 12], [28, 16, 10, 12]],
  masonry: [[2, 2, 11, 16], [15, 2, 11, 9], [28, 2, 10, 13], [2, 20, 11, 8], [15, 13, 11, 15], [28, 17, 10, 11]],
  bento: [[2, 2, 17, 26], [21, 2, 8, 12], [31, 2, 7, 12], [21, 16, 17, 12]],
  golden: [[2, 2, 22, 26], [26, 2, 12, 15], [31, 19, 7, 9], [26, 22, 4, 6], [26, 19, 4, 2]],
  editorial: [[2, 2, 22, 15], [27, 8, 11, 9], [6, 20, 12, 8], [21, 19, 17, 9]],
  column: [[10, 2, 20, 12], [10, 16, 20, 12]],
  slideshow: [[-6, 6, 10, 18], [6, 4, 28, 22], [36, 6, 10, 18]],
  free: [[3, 4, 14, 10], [20, 2, 16, 12], [9, 17, 13, 11], [26, 18, 11, 9]]
};
function LayIcon({ v }) {
  return <svg viewBox="0 0 40 30" aria-hidden="true">{LAY_ICON[v].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="2" />)}</svg>;
}
const plainOf = (s) => String(s || '').replace(/\*\*|\*|==/g, '');

// Undo/redo for the whole design. Quick runs of changes (a slider drag, typing)
// become one step once things settle.
function useHistory(c, setC) {
  const h = useRef({ past: [], future: [], last: c, skip: false, cur: c });
  useEffect(() => {
    h.current.cur = c;
    if (h.current.skip) { h.current.skip = false; h.current.last = c; return undefined; }
    const id = setTimeout(() => {
      const s = h.current;
      if (s.last === c) return;
      s.past.push(s.last); if (s.past.length > 80) s.past.shift();
      s.future = []; s.last = c;
    }, 450);
    return () => clearTimeout(id);
  }, [c]);
  const go = useCallback((back) => {
    const s = h.current, cur = s.cur;
    if (cur !== s.last) { s.past.push(s.last); s.future = []; s.last = cur; }
    const from = back ? s.past : s.future, to = back ? s.future : s.past;
    if (!from.length) return;
    to.push(cur);
    const next = from.pop();
    s.skip = true; s.last = next;
    setC(next);
  }, [setC]);
  return { undo: () => go(true), redo: () => go(false) };
}

// Full-screen portfolio site editor: settings on the left, a live miniature on the right.
export default function PortfolioEditor({ files, onClose }) {
  const { p, change } = useProgress();
  const [c, setC] = useState(() => normalize(p.site));
  const [device, setDevice] = useState('desktop');
  const [open, setOpen] = useState('blocks');
  const [role, setRole] = useState('title');
  const [grid, setGrid] = useState({ on: false, cols: 12 });
  const [busy, setBusy] = useState('');
  const [exp, setExp] = useState(null); // null | 'pick' | 'guide'
  const [pageId, setPageId] = useState(() => c.pages[0].id);
  const [sel, setSel] = useState(null);
  const custom = useCustomFonts();
  const frame = useRef(null);
  const box = useRef(null);
  const [boxW, setBoxW] = useState(800);
  const { undo, redo } = useHistory(c, setC);
  const hist = useRef({ undo, redo });
  useEffect(() => { hist.current = { undo, redo }; });
  const media = useMemo(() => (files || []).filter((f) => MEDIA.includes(f.kind)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.created - a.created), [files]);
  const visual = media.filter((f) => f.kind === 'image' || f.kind === 'video');
  // albums act like pieces in galleries and free sections
  const pieces = useMemo(() => [...media, ...(c.albums || []).map((a) => {
    const cov = media.find((f) => f.id === a.cover);
    return { id: a.id, kind: 'album', name: a.name || 'Album', thumbUrl: cov ? cov.thumbUrl : '', created: 0 };
  })], [media, c.albums]);
  const page = c.pages.find((x) => x.id === pageId) || c.pages[0];

  // full-size object URLs for images, videos and audio in the preview
  const urls = useMemo(() => new Map(media.filter((f) => f.blob).map((f) => [f.id, URL.createObjectURL(f.blob)])), [media]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const set = useCallback((patch) => setC((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })), []);
  const setBg = (patch) => set((x) => ({ bg: { ...x.bg, ...patch } }));
  const setNav = (patch) => set((x) => ({ nav: { ...x.nav, ...patch } }));
  const setType = (patch) => set((x) => ({ type: { ...x.type, [role]: { ...x.type[role], ...patch } } }));
  const setCard = useCallback((id, patch) => set((x) => {
    const cards = { ...(x.cards || {}) };
    const next = { ...(cards[id] || {}), ...patch };
    Object.keys(next).forEach((k) => { if (next[k] == null || next[k] === '') delete next[k]; });
    if (Object.keys(next).length) cards[id] = next; else delete cards[id];
    return { cards };
  }), [set]);
  const setPages = useCallback((fn) => set((x) => ({ pages: fn(x.pages) })), [set]);
  const setBlocks = useCallback((pid, fn) => setPages((ps) => ps.map((pg) => (pg.id === pid ? { ...pg, blocks: typeof fn === 'function' ? fn(pg.blocks) : fn } : pg))), [setPages]);
  // change one block wherever it lives
  const editBlock = useCallback((bid, fn) => setPages((ps) => ps.map((pg) => (pg.blocks.some((b) => b.id === bid) ? { ...pg, blocks: pg.blocks.map((b) => (b.id === bid ? { ...b, ...fn(b) } : b)) } : pg))), [setPages]);
  useEffect(() => { const id = setTimeout(() => change((d) => { d.site = c; }), 400); return () => clearTimeout(id); }, [c, change]);
  useEffect(() => { if (!c.pages.some((x) => x.id === pageId)) setPageId(c.pages[0].id); }, [c.pages, pageId]);

  // ---- live preview: new CSS on every change, new markup only when content changes ----
  const items = useMemo(() => previewItems(media, urls), [media, urls]);
  const allIds = useMemo(() => pieces.map((f) => f.id), [pieces]);
  const bgSrc = (c.bg.type === 'image' || c.bg.type === 'video') && c.bg.media ? urls.get(c.bg.media) || '' : '';
  const first = useRef(null);
  if (first.current === null) first.current = siteHtml(c, items, { lang: getLang(), custom, bgSrc });
  const sent = useRef({ body: null, enter: c.enter });
  const [loads, setLoads] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const w = frame.current && frame.current.contentWindow;
      if (!w) return;
      const body = siteBody(c, items, bgSrc);
      const msg = { lectorSite: 1, cfg: runtimeCfg(c), css: siteCss(c, custom), fonts: fontsHrefs(c), ui: { edit: true, grid: grid.on, cols: grid.cols, page: page.id, sel } };
      if (body !== sent.current.body) { msg.body = body; sent.current.body = body; }
      if (c.enter !== sent.current.enter) { msg.replay = true; sent.current.enter = c.enter; }
      w.postMessage(msg, '*');
    });
    return () => cancelAnimationFrame(id);
  }, [c, items, bgSrc, custom, grid, loads, page.id, sel]);

  // actions from inside the preview
  const ids = useRef(allIds);
  useEffect(() => { ids.current = allIds; }, [allIds]);
  useEffect(() => {
    const on = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = e.data; if (!m || !m.lectorSiteEd) return;
      const a = m.lectorSiteEd;
      if (a === 'page') { setPageId(m.id); return; }
      if (a === 'key') { if (m.k === 'redo') hist.current.redo(); else hist.current.undo(); return; }
      if (a === 'pick') { setSel(m.bid); setOpen('blocks'); return; }
      if (a === 'block') {
        setPages((ps) => ps.map((pg) => {
          const i = pg.blocks.findIndex((b) => b.id === m.bid); if (i < 0) return pg;
          const bs = [...pg.blocks];
          if (m.act === 'rm') bs.splice(i, 1);
          else if (m.act === 'dup') bs.splice(i + 1, 0, dupBlock(bs[i]));
          else { const j = i + (m.act === 'up' ? -1 : 1); if (j < 0 || j >= bs.length) return pg; [bs[i], bs[j]] = [bs[j], bs[i]]; }
          return { ...pg, blocks: bs };
        }));
        return;
      }
      if (a === 'text') {
        const [bid, iid] = String(m.ref).split(':');
        editBlock(bid, (b) => (iid ? { items: (b.items || []).map((x) => (x.id === iid ? { ...x, text: m.text } : x)) } : b.text === m.text ? {} : { text: m.text }));
        return;
      }
      if (a === 'rm') editBlock(m.bid, (b) => (b.t === 'free' ? { items: (b.items || []).filter((x) => x.id !== m.id) } : { files: (b.files == null ? ids.current : b.files).filter((y) => y !== m.id) }));
      if (a === 'size') setC((x) => {
        const b = x.pages.flatMap((pg) => pg.blocks).find((y) => y.id === m.bid); if (!b) return x;
        const list = b.files == null ? ids.current : b.files;
        const i = list.indexOf(m.id), auto = (b.layout || x.layout) === 'bento' ? BENTO[i % BENTO.length] : '11';
        const old = (x.cards || {})[m.id] || {};
        return { ...x, cards: { ...(x.cards || {}), [m.id]: { ...old, span: SPANS[(SPANS.indexOf(old.span || auto) + 1) % SPANS.length] } } };
      });
      if (a === 'move') {
        setC((x) => {
          const b = x.pages.flatMap((pg) => pg.blocks).find((y) => y.id === m.bid);
          if (b && b.t === 'free') return { ...x, pages: x.pages.map((pg) => ({ ...pg, blocks: pg.blocks.map((y) => (y.id === m.bid ? { ...y, items: y.items.map((it) => (it.id === m.id ? { ...it, x: m.x, y: m.y, w: m.w } : it)) } : y)) })) };
          return { ...x, cards: { ...(x.cards || {}), [m.id]: { ...((x.cards || {})[m.id] || {}), x: m.x, y: m.y, w: m.w } } };
        });
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [setPages, editBlock]);

  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth)); ro.observe(el); setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    const k = (e) => {
      const typing = e.target.closest && e.target.closest('input,textarea,select,[contenteditable]');
      if (e.key === 'Escape' && !typing && !exp) onClose();
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); redo(); }
      if (sel && !typing && !exp && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); keyAct.current('rm'); }
      if (sel && !typing && !exp && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); keyAct.current('dup'); }
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [onClose, undo, redo, exp, sel]);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);

  const W = device === 'phone' ? 390 : 1280, H = device === 'phone' ? 780 : 800;
  const k = Math.min(1, (boxW - 26) / W);
  const used = () => usedIds(c, allIds).map((id) => media.find((f) => f.id === id)).filter(Boolean);
  const bgFile = (c.bg.type === 'image' || c.bg.type === 'video') ? media.find((f) => f.id === c.bg.media) : null;
  const saveFile = async () => {
    setBusy('html');
    try {
      const html = siteHtml(c, await exportItems(used()), { lang: getLang(), custom: await embedFonts(custom, usedCustom(c)), bgSrc: bgFile ? await exportSrc(bgFile) : '' });
      download(html, c.title);
      setExp(null);
    } finally { setBusy(''); }
  };
  const saveFolder = async () => {
    setBusy('zip');
    try {
      const fonts = custom.filter((f) => usedCustom(c).includes('u-' + f.id));
      const out = folderFiles(used(), bgFile, fonts);
      const cover = out.items.find((x) => x.kind === 'image') || out.items.find((x) => x.poster);
      let ogImage = '';
      if (cover && /^https?:\/\//.test(c.url || '')) { try { ogImage = new URL(cover.kind === 'image' ? cover.src : cover.poster, c.url.replace(/\/?$/, '/')).href; } catch { ogImage = ''; } }
      const html = siteHtml(c, out.items, { lang: getLang(), custom: out.custom, bgSrc: out.bg, ogImage });
      download(await makeZip([{ name: 'index.html', data: html }, ...out.files]), c.title, 'zip');
      setExp('guide');
    } finally { setBusy(''); }
  };

  const keyAct = useRef(null);
  keyAct.current = (act) => {
    if (act === 'rm') { setBlocks(page.id, (bs) => bs.filter((b) => b.id !== sel)); setSel(null); }
    if (act === 'dup') { const b = page.blocks.find((x) => x.id === sel); if (!b) return; const nb = dupBlock(b); setBlocks(page.id, (bs) => { const n = [...bs]; n.splice(n.findIndex((x) => x.id === sel) + 1, 0, nb); return n; }); setSel(nb.id); }
  };

  // pages
  const addPage = () => { const pg = newPage(t('peNewPage') + ' ' + (c.pages.length + 1)); setPages((ps) => [...ps, pg]); setPageId(pg.id); setSel(null); setOpen('blocks'); };
  const dupPage = () => { const pg = { ...structuredClone(page), id: uid(), name: page.name + ' 2' }; pg.blocks.forEach((b) => { b.id = uid(); }); setPages((ps) => { const i = ps.findIndex((x) => x.id === page.id); const n = [...ps]; n.splice(i + 1, 0, pg); return n; }); setPageId(pg.id); };
  const delPage = () => { if (c.pages.length < 2) return; const i = c.pages.findIndex((x) => x.id === page.id); setPages((ps) => ps.filter((x) => x.id !== page.id)); setPageId(c.pages[i ? i - 1 : 1].id); setSel(null); };
  const movePage = (dir) => setPages((ps) => { const n = [...ps]; const i = n.findIndex((x) => x.id === page.id), j = i + dir; if (j < 0 || j >= n.length) return ps; [n[i], n[j]] = [n[j], n[i]]; return n; });

  const ty = c.type[role];
  const fi = fontInfo(ty.font, custom);
  const palette = [c.text, c.muted, c.accent, c.card, c.bg.c1, c.bg.c2, '#ffffff', '#000000', '#ef4444', '#22d3ee'];
  const sample = { title: plainOf(c.title) || 'Portfolio', tagline: plainOf(c.tagline) || 'Tagline', body: 'The quick brown fox jumps over the lazy dog.', caption: 'Night drive — final cut', button: 'Instagram' }[role];

  return (
    <Portal>
    <div className="pe" role="dialog" aria-modal="true" aria-label={t('peTitle')}>
      <header className="pe-top">
        <button className="btn icon sm" onClick={onClose} aria-label={t('close')}><Icon name="close" size={16} /></button>
        <b className="pe-title">{t('peTitle')}</b>
        <div className="pe-undo">
          <button className="btn icon sm ghost" onClick={undo} aria-label={t('peUndo')} title={t('peUndo') + ' (Ctrl+Z)'}>↶</button>
          <button className="btn icon sm ghost" onClick={redo} aria-label={t('peRedo')} title={t('peRedo') + ' (Ctrl+Shift+Z)'}>↷</button>
        </div>
        <button className={'btn sm ghost pe-gridbtn' + (grid.on ? ' on' : '')} onClick={() => setGrid((g) => ({ ...g, on: !g.on }))} aria-pressed={grid.on} title={t('peGridShow')}><Icon name="grid" size={15} /><span>{t('peGrid')}</span></button>
        <div className="seg2" role="group" aria-label={t('pePreview')}>
          <button aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')} aria-label={t('peDesktop')}><Icon name="monitor" size={16} /></button>
          <button aria-pressed={device === 'phone'} onClick={() => setDevice('phone')} aria-label={t('pePhone')}><Icon name="phone" size={16} /></button>
        </div>
        <button className="btn vi sm" onClick={() => setExp('pick')} disabled={!!busy}><Icon name="down" size={16} /> {busy ? t('saving') + '…' : t('peExport')}</button>
      </header>
      <div className="pe-body">
        <aside className="pe-panel">
          <div className="pe-pages">
            <div className="pe-ptabs" role="tablist" aria-label={t('pePages')}>
              {c.pages.map((pg) => <button key={pg.id} role="tab" aria-selected={pg.id === page.id} onClick={() => { setPageId(pg.id); setSel(null); }}>{pg.name || '—'}</button>)}
              <button className="add" onClick={addPage} aria-label={t('peAddPage')} title={t('peAddPage')}>+</button>
            </div>
            <div className="pe-prow">
              <input className="input" value={page.name} aria-label={t('pePageName')} onChange={(e) => setPages((ps) => ps.map((x) => (x.id === page.id ? { ...x, name: e.target.value } : x)))} />
              <span className="pe-mv">
                <button aria-label={t('peMoveL')} title={t('peMoveL')} onClick={() => movePage(-1)}>←</button>
                <button aria-label={t('peMoveR')} title={t('peMoveR')} onClick={() => movePage(1)}>→</button>
                <button aria-label={t('peDupPage')} title={t('peDupPage')} onClick={dupPage}>⧉</button>
                <button aria-label={t('peDelPage')} title={t('peDelPage')} className="del" disabled={c.pages.length < 2} onClick={delPage}><Icon name="trash" size={12} /></button>
              </span>
            </div>
          </div>

          <Sec open={open} setOpen={setOpen} id="blocks" title={t('peBlocks') + ' · ' + page.name}>
            <Blocks blocks={page.blocks} onChange={(fn) => setBlocks(page.id, fn)} media={pieces} cards={c.cards} setCard={setCard} layout={c.layout} sel={sel} setSel={setSel} palette={palette} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="albums" title={t('peAlbums') + ((c.albums || []).length ? ' · ' + c.albums.length : '')}>
            <Albums albums={c.albums || []} onChange={(albums) => set({ albums })} media={media} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="theme" title={t('peThemes')}>
            <div className="pe-presets">
              {PRESETS.map((pr) => {
                const x = presetCfg(pr.id);
                const f = fontInfo(x.type.title.font);
                return (
                  <button key={pr.id} className={'pe-preset' + (c.preset === pr.id ? ' on' : '')} onClick={() => setC((cur) => applyPreset(cur, pr.id))} style={{ background: bgOf(x.bg), color: x.text }}>
                    <b style={{ fontFamily: f.css, fontWeight: x.type.title.weight, fontStyle: x.type.title.italic ? 'italic' : undefined, fontStretch: x.type.title.width + '%' }}>Aa</b><i style={{ background: x.accent }} /><span>{pr.name}</span>
                  </button>
                );
              })}
            </div>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="site" title={t('peSite')}>
            <TextField label={t('peSiteName')} value={c.title} onChange={(v) => set({ title: v })} />
            <TextField label={t('peDesc')} value={c.tagline} onChange={(v) => set({ tagline: v })} area rows={2} />
            <Field label={t('peUrl')}><input className="input" value={c.url || ''} placeholder="https://your-name.netlify.app" onChange={(e) => set({ url: e.target.value.trim() })} /></Field>
            <p className="pe-hint">{t('peUrlHint')}</p>
            <Field label={t('peAlign')}><Seg value={c.align} items={['left', 'center', 'right']} onChange={(v) => set({ align: v })} label={t('peAlign')} /></Field>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="nav" title={t('peNav')}>
            <Toggle label={t('peNavOn')} value={c.nav.on} onChange={(v) => setNav({ on: v })} />
            {c.nav.on && <>
              <Field label={t('peNavStyle')}><Seg value={c.nav.style} items={NAVS} onChange={(v) => setNav({ style: v })} label={t('peNavStyle')} names={(v) => t('peN_' + v)} /></Field>
              {c.nav.style !== 'center' && <Toggle label={t('peLogo')} value={c.nav.logo} onChange={(v) => setNav({ logo: v })} />}
              <Toggle label={t('peSticky')} value={c.nav.sticky} onChange={(v) => setNav({ sticky: v })} />
            </>}
            {c.pages.length < 2 && <p className="pe-hint">{t('peNavHint')}</p>}
          </Sec>

          <Sec open={open} setOpen={setOpen} id="type" title={t('peTypo')}>
            <div className="pe-roles" role="tablist" aria-label={t('peTypo')}>
              {ROLES.map((r) => <button key={r} role="tab" aria-selected={role === r} onClick={() => setRole(r)}>{t('peR_' + r)}</button>)}
            </div>
            <div className="pe-sample" style={{ fontFamily: fi.css, fontWeight: ty.weight, fontStyle: ty.italic ? 'italic' : 'normal', letterSpacing: ty.track + 'em', lineHeight: ty.lead, textTransform: ty.case, fontStretch: ty.width + '%' }}>{sample}</div>
            {role === 'title' && <p className="pe-hint">{t('peTitleHint')}</p>}
            <Field label={t('peFont')}><FontPicker value={ty.font} onChange={(v) => setType({ font: v })} custom={custom} /></Field>
            {fi.w[0] < fi.w[1]
              ? <Range label={t('peWeight')} value={Math.min(fi.w[1], Math.max(fi.w[0], ty.weight))} min={fi.w[0]} max={fi.w[1]} step={50} onChange={(v) => setType({ weight: v })} />
              : <p className="pe-hint">{t('peOneWeight')}</p>}
            <Range label={t('peFontSize')} value={ty.size} min={SIZE[role][0]} max={SIZE[role][1]} onChange={(v) => setType({ size: v })} unit="px" />
            <Range label={t('peTracking')} value={ty.track} min={-0.12} max={0.4} step={0.005} onChange={(v) => setType({ track: v })} unit="em" />
            <Range label={t('peLeading')} value={ty.lead} min={0.7} max={2.4} step={0.05} onChange={(v) => setType({ lead: v })} />
            {fi.wdth && <Range label={t('peStretch')} value={Math.min(fi.wdth[1], Math.max(fi.wdth[0], ty.width))} min={fi.wdth[0]} max={fi.wdth[1]} onChange={(v) => setType({ width: v })} unit="%" />}
            <Field label={t('peCase')}><Seg value={ty.case} items={CASES} onChange={(v) => setType({ case: v })} label={t('peCase')} names={(v) => ({ none: 'Aa', uppercase: 'AA', lowercase: 'aa', capitalize: 'Ab' }[v])} /></Field>
            {fi.ital && <Toggle label={t('peItalic')} value={ty.italic} onChange={(v) => setType({ italic: v })} />}
            <ColorField label={t('peTypeColour')} value={ty.color} onChange={(v) => setType({ color: v })} swatches={palette} auto />
            <button className="btn sm ghost" onClick={() => set((x) => { const next = { ...x.type }; for (const r of ROLES) next[r] = { ...next[r], font: ty.font }; return { type: next }; })}>{t('peFontAll')}</button>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="bg" title={t('peBackground')}>
            <Seg value={c.bg.type} items={BGS} onChange={(v) => setBg({ type: v })} label={t('peBackground')} />
            <ColorField label={c.bg.type === 'linear' || c.bg.type === 'radial' ? t('peFrom') : t('peBase')} value={c.bg.c1} onChange={(v) => setBg({ c1: v })} swatches={palette} />
            {(c.bg.type === 'linear' || c.bg.type === 'radial') && <ColorField label={t('peTo')} value={c.bg.c2} onChange={(v) => setBg({ c2: v })} swatches={palette} />}
            {c.bg.type === 'linear' && <Range label={t('peAngle')} value={c.bg.angle} min={0} max={360} unit="°" onChange={(v) => setBg({ angle: v })} />}
            {c.bg.type === 'radial' && <><Range label={t('pePosX')} value={c.bg.x} min={0} max={100} unit="%" onChange={(v) => setBg({ x: v })} /><Range label={t('pePosY')} value={c.bg.y} min={0} max={100} unit="%" onChange={(v) => setBg({ y: v })} /></>}
            {(c.bg.type === 'image' || c.bg.type === 'video') && (
              <>
                <div className="pe-bgpick">
                  {visual.filter((f) => f.kind === c.bg.type).map((f) => (
                    <button key={f.id} className={c.bg.media === f.id ? 'on' : ''} onClick={() => setBg({ media: f.id })} aria-pressed={c.bg.media === f.id} title={f.name}>{f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} /> : f.name}</button>
                  ))}
                </div>
                {!visual.some((f) => f.kind === c.bg.type) && <p className="pe-hint">{t(c.bg.type === 'image' ? 'peNoImages' : 'peNoVideos')}</p>}
                <Field label={t('peFit')}><Seg value={c.bg.fit} items={c.bg.type === 'image' ? ['cover', 'contain', 'tile'] : ['cover', 'contain']} onChange={(v) => setBg({ fit: v })} label={t('peFit')} /></Field>
                <ColorField label={t('peOverlay')} value={c.bg.overlay} onChange={(v) => setBg({ overlay: v })} swatches={palette} />
                <Range label={t('peDim')} value={c.bg.dim} min={0} max={1} step={0.05} onChange={(v) => setBg({ dim: v })} />
                <Range label={t('peBlur')} value={c.bg.blur} min={0} max={30} onChange={(v) => setBg({ blur: v })} unit="px" />
              </>
            )}
          </Sec>

          <Sec open={open} setOpen={setOpen} id="colour" title={t('peColours')}>
            <ColorField label={t('peTextC')} value={c.text} onChange={(v) => set({ text: v })} swatches={palette} />
            <ColorField label={t('peMuted')} value={c.muted} onChange={(v) => set({ muted: v })} swatches={palette} />
            <ColorField label={t('peAccent')} value={c.accent} onChange={(v) => set({ accent: v })} swatches={palette} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="cards" title={t('peCards')}>
            <ColorField label={t('peCardFill')} value={c.card} onChange={(v) => set({ card: v })} swatches={palette} />
            <Range label={t('peRadius')} value={c.radius} min={0} max={48} onChange={(v) => set({ radius: v })} unit="px" />
            <Range label={t('peBorderW')} value={c.bw} min={0} max={8} onChange={(v) => set({ bw: v })} unit="px" />
            {c.bw > 0 && (
              <>
                <Toggle label={t('peBorderGrad')} value={c.bgrad} onChange={(v) => set({ bgrad: v })} />
                {!c.bgrad && <Field label={t('peBorderStyle')}><Seg value={c.bstyle} items={BSTYLES} onChange={(v) => set({ bstyle: v })} label={t('peBorderStyle')} /></Field>}
                <ColorField label={c.bgrad ? t('peFrom') : t('peBorderC')} value={c.bcol} onChange={(v) => set({ bcol: v })} swatches={palette} auto />
                {c.bgrad && <><ColorField label={t('peTo')} value={c.bc2} onChange={(v) => set({ bc2: v })} swatches={palette} /><Range label={t('peAngle')} value={c.bang} min={0} max={360} unit="°" onChange={(v) => set({ bang: v })} /></>}
              </>
            )}
            <Field label={t('peShadow')}><Seg value={c.shadow} items={SHADOWS} onChange={(v) => set({ shadow: v })} label={t('peShadow')} /></Field>
            <Field label={t('peRatio')}><Seg value={c.ratio} items={RATIOS} onChange={(v) => set({ ratio: v })} label={t('peRatio')} names={ratioName} /></Field>
            <Field label={t('peFit')}><Seg value={c.fit} items={['cover', 'contain']} onChange={(v) => set({ fit: v })} label={t('peFit')} /></Field>
            <Toggle label={t('peCaptions')} value={c.captions} onChange={(v) => set({ captions: v })} />
            <Toggle label={t('peMeta')} value={c.meta} onChange={(v) => set({ meta: v })} />
            {(c.captions || c.meta) && <Field label={t('peCapPos')}><Seg value={c.capPos} items={['below', 'overlay', 'hover']} onChange={(v) => set({ capPos: v })} label={t('peCapPos')} /></Field>}
            <Range label={t('pePadding')} value={c.cpad} min={4} max={34} onChange={(v) => set({ cpad: v })} unit="px" />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="layout" title={t('peLayout')}>
            <p className="pe-hint">{t('peLayoutDefaultHint')}</p>
            <div className="pe-layouts">
              {LAYOUTS.map((v) => <button key={v} className={'pe-lay' + (c.layout === v ? ' on' : '')} aria-pressed={c.layout === v} onClick={() => set({ layout: v })}><LayIcon v={v} /><span>{t('pe_' + v)}</span></button>)}
            </div>
            <p className="pe-hint">{t('peLayHint_' + c.layout)}</p>
            <Range label={t('peCols')} value={c.cols} min={1} max={6} onChange={(v) => set({ cols: v })} />
            <Range label={t('peGap')} value={c.gap} min={0} max={89} onChange={(v) => set({ gap: v })} unit="px" />
            <Range label={t('peMaxW')} value={c.maxw} min={720} max={2200} step={10} onChange={(v) => set({ maxw: v })} unit="px" />
            <Range label={t('peSidePad')} value={c.pad} min={12} max={160} onChange={(v) => set({ pad: v })} unit="px" />
            <Field label={t('peNavWidth')}><Seg value={c.nav.full === false ? 'page' : 'full'} items={['full', 'page']} onChange={(v) => setNav({ full: v === 'full' })} label={t('peNavWidth')} names={(v) => t('peNW_' + v)} /></Field>
            <Toggle label={t('peGridShow')} value={grid.on} onChange={(v) => setGrid((g) => ({ ...g, on: v }))} />
            {grid.on && <Range label={t('peGridCols')} value={grid.cols} min={2} max={24} onChange={(v) => setGrid((g) => ({ ...g, cols: v }))} />}
          </Sec>

          <Sec open={open} setOpen={setOpen} id="motion" title={t('peMotion')}>
            <Field label={t('peEnter')}><Seg value={c.enter} items={ENTERS} onChange={(v) => set({ enter: v })} label={t('peEnter')} /></Field>
            <Field label={t('peHover')}><Seg value={c.hover} items={HOVERS} onChange={(v) => set({ hover: v })} label={t('peHover')} /></Field>
            <Field label={t('peClick')}><Seg value={c.click} items={CLICKS} onChange={(v) => set({ click: v })} label={t('peClick')} /></Field>
            <Range label={t('peSpeed')} value={c.speed} min={0.5} max={2} step={0.1} onChange={(v) => set({ speed: v })} unit="×" />
            <Range label={t('peParallax')} value={c.parallax} min={0} max={1} step={0.05} onChange={(v) => set({ parallax: v })} />
            <Toggle label={t('peLightbox')} value={c.lightbox} onChange={(v) => set({ lightbox: v })} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="media" title={t('peMedia')}>
            <Field label={t('peVideo')}><Seg value={c.video} items={['hover', 'auto', 'controls']} onChange={(v) => set({ video: v })} label={t('peVideo')} names={(v) => t('peV_' + v)} /></Field>
            <Field label={t('peAudio')}><Seg value={c.audio} items={['hover', 'native']} onChange={(v) => set({ audio: v })} label={t('peAudio')} names={(v) => t('peA_' + v)} /></Field>
          </Sec>
          <p className="m mute pe-note">{t('peNote3')}</p>
        </aside>
        <div className="pe-stage" ref={box}>
          <div className={'pe-device ' + device} style={{ width: W * k, height: H * k }}>
            <iframe ref={frame} title={t('pePreview')} srcDoc={first.current} sandbox="allow-scripts allow-same-origin" style={{ width: W, height: H, transform: `scale(${k})` }}
              onLoad={() => { sent.current.body = null; setLoads((n) => n + 1); }} />
          </div>
        </div>
      </div>
      {exp && <ExportDialog onClose={() => setExp(null)} onFolder={saveFolder} onFile={saveFile} busy={busy} done={exp === 'guide'} />}
    </div>
    </Portal>
  );
}

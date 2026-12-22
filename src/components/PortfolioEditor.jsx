import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../lib/store.jsx';
import { t, getLang } from '../lib/i18n.jsx';
import {
  PRESETS, LAYOUTS, ENTERS, HOVERS, CLICKS, BGS, BSTYLES, SHADOWS, RATIOS, CASES, SPANS, ROLES, NAVS, BENTO,
  PAIRS, TSIZES, SPACINGS, WIDTHS, templateBlocks, sectionBlocks, setTextSize,
  normalize, presetCfg, applyPreset, fontInfo, bgOf, siteHtml, siteCss, siteBody, fontsHrefs, runtimeCfg, usedCustom, usedIds,
  previewItems, exportItems, exportSrc, folderFiles, download, newPage, uid, pageLabel, targetsOf, slugify,
  newItem, newShape, newBlock, toFreePage, isFreePage, itemHeight, shapeLocked
} from '../lib/site.js';
import { paletteFrom, bucketsOfImages } from '../lib/palette.js';
import { makeZip } from '../lib/zip.js';
import { useCustomFonts, embedFonts } from '../lib/fonts.js';
import Icon from './Icon.jsx';
import { Portal } from './ui.jsx';
import { Seg, Field, Range, Toggle, ColorField, TextField } from './pe/controls.jsx';
import FontPicker from './pe/FontPicker.jsx';
import { dupBlock } from './pe/Blocks.jsx';
import Albums from './pe/Albums.jsx';
import ExportDialog from './pe/ExportDialog.jsx';
import Inspector from './pe/Inspector.jsx';
import Layers from './pe/Layers.jsx';
import Insert from './pe/Insert.jsx';
import QuickBar from './pe/QuickBar.jsx';
import LinkPicker from './pe/LinkPicker.jsx';
import Tour from './pe/Tour.jsx';
import FindAnything from './pe/FindAnything.jsx';
import usePcTools from './pe/usePcTools.jsx';
import ItemPanel from './pe/ItemPanel.jsx';
import ToolStrip, { TOOL_KEYS } from './pe/ToolStrip.jsx';
import './pe/v4.css';

const MEDIA = ['image', 'video', 'audio'];
const SIZE = { title: [32, 220], tagline: [12, 56], body: [12, 26], caption: [11, 30], button: [11, 26] };
const SPAN_NAME = { 11: '1×1', 21: '2×1', 12: '1×2', 22: '2×2' };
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
const TPL_ICON = {
  showreel: [[2, 2, 36, 13], [2, 18, 11, 10], [15, 18, 11, 10], [28, 18, 10, 10]],
  grid: [[2, 2, 11, 12], [15, 2, 11, 12], [28, 2, 10, 12], [2, 16, 11, 12], [15, 16, 11, 12], [28, 16, 10, 12]],
  case: [[2, 2, 17, 26], [22, 4, 16, 3], [22, 10, 12, 3], [22, 16, 15, 3], [22, 22, 9, 3]],
  music: [[8, 2, 24, 7], [8, 11, 24, 7], [8, 20, 24, 8]]
};
function Mini({ rects }) {
  return <svg viewBox="0 0 40 30" aria-hidden="true">{rects.map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="2" />)}</svg>;
}
const TAB_ICON = {
  layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5',
  edit: 'M4 3l6.5 17 2.4-7.1L20 10.5z',
  style: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1-.8-1.4-.8-2.4 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.7-4-8.4-9-8.4zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
  layout: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  media: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01'
};
const SIDE_TABS = ['edit', 'style', 'layout', 'media'];
const PHONE_TABS = ['layers', ...SIDE_TABS];
const DEVICES = { desktop: 1280, tablet: 820, phone: 390 };
const DEV_ICON = { tablet: 'M6 2.5h12a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 20V4A1.5 1.5 0 0 1 6 2.5zM11 18.5h2' };
const KIND_KEY = { t: 'text', i: 'gallery', r: 'free', b: 'links' };
const plainOf = (s) => String(s || '').replace(/\*\*|\*|==/g, '');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const NARROW = '(max-width: 760px)';
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const Svg = ({ d, size = 18 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

// A collapsible group for the detailed controls.
function More({ title, children, find }) {
  return <details className="pe-more" data-find={find}><summary>{title}</summary><div className="pe-mb">{children}</div></details>;
}
// A row of choices where only one is on; value may match none (a custom setting).
function Pick({ label, value, items, names, onChange }) {
  return <Field label={label}><Seg value={value} items={items} onChange={onChange} label={label} names={names} /></Field>;
}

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

// Object URLs for the preview. Made and released inside one effect so they
// survive React's double-run of effects in development.
function useObjectUrls(media) {
  const [urls, setUrls] = useState(() => new Map());
  useEffect(() => {
    const m = new Map(media.filter((f) => f.blob).map((f) => [f.id, URL.createObjectURL(f.blob)]));
    setUrls(m);
    return () => m.forEach((u) => URL.revokeObjectURL(u));
  }, [media]);
  return urls;
}

// A design tool for the portfolio: layers on the left, the live page in the middle,
// the selected element's settings on the right. Phones keep the editor | preview
// split with the tabs at the bottom. Click to select, drag to move, double-click to type.
export default function PortfolioEditor({ files, onClose }) {
  const { p, change } = useProgress();
  const [c, setC] = useState(() => {
    const n = normalize(p.site);
    // a brand-new site starts as a free page; saved ones keep their sections until "Make this page free"
    if (files && !(p.site && p.site.pages)) n.pages = n.pages.map((pg) => toFreePage(pg, files.filter((f) => MEDIA.includes(f.kind)).sort((a, b) => b.created - a.created).map((f) => f.id), n));
    return n;
  });
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  const [device, setDevice] = useState(() => (window.matchMedia(NARROW).matches ? 'phone' : 'desktop'));
  const [tab, setTab] = useState(() => { const v = store.get('pe-tab2', 'edit'); return PHONE_TABS.includes(v) ? v : 'edit'; });
  const [role, setRole] = useState('title');
  const [grid, setGrid] = useState({ on: false, cols: 12 });
  const [busy, setBusy] = useState('');
  const [exp, setExp] = useState(null); // null | 'pick' | 'guide'
  const [pageId, setPageId] = useState(() => c.pages[0].id);
  const [sel, setSel] = useState(null);
  const [item, setItem] = useState(null); // a free element inside the selected section
  const [typeAt, setTypeAt] = useState(0); // Enter: start typing in the selection
  const [ins, setIns] = useState(false);
  const [prev, setPrev] = useState(false);
  const [piece, setPiece] = useState(null);
  const [toast, setToast] = useState(null);
  const [vv, setVv] = useState(null); // { top, h, kb } while a phone keyboard is open
  const [split, setSplit] = useState(() => store.get('pe-split2', {}));
  const [bodyW, setBodyW] = useState(1200);
  const [dragging, setDragging] = useState(false);
  const [link, setLink] = useState(null); // linking a button: { bid, which, step: 'page' | 'el', pageId, ctrl }
  const [tour, setTour] = useState(() => !store.get('pe-tour-done', false));
  const [find, setFind] = useState(false);
  // v4: the drawing tool, snapping, guides and zoom (null = fit the page to the column)
  const [tool, setTool] = useState('select');
  const [snap, setSnapRaw] = useState(() => store.get('pe-snap', true));
  const [guides, setGuidesRaw] = useState(() => store.get('pe-guides', true));
  const setSnap = (v) => { setSnapRaw(v); store.set('pe-snap', v); };
  const setGuides = (v) => { setGuidesRaw(v); store.set('pe-guides', v); };
  const [zoom, setZoom] = useState(null);
  const fresh = useRef(0); // the typeAt of a just-drawn box: its words get selected, so typing replaces them
  const linkRef = useRef(null);
  useEffect(() => { linkRef.current = link; }, [link]);
  const custom = useCustomFonts();
  const frame = useRef(null);
  const box = useRef(null);
  const body = useRef(null);
  const [boxW, setBoxW] = useState(800);
  const view = useRef(null);
  const [viewH, setViewH] = useState(600);
  const { undo, redo } = useHistory(c, setC);
  const media = useMemo(() => (files || []).filter((f) => MEDIA.includes(f.kind)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.created - a.created), [files]);
  const visual = media.filter((f) => f.kind === 'image' || f.kind === 'video');
  // albums act like pieces in galleries and free sections
  const pieces = useMemo(() => [...media, ...(c.albums || []).map((a) => {
    const cov = media.find((f) => f.id === a.cover);
    return { id: a.id, kind: 'album', name: a.name || 'Album', thumbUrl: cov ? cov.thumbUrl : '', created: 0 };
  })], [media, c.albums]);
  const page = c.pages.find((x) => x.id === pageId) || c.pages[0];
  const urls = useObjectUrls(media);

  const set = useCallback((patch) => setC((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })), []);
  const setBg = (patch) => set((x) => ({ bg: { ...x.bg, ...patch } }));
  const setNav = (patch) => set((x) => ({ nav: { ...x.nav, ...patch } }));
  const setType = (patch) => set((x) => ({ type: { ...x.type, [role]: { ...x.type[role], ...patch } } }));
  const setRoleType = (r, patch) => set((x) => ({ type: { ...x.type, [r]: { ...x.type[r], ...patch } } }));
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
  useEffect(() => { store.set('pe-tab2', tab); }, [tab]);
  useEffect(() => { if (!toast) return undefined; const id = setTimeout(() => setToast(null), 6000); return () => clearTimeout(id); }, [toast]);
  const selB = page.blocks.find((b) => b.id === sel) || null;
  useEffect(() => { if (sel && !selB) { setSel(null); setItem(null); } }, [sel, selB]);
  const pick = useCallback((bid, iid) => { setSel(bid || null); setItem(iid || null); if (bid) setTab('edit'); }, []);
  const goPage = (id) => { setPageId(id); setSel(null); setItem(null); };

  // ---- linking a button to a page and an element on it ----
  const homeOf = (bid) => c.pages.find((pg) => pg.blocks.some((b) => b.id === bid));
  const startLink = (which = 0, ctrl = false) => {
    if (!selB || selB.t !== 'links') { setToast({ msg: t('lkPickBtn'), undo: false }); return; }
    setLink({ bid: selB.id, which, step: 'page', ctrl });
  };
  const linkPage = (pid) => { setLink((l) => (l ? { ...l, step: 'el', pageId: pid, ctrl: false } : l)); setPageId(pid); setSel(null); setItem(null); };
  const endLink = (back = true) => {
    const l = linkRef.current; setLink(null);
    const home = l && homeOf(l.bid);
    if (back && home) { setPageId(home.id); setSel(l.bid); setItem(null); setTab('edit'); }
  };
  const finishLink = ({ anchor, name }) => {
    const l = linkRef.current; if (!l || !l.pageId) return;
    if (name) editBlock(name.bid, (b) => (name.iid ? { items: (b.items || []).map((x) => (x.id === name.iid ? { ...x, anchor: name.anchor } : x)) } : { anchor: name.anchor }));
    editBlock(l.bid, (b) => {
      const items = [...(b.items || [])];
      while (items.length <= l.which) items.push({ label: t('peLinkName'), url: '' });
      items[l.which] = { ...items[l.which], page: l.pageId, to: anchor || null };
      return { items };
    });
    const pi = c.pages.findIndex((pg) => pg.id === l.pageId);
    setToast(t('lkDone').replace('{x}', pageLabel(c.pages[pi], pi) + (anchor ? ' #' + anchor : '')));
    endLink(true);
  };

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
      const bd = siteBody(c, items, bgSrc);
      const lb = { up: t('peUp'), down: t('peDown'), dup: t('peDuplicate'), rm: t('delete') };
      for (const k of ['heading', 'text', 'links', 'gallery', 'free', 'spacer', 'divider']) lb[k] = t('peB_' + k);
      for (const k of ['edit', 'link', 'dup', 'fwd', 'back', 'lock', 'rm']) lb['sb_' + k] = t('v4Sb_' + k);
      const msg = { lectorSite: 1, cfg: runtimeCfg(c), css: siteCss(c, custom), fonts: fontsHrefs(c), ui: { edit: !prev, grid: grid.on, cols: grid.cols, page: page.id, sel, item, typeAt, typeAll: !!typeAt && typeAt === fresh.current, lb, menu: !narrow, tool, snap, guides } };
      if (bd !== sent.current.body) { msg.body = bd; sent.current.body = bd; }
      if (c.enter !== sent.current.enter) { msg.replay = true; sent.current.enter = c.enter; }
      w.postMessage(msg, '*');
    });
    return () => cancelAnimationFrame(id);
  }, [c, items, bgSrc, custom, grid, loads, page.id, sel, item, typeAt, prev, narrow, tool, snap, guides]);

  useEffect(() => { const w = frame.current && frame.current.contentWindow; if (w) w.postMessage({ lectorSite: 1, tool }, '*'); }, [tool]);

  // ---- editing actions: from the panels, the keyboard and the preview ----
  const addSection = (kind) => {
    const nbs = sectionBlocks(kind, visual.map((f) => f.id)); if (!nbs.length) return;
    setBlocks(page.id, (bs) => { const n = [...bs]; const i = n.findIndex((b) => b.id === sel); n.splice(i < 0 ? n.length : i + 1, 0, ...nbs); return n; });
    pick(nbs[nbs.length - 1].id, null);
  };
  const freePage = isFreePage(page);
  const canvas = freePage ? page.blocks[0] : null;
  // an element for the page: on a free page onto its canvas, below what is there; elsewhere in a new free section
  const putPiece = (it) => {
    if (canvas) {
      const bottom = Math.max(0, ...(canvas.items || []).map((x) => (x.y || 0) + itemHeight(c, x)));
      const n = { ...it, y: +(bottom + 0.03).toFixed(4) };
      if (canvas.php) n.ph = { x: n.x, y: n.y, w: n.w || 0.4 };
      editBlock(canvas.id, (bb) => ({ items: [...(bb.items || []), n] })); pick(canvas.id, n.id);
      return n;
    }
    const nb = newBlock('free', { items: [{ ...it, y: 0.03 }] });
    setBlocks(page.id, (bs) => { const n = [...bs]; const i = n.findIndex((b) => b.id === sel); n.splice(i < 0 ? n.length : i + 1, 0, nb); return n; });
    pick(nb.id, it.id);
    return it;
  };
  const addPiece = (k) => {
    const it = newItem(k, k === 'text' ? { text: t('v4NewText') } : k === 'btn' ? { text: t('v4NewBtn') } : {}, visual.map((f) => f.id));
    putPiece(it);
    if (k === 'text' || k === 'btn') { const at = Date.now(); fresh.current = at; setTypeAt(at); }
  };
  const makeFree = () => {
    setPages((ps) => ps.map((pg) => (pg.id === page.id ? toFreePage(pg, allIds, c) : pg)));
    setSel(null); setItem(null); setToast(t('v4MadeFree'));
  };
  const copyLayout = () => { if (!canvas) return; editBlock(canvas.id, (bb) => ({ php: undefined, items: (bb.items || []).map((x) => { const n = { ...x }; delete n.ph; return n; }) })); setToast(t('v4Copied')); };
  // drawn in the preview with the Text, Button, Picture or a shape tool
  const drawRef = useRef(null);
  drawRef.current = (m) => {
    const k = m.kind === 'pic' ? 'file' : m.kind;
    const w = m.w ? clamp(m.w, 0.03, 1 - m.x) : 0;
    let it;
    if (String(k).startsWith('shape:')) {
      const sh = k.slice(6);
      it = newShape(sh, { x: m.x, y: m.y, ...(w ? { w, h: shapeLocked(sh) ? w : Math.max(0.01, m.h || w) } : {}) });
    } else {
      it = newItem(k, { x: m.x, y: m.y, ...(w ? { w } : {}) }, visual.map((f) => f.id));
      if (k === 'text') it.text = t('v4NewText');
      if (k === 'btn') it.text = t('v4NewBtn');
      if (k === 'text' && w && m.h > 0.07) it.role = 'h2';
    }
    if (m.ph) it.ph = { x: it.x, y: it.y, w: it.w || 0.4 };
    if (m.bid) { editBlock(m.bid, (bb) => ({ items: [...(bb.items || []), it] })); pick(m.bid, it.id); } else putPiece(it);
    setTool('select');
    if (k === 'text' || k === 'btn') { const at = Date.now(); fresh.current = at; setTypeAt(at); }
  };
  const act = (a, bid = sel, iid = item) => {
    const b = page.blocks.find((x) => x.id === bid); if (!b) return;
    if (iid && b.t === 'free') {
      const its = b.items || [], x = its.find((y) => y.id === iid); if (!x) return;
      const top = Math.max(0, ...its.map((y) => y.z || 0));
      const put = (p) => editBlock(b.id, (bb) => ({ items: (bb.items || []).map((y) => (y.id === iid ? { ...y, ...p } : y)) }));
      if (a === 'rm') { editBlock(b.id, (bb) => ({ items: (bb.items || []).filter((y) => y.id !== iid) })); setItem(null); }
      if (a === 'dup') {
        const n = { ...structuredClone(x), id: uid(), x: Math.min((x.x || 0) + 0.02, 1 - (x.w || 0.4)), y: (x.y || 0) + 0.02 };
        if (n.ph) n.ph = { ...n.ph, y: n.ph.y + 0.02 };
        delete n.anchor; delete n.lock;
        editBlock(b.id, (bb) => ({ items: [...(bb.items || []), n] })); setItem(n.id);
      }
      if (a === 'fwd') put({ z: (x.z || 0) >= top ? top + 1 : (x.z || 0) + 1 });
      if (a === 'back') put({ z: Math.max(0, (x.z || 0) - 1) });
      if (a === 'lock') put({ lock: x.lock ? undefined : true });
      if (a === 'link') reveal(null, 'click');
      return;
    }
    if (a === 'rm') { setBlocks(page.id, (bs) => bs.filter((x) => x.id !== bid)); if (sel === bid) { setSel(null); setItem(null); } }
    if (a === 'dup') { const nb = dupBlock(b); setBlocks(page.id, (bs) => { const n = [...bs]; n.splice(n.findIndex((x) => x.id === bid) + 1, 0, nb); return n; }); pick(nb.id, null); }
    if (a === 'up' || a === 'down') setBlocks(page.id, (bs) => { const n = [...bs]; const i = n.findIndex((x) => x.id === bid), j = i + (a === 'up' ? -1 : 1); if (i < 0 || j < 0 || j >= n.length) return bs; [n[i], n[j]] = [n[j], n[i]]; return n; });
  };
  // PC tools (right-click menu, rename, copy and paste, shapes): pe/usePcTools.js
  const { menuEl, closeMenu, openMenu, keyMenu, ren, startRename, onRename, copy, paste } = usePcTools({ c, page, sel, item, selB, narrow, prev, pieces, frame, act, pick, goPage, editBlock, setBlocks, setPages, setToast, setIns, setPrev, setTypeAt, undo, redo });
  // on the phone view of a free page with its own phone layout, moving changes the phone positions
  const phoneEdit = device === 'phone' && selB && selB.full && selB.php;
  const moveItem = (patch, pos) => editBlock(sel, (bb) => ({ items: (bb.items || []).map((x) => {
    if (x.id !== item) return x;
    if (phoneEdit && pos) { const ph = x.ph || { x: x.x || 0, y: x.y || 0, w: x.w || 0.4 }; return { ...x, ph: { ...ph, ...patch(ph) } }; }
    return { ...x, ...patch(x) };
  }) }));
  // one place for every shortcut; true when the key was used
  const onKey = ({ key, ctrl, shift, alt }) => {
    const k = String(key).toLowerCase();
    if (k === 'control' || k === 'meta') { if (selB && selB.t === 'links' && !link && !prev) startLink(0, true); return false; }
    if (find || tour) return false;
    if (ctrl) {
      if (k === 'k') { setFind(true); return true; }
      if (k === 'z') { if (shift) redo(); else undo(); return true; }
      if (k === 'y') { redo(); return true; }
      if (k === 'd' && sel) { act('dup'); return true; }
      if ((k === 'c' || k === 'x') && sel && !prev) return copy(sel, item, k === 'x');
      if (k === 'v' && !prev) return paste();
      return false;
    }
    if (k === 'escape' && link) { endLink(true); return true; }
    if (k === 'escape' && tool !== 'select') { setTool('select'); return true; }
    if (k === 'escape') { if (ins) setIns(false); else if (prev) setPrev(false); else if (item) setItem(null); else if (sel) setSel(null); else onClose(); return true; }
    // the tools: V select, T text, B button, I picture, H hand
    if (!prev && !alt && TOOL_KEYS[k] && (freePage || k === 'v' || k === 'h')) { setTool(TOOL_KEYS[k]); return true; }
    if (k === 'p') { setPrev((v) => !v); return true; }
    if (!narrow && !prev && (k === 'contextmenu' || (shift && k === 'f10'))) { keyMenu(); return true; }
    if (k === 'f2' && sel && !prev) { startRename(sel, item); return true; }
    if (KIND_KEY[k] && !prev) { addSection(KIND_KEY[k]); return true; }
    if (!sel || prev) return false;
    if (k === 'delete' || k === 'backspace') { act('rm'); return true; }
    if (k === 'enter') { setTypeAt(Date.now()); return true; }
    const free = selB && selB.t === 'free' && item;
    if (free && k.startsWith('arrow')) {
      const st = shift ? 0.05 : 0.005;
      const dx = k === 'arrowleft' ? -st : k === 'arrowright' ? st : 0, dy = k === 'arrowup' ? -st : k === 'arrowdown' ? st : 0;
      moveItem((x) => ({ x: +clamp((x.x || 0) + dx, 0, 1 - (x.w || 0.4)).toFixed(4), y: +Math.max(0, (x.y || 0) + dy).toFixed(4) }), true);
      return true;
    }
    if (free && '[]{}'.includes(k)) {
      const top = Math.max(0, ...(selB.items || []).map((y) => y.z || 0));
      moveItem((x) => ({ z: k === '{' ? 0 : k === '}' ? top + 1 : Math.max(0, (x.z || 0) + (k === ']' ? 1 : -1)) }));
      return true;
    }
    if (k === 'arrowup' || k === 'arrowdown') {
      if (alt) { act(k === 'arrowup' ? 'up' : 'down'); return true; }
      const i = page.blocks.findIndex((b) => b.id === sel), j = clamp(i + (k === 'arrowup' ? -1 : 1), 0, page.blocks.length - 1);
      pick(page.blocks[j].id, null); return true;
    }
    return false;
  };
  // an element clicked in the preview becomes the link's target (named from its words if it has no name)
  const pickTarget = useRef(null);
  pickTarget.current = (bid, iid) => {
    const l = linkRef.current; const pg = l && c.pages.find((x) => x.id === l.pageId); if (!pg) return;
    const all = targetsOf(pg), tg = all.find((x) => x.bid === bid && (x.iid || null) === (iid || null)) || all.find((x) => x.bid === bid);
    if (!tg) return;
    if (tg.anchor) finishLink({ anchor: tg.anchor });
    else { const taken = all.map((x) => x.anchor).filter(Boolean); let a = slugify(tg.label).split('-').slice(0, 3).join('-') || tg.kind, n = 2; const b0 = a; while (taken.includes(a)) a = b0 + '-' + n++; finishLink({ anchor: a, name: { bid: tg.bid, iid: tg.iid, anchor: a } }); }
  };
  const keyRef = useRef(onKey);
  useEffect(() => { keyRef.current = onKey; });
  const actRef = useRef(act);
  useEffect(() => { actRef.current = act; });

  const menuRef = useRef(openMenu);
  useEffect(() => { menuRef.current = openMenu; });

  // actions from inside the preview
  const ids = useRef(allIds);
  useEffect(() => { ids.current = allIds; }, [allIds]);
  useEffect(() => {
    const on = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = e.data; if (!m || !m.lectorSiteEd) return;
      const a = m.lectorSiteEd;
      if (a === 'page') { setPageId(m.id); return; }
      if (a === 'key') { keyRef.current(m); return; }
      if (a === 'menu') {
        if (m.bid) pick(m.bid, m.iid); else { setSel(null); setItem(null); }
        const r = frame.current.getBoundingClientRect(), s = r.width / (frame.current.offsetWidth || 1);
        menuRef.current(m.bid ? { bid: m.bid, iid: m.iid } : {}, r.left + m.x * s, r.top + m.y * s);
        return;
      }
      if (a === 'pick') {
        closeMenu();
        const l = linkRef.current;
        if (l && l.step === 'el' && m.bid) { pickTarget.current(m.bid, m.iid); return; }
        pick(m.bid, m.iid); return;
      }
      if (a === 'reorder') {
        setPages((ps) => ps.map((pg) => {
          const f = pg.blocks.find((b) => b.id === m.bid); if (!f) return pg;
          const n = pg.blocks.filter((b) => b.id !== m.bid); const i = m.before ? n.findIndex((b) => b.id === m.before) : n.length;
          n.splice(i < 0 ? n.length : i, 0, f); return { ...pg, blocks: n };
        }));
        return;
      }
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
      if (a === 'draw') { drawRef.current(m); return; }
      if (a === 'item') { actRef.current(m.act, m.bid, m.id); return; }
      if (a === 'phoneinit') {
        editBlock(m.bid, (b) => ({ php: true, items: (b.items || []).map((x) => { const q = (m.items || []).find((y) => y.id === x.id); return q ? { ...x, ph: { ...(x.ph || {}), x: q.x, y: q.y, w: q.w } } : x; }) }));
        return;
      }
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
          const moved = (it) => {
            if (m.ph) return { ...it, ph: { ...(it.ph || {}), x: m.x, y: m.y, w: m.w, ...(m.fz ? { size: m.fz } : {}) } };
            return { ...it, x: m.x, y: m.y, w: m.w, ...(m.h != null ? { h: m.h } : {}), ...(m.fz ? { s: { ...(it.s || {}), size: m.fz } } : {}) };
          };
          if (b && b.t === 'free') return { ...x, pages: x.pages.map((pg) => ({ ...pg, blocks: pg.blocks.map((y) => (y.id === m.bid ? { ...y, items: y.items.map((it) => (it.id === m.id ? moved(it) : it)) } : y)) })) };
          return { ...x, cards: { ...(x.cards || {}), [m.id]: { ...((x.cards || {})[m.id] || {}), x: m.x, y: m.y, w: m.w } } };
        });
      }
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [setPages, editBlock, pick, closeMenu]);

  // sizes: the preview box, the whole body, and narrow (phone) mode
  useEffect(() => {
    const el = box.current, bd = body.current; if (!el || !bd) return undefined;
    const vw = view.current;
    const ro = new ResizeObserver(() => { setBoxW(el.clientWidth); setBodyW(bd.clientWidth); setViewH(vw.clientHeight); });
    ro.observe(el); ro.observe(bd); ro.observe(vw); setBoxW(el.clientWidth); setBodyW(bd.clientWidth); setViewH(vw.clientHeight);
    return () => ro.disconnect();
  }, [narrow]); // the wide and narrow layouts mount their own preview box
  useEffect(() => {
    const mq = window.matchMedia(NARROW);
    const on = () => { setNarrow(mq.matches); if (mq.matches) setDevice('phone'); };
    mq.addEventListener('change', on); return () => mq.removeEventListener('change', on);
  }, []);
  // phone keyboard: keep the editor inside the visible area and the field in view
  useEffect(() => {
    const v = window.visualViewport; if (!v) return undefined;
    const on = () => {
      const kb = window.innerHeight - v.height;
      setVv(kb > 120 ? { top: v.offsetTop, h: v.height, kb } : null);
    };
    v.addEventListener('resize', on); v.addEventListener('scroll', on); on();
    return () => { v.removeEventListener('resize', on); v.removeEventListener('scroll', on); };
  }, []);
  useEffect(() => {
    if (!vv) return undefined;
    const el = document.activeElement;
    if (!el || !el.closest || !el.closest('.pe-panel')) return undefined;
    const id = setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 60);
    return () => clearTimeout(id);
  }, [vv]);
  useEffect(() => {
    const k = (e) => {
      if (exp || !e.target.closest) return;
      if (e.target.closest('input,textarea,select,[contenteditable="true"]')) return;
      const ctl = e.target.closest('button,summary,a,[role="slider"],[role="separator"]');
      const mod = e.ctrlKey || e.metaKey;
      if (ctl && !mod && !['Delete', 'Escape', 'F2', 'F10', 'ContextMenu'].includes(e.key)) return;
      if (keyRef.current({ key: e.key, ctrl: mod, shift: e.shiftKey, alt: e.altKey })) e.preventDefault();
    };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [exp]);
  useEffect(() => {
    const up = (e) => { if ((e.key === 'Control' || e.key === 'Meta') && linkRef.current && linkRef.current.ctrl && linkRef.current.step === 'page') setTimeout(() => { const l = linkRef.current; if (l && l.ctrl && l.step === 'page') setLink(null); }, 250); };
    window.addEventListener('keyup', up); return () => window.removeEventListener('keyup', up);
  }, []);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);

  // ---- the split between the panel and the preview (the panel is on the right on wide screens) ----
  const layW = narrow ? 0 : 248, divW = narrow ? 20 : 12;
  const minEd = narrow ? 132 : 280, maxEd = Math.max(minEd, bodyW - layW - divW - (narrow ? 104 : 360));
  const want = narrow ? (split.n != null ? split.n : 0.56) * bodyW : (split.d != null ? split.d : 320);
  const edW = Math.round(clamp(want, minEd, maxEd));
  const saveSplit = (w) => setSplit((s) => { const n = narrow ? { ...s, n: w / Math.max(1, bodyW) } : { ...s, d: w }; store.set('pe-split2', n); return n; });
  const divDown = (e) => {
    e.preventDefault();
    const el = e.currentTarget; el.setPointerCapture(e.pointerId); setDragging(true);
    const r = body.current.getBoundingClientRect();
    const move = (ev) => saveSplit(clamp(narrow ? ev.clientX - r.left - divW / 2 : r.right - ev.clientX - divW / 2, minEd, maxEd));
    const up = () => { setDragging(false); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  const divKey = (e) => {
    const d = (e.key === 'ArrowLeft' ? -24 : e.key === 'ArrowRight' ? 24 : 0) * (narrow ? 1 : -1);
    if (d) { e.preventDefault(); saveSplit(clamp(edW + d, minEd, maxEd)); }
  };
  // double tap swaps between a wide panel and a wide preview
  const divSwap = () => saveSplit(edW > (minEd + maxEd) / 2 ? minEd : maxEd);

  const W = DEVICES[device] || 1280;
  const fitK = Math.min(1, (boxW - (narrow ? 8 : prev ? 44 : 94)) / W);
  const k = zoom || fitK;
  // the preview always fills the column's height, so no empty strip is left below it
  const H = Math.max(device === 'phone' ? 844 : 720, Math.round((viewH - (narrow ? 16 : 26)) / k));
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

  // pages
  const addPage = () => { const pg = newPage(t('peNewPage') + ' ' + (c.pages.length + 1)); setPages((ps) => [...ps, pg]); goPage(pg.id); };
  const pageOps = {
    add: addPage,
    rename: (v) => setPages((ps) => ps.map((x) => (x.id === page.id ? { ...x, name: v } : x))),
    dup: () => { const pg = { ...structuredClone(page), id: uid(), name: page.name + ' 2' }; pg.blocks = pg.blocks.map(dupBlock); setPages((ps) => { const i = ps.findIndex((x) => x.id === page.id); const n = [...ps]; n.splice(i + 1, 0, pg); return n; }); goPage(pg.id); },
    del: () => { if (c.pages.length < 2) return; const i = c.pages.findIndex((x) => x.id === page.id); setPages((ps) => ps.filter((x) => x.id !== page.id)); goPage(c.pages[i ? i - 1 : 1].id); },
    move: (dir) => setPages((ps) => { const n = [...ps]; const i = n.findIndex((x) => x.id === page.id), j = i + dir; if (j < 0 || j >= n.length) return ps; [n[i], n[j]] = [n[j], n[i]]; return n; })
  };
  const applyTemplate = (id) => {
    const name = plainOf(c.title) || page.name;
    setBlocks(page.id, toFreePage({ ...page, blocks: templateBlocks(id, visual.map((f) => f.id), name) }, allIds, c).blocks);
    setSel(null); setItem(null); setToast(t('peTplDone'));
  };

  // quick style tools
  const fromWork = async () => {
    setBusy('pal');
    try {
      const src = visual.map((f) => f.thumbUrl).filter(Boolean);
      const L = (h) => { const n = parseInt(String(h).slice(1, 7), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
      const pal = paletteFrom(await bucketsOfImages(src), L(c.bg.c1) < 0.5);
      if (pal) set((x) => ({ bg: { ...x.bg, type: x.bg.type === 'image' || x.bg.type === 'video' ? x.bg.type : 'solid', c1: pal.bg }, text: pal.text, muted: pal.muted, accent: pal.accent, card: pal.card }));
    } finally { setBusy(''); }
  };
  const pairOn = (pr) => c.type.title.font === pr[0] && c.type.body.font === pr[1];
  const applyPair = (pr) => set((x) => { const type = { ...x.type }; for (const r of ROLES) type[r] = { ...type[r], font: r === 'title' ? pr[0] : pr[1] }; return { type }; });
  // font samples for the pair list (letters only, small)
  useEffect(() => {
    if (tab !== 'style' || document.getElementById('pe-pairs')) return;
    const fams = [...new Set(PAIRS.flat())].map((id) => fontInfo(id)).filter((f) => f.g).map((f) => 'family=' + f.g.split(':')[0]);
    const l = document.createElement('link'); l.id = 'pe-pairs'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + fams.join('&') + '&display=swap&text=' + encodeURIComponent('AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz+ ()');
    document.head.appendChild(l);
  }, [tab]);
  const corner = c.radius === 0 ? 'none' : c.radius >= 24 ? 'round' : c.radius >= 6 && c.radius <= 16 ? 'soft' : '';
  const spacing = Object.keys(SPACINGS).find((s) => SPACINGS[s].gap === c.gap && SPACINGS[s].pad === c.pad) || '';
  const width = Object.keys(WIDTHS).find((s) => WIDTHS[s] === c.maxw) || '';

  const ty = c.type[role];
  const fi = fontInfo(ty.font, custom);
  const palette = [c.text, c.muted, c.accent, c.card, c.bg.c1, c.bg.c2, '#ffffff', '#000000', '#ef4444', '#22d3ee'];
  const sample = { title: plainOf(c.title) || 'Portfolio', tagline: plainOf(c.tagline) || 'Tagline', body: 'The quick brown fox jumps over the lazy dog.', caption: 'Night drive — final cut', button: 'Instagram' }[role];
  const pf = visual.find((f) => f.id === piece) || visual[0];
  const pc = pf ? (c.cards || {})[pf.id] || {} : {};

  // nothing selected: this page, the theme and the site's own details
  const pageTab = () => (
    <>
      <div className="v4-page">
        <h3 className="v4-sh">{t('v4ThisPage')}</h3>
        <p className="v4-none"><b>{t('v4Nothing')}</b> {t(!freePage ? 'peIPick' : narrow ? 'v4NothingHintPh' : 'v4NothingHint')}</p>
        {!freePage && <button className="pe-wide" onClick={makeFree}>{t('v4MakeFree')}</button>}
      </div>
      <div className="pe-group" data-find="theme">
        <p className="pe-h">{t('peTheme')}</p>
        <div className="v4-dots" role="group" aria-label={t('peTheme')}>
          {PRESETS.map((pr) => { const x = presetCfg(pr.id); return <button key={pr.id} className={'pe-qdot' + (c.preset === pr.id ? ' on' : '')} style={{ background: bgOf(x.bg) }} aria-pressed={c.preset === pr.id} aria-label={t('qbTheme') + ': ' + pr.name} title={pr.name} onClick={() => setC((cur) => applyPreset(cur, pr.id))}><i style={{ background: x.accent }} /></button>; })}
        </div>
      </div>
      <More title={t('peSiteDetails')} find="site">
        <TextField label={t('peSiteName')} value={c.title} onChange={(v) => set({ title: v })} />
        <TextField label={t('peDesc')} value={c.tagline} onChange={(v) => set({ tagline: v })} area rows={2} />
        <Field label={t('peUrl')}><input className="input" value={c.url || ''} placeholder="https://your-name.netlify.app" onChange={(e) => set({ url: e.target.value.trim() })} /></Field>
        <p className="pe-hint">{t('peUrlHint')}</p>
      </More>
      <More title={t('peNav')} find="nav">
        <Toggle label={t('peNavOn')} value={c.nav.on} onChange={(v) => setNav({ on: v })} />
        {c.nav.on && <>
          <Pick label={t('peNavStyle')} value={c.nav.style} items={NAVS} onChange={(v) => setNav({ style: v })} names={(v) => t('peN_' + v)} />
          {c.nav.style !== 'center' && <Toggle label={t('peLogo')} value={c.nav.logo} onChange={(v) => setNav({ logo: v })} />}
          <Toggle label={t('peSticky')} value={c.nav.sticky} onChange={(v) => setNav({ sticky: v })} />
          <Pick label={t('peNavWidth')} value={c.nav.full === false ? 'page' : 'full'} items={['full', 'page']} onChange={(v) => setNav({ full: v === 'full' })} names={(v) => t('peNW_' + v)} />
        </>}
        {c.pages.length < 2 && <p className="pe-hint">{t('peNavHint')}</p>}
      </More>
      {!narrow && <>
        <p className="pe-h v4-site">{t('v4WholeSite')}</p>
        <More title={t('peTabStyle')} find="style-all">{style}</More>
        <More title={t('peTabLayout')} find="layout-all">{layout}</More>
        <More title={t('peTabMedia')} find="media-all">{mediaTab}</More>
      </>}
    </>
  );
  const selX = selB && selB.t === 'free' && item ? (selB.items || []).find((y) => y.id === item) : null;
  const editTab = () => (selX
    ? <ItemPanel key={selX.id} c={c} b={selB} x={selX} page={page} device={device} editBlock={editBlock} act={(a) => act(a)} custom={custom} palette={palette} media={visual} onCopyLayout={copyLayout} />
    : selB
    ? <Inspector key={selB.id + (item || '')} c={c} b={selB} itemId={item} editBlock={editBlock} setType={setRoleType} act={(a) => act(a)} custom={custom} palette={palette} media={pieces} cards={c.cards} setCard={setCard} layout={c.layout} onLink={(i) => startLink(i)} />
    : pageTab());
  const layers = <Layers c={c} page={page} picking={!!(link && link.step === 'page')} setPageId={link && link.step === 'page' ? linkPage : goPage} pageOps={pageOps} onBlocks={(fn) => setBlocks(page.id, fn)} sel={sel} item={item} pick={pick} media={pieces}
    onMenu={narrow ? null : (e, at) => { if (at.bid) pick(at.bid, at.iid); openMenu(at, e.clientX, e.clientY); }} ren={ren} onRename={onRename} />;

  const style = (
    <>
      <div className="pe-group" data-find="themes">
        <p className="pe-h">{t('peTheme')}</p>
        <div className="pe-presets">
          {PRESETS.map((pr) => {
            const x = presetCfg(pr.id);
            const f = fontInfo(x.type.title.font);
            return (
              <button key={pr.id} className={'pe-preset' + (c.preset === pr.id ? ' on' : '')} onClick={() => setC((cur) => applyPreset(cur, pr.id))} style={{ background: bgOf(x.bg), color: x.text }} title={pr.name} aria-label={pr.name} aria-pressed={c.preset === pr.id}>
                <b style={{ fontFamily: f.css, fontWeight: x.type.title.weight, fontStyle: x.type.title.italic ? 'italic' : undefined, fontStretch: x.type.title.width + '%' }}>Aa</b><i style={{ background: x.accent }} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="pe-group" data-find="colours">
        <p className="pe-h">{t('peColours')}</p>
        <ColorField label={t('pePageC')} value={c.bg.c1} onChange={(v) => setBg({ c1: v })} swatches={palette} />
        <ColorField label={t('peTextC')} value={c.text} onChange={(v) => set({ text: v })} swatches={palette} />
        <ColorField label={t('peMuted')} value={c.muted} onChange={(v) => set({ muted: v })} swatches={palette} />
        <ColorField label={t('peAccent')} value={c.accent} onChange={(v) => set({ accent: v })} swatches={palette} />
        <ColorField label={t('peCardFill')} value={c.card} onChange={(v) => set({ card: v })} swatches={palette} />
        <button className="pe-wide" onClick={fromWork} disabled={!visual.length || busy === 'pal'}>{busy === 'pal' ? t('peFromWorkBusy') : t('peFromWork')}</button>
        {!visual.length && <p className="pe-hint">{t('peNoPictures')}</p>}
      </div>
      <div className="pe-group" data-find="pairs">
        <p className="pe-h">{t('pePair')}</p>
        <div className="pe-pairs">
          {PAIRS.map((pr) => {
            const a = fontInfo(pr[0]), b = fontInfo(pr[1]);
            return <button key={pr.join()} className={pairOn(pr) ? 'on' : ''} aria-pressed={pairOn(pr)} onClick={() => applyPair(pr)}><b style={{ fontFamily: a.css }}>{a.name.replace(/ \(.*\)/, '')}</b><span style={{ fontFamily: b.css }}>{pr[0] === pr[1] ? '' : '+ ' + b.name.replace(/ \(.*\)/, '')}</span></button>;
          })}
        </div>
        <Pick label={t('peTextSize')} value={c.tsize || 'M'} items={Object.keys(TSIZES)} names={(v) => v} onChange={(v) => set((x) => setTextSize(x, v))} />
        <Pick label={t('peCorners')} value={corner} items={['none', 'soft', 'round']} names={(v) => t('peC_' + v)} onChange={(v) => set({ radius: { none: 0, soft: 13, round: 28 }[v] })} />
        <Pick label={t('peShadow')} value={c.shadow} items={SHADOWS} onChange={(v) => set({ shadow: v })} />
      </div>
      <More title={t('peFineType')} find="fine">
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
        <Pick label={t('peCase')} value={ty.case} items={CASES} onChange={(v) => setType({ case: v })} names={(v) => ({ none: 'Aa', uppercase: 'AA', lowercase: 'aa', capitalize: 'Ab' }[v])} />
        {fi.ital && <Toggle label={t('peItalic')} value={ty.italic} onChange={(v) => setType({ italic: v })} />}
        <ColorField label={t('peTypeColour')} value={ty.color} onChange={(v) => setType({ color: v })} swatches={palette} auto />
        <button className="btn sm ghost" onClick={() => set((x) => { const next = { ...x.type }; for (const r of ROLES) next[r] = { ...next[r], font: ty.font }; return { type: next }; })}>{t('peFontAll')}</button>
      </More>
      <More title={t('peBackground')} find="bg">
        <Seg value={c.bg.type} items={BGS} onChange={(v) => setBg({ type: v })} label={t('peBackground')} />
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
            <Pick label={t('peFit')} value={c.bg.fit} items={c.bg.type === 'image' ? ['cover', 'contain', 'tile'] : ['cover', 'contain']} onChange={(v) => setBg({ fit: v })} />
            <ColorField label={t('peOverlay')} value={c.bg.overlay} onChange={(v) => setBg({ overlay: v })} swatches={palette} />
            <Range label={t('peDim')} value={c.bg.dim} min={0} max={1} step={0.05} onChange={(v) => setBg({ dim: v })} />
            <Range label={t('peBlur')} value={c.bg.blur} min={0} max={30} onChange={(v) => setBg({ blur: v })} unit="px" />
          </>
        )}
      </More>
      <More title={t('peCardsMore')} find="cards">
        <Range label={t('peRadius')} value={c.radius} min={0} max={48} onChange={(v) => set({ radius: v })} unit="px" />
        <Range label={t('peBorderW')} value={c.bw} min={0} max={8} onChange={(v) => set({ bw: v })} unit="px" />
        {c.bw > 0 && (
          <>
            <Toggle label={t('peBorderGrad')} value={c.bgrad} onChange={(v) => set({ bgrad: v })} />
            {!c.bgrad && <Pick label={t('peBorderStyle')} value={c.bstyle} items={BSTYLES} onChange={(v) => set({ bstyle: v })} />}
            <ColorField label={c.bgrad ? t('peFrom') : t('peBorderC')} value={c.bcol} onChange={(v) => set({ bcol: v })} swatches={palette} auto />
            {c.bgrad && <><ColorField label={t('peTo')} value={c.bc2} onChange={(v) => set({ bc2: v })} swatches={palette} /><Range label={t('peAngle')} value={c.bang} min={0} max={360} unit="°" onChange={(v) => set({ bang: v })} /></>}
          </>
        )}
        <Range label={t('pePadding')} value={c.cpad} min={4} max={34} onChange={(v) => set({ cpad: v })} unit="px" />
      </More>
    </>
  );

  const layout = (
    <>
      <div className="pe-group" data-find="layout">
        <p className="pe-h">{t('peLayout')}</p>
        <div className="pe-layouts">
          {LAYOUTS.map((v) => <button key={v} className={'pe-lay' + (c.layout === v ? ' on' : '')} aria-pressed={c.layout === v} onClick={() => set({ layout: v })}><Mini rects={LAY_ICON[v]} /><span>{t('pe_' + v)}</span></button>)}
        </div>
        <p className="pe-hint">{t('peLayHint_' + c.layout)}</p>
        <Pick label={t('peCols')} value={String(c.cols)} items={['1', '2', '3', '4', '5', '6']} names={(v) => v} onChange={(v) => set({ cols: +v })} />
        <Pick label={t('peSpacing')} value={spacing} items={Object.keys(SPACINGS)} names={(v) => t('peSp_' + v)} onChange={(v) => set(SPACINGS[v])} />
        <Pick label={t('peAlign')} value={c.align} items={['left', 'center', 'right']} onChange={(v) => set({ align: v })} />
        <Pick label={t('pePageW')} value={width} items={Object.keys(WIDTHS)} names={(v) => t('peWd_' + v)} onChange={(v) => set({ maxw: WIDTHS[v] })} />
        <Toggle label={t('peGridShow')} value={grid.on} onChange={(v) => setGrid((g) => ({ ...g, on: v }))} />
        {grid.on && <Range label={t('peGridCols')} value={grid.cols} min={2} max={24} onChange={(v) => setGrid((g) => ({ ...g, cols: v }))} />}
      </div>
      <More title={t('peExact')} find="spacing">
        <Range label={t('peGap')} value={c.gap} min={0} max={89} onChange={(v) => set({ gap: v })} unit="px" />
        <Range label={t('peMaxW')} value={c.maxw} min={720} max={2200} step={10} onChange={(v) => set({ maxw: v })} unit="px" />
        <Range label={t('peSidePad')} value={c.pad} min={12} max={160} onChange={(v) => set({ pad: v })} unit="px" />
        <Range label={t('pePadding')} value={c.cpad} min={4} max={34} onChange={(v) => set({ cpad: v })} unit="px" />
      </More>
      <More title={t('peMotion')} find="motion">
        <Pick label={t('peEnter')} value={c.enter} items={ENTERS} onChange={(v) => set({ enter: v })} />
        <Pick label={t('peHover')} value={c.hover} items={HOVERS} onChange={(v) => set({ hover: v })} />
        <Pick label={t('peClick')} value={c.click} items={CLICKS} onChange={(v) => set({ click: v })} />
        <Range label={t('peSpeed')} value={c.speed} min={0.5} max={2} step={0.1} onChange={(v) => set({ speed: v })} unit="×" />
        <Range label={t('peParallax')} value={c.parallax} min={0} max={1} step={0.05} onChange={(v) => set({ parallax: v })} />
        <Toggle label={t('peLightbox')} value={c.lightbox} onChange={(v) => set({ lightbox: v })} />
      </More>
    </>
  );

  const focusDrag = (e) => {
    if (!pf) return;
    e.preventDefault();
    const el = e.currentTarget; el.setPointerCapture(e.pointerId);
    const at = (ev) => { const r = el.getBoundingClientRect(); setCard(pf.id, { fx: Math.round(clamp((ev.clientX - r.left) / r.width, 0, 1) * 100), fy: Math.round(clamp((ev.clientY - r.top) / r.height, 0, 1) * 100) }); };
    at(e);
    const up = () => { el.removeEventListener('pointermove', at); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
    el.addEventListener('pointermove', at); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  };
  const mediaTab = (
    <>
      <div className="pe-group" data-find="crop">
        <p className="pe-h">{t('pePickPiece')}</p>
        {visual.length ? <div className="pe-bgpick">
          {visual.map((f) => <button key={f.id} className={pf && pf.id === f.id ? 'on' : ''} aria-pressed={!!(pf && pf.id === f.id)} onClick={() => setPiece(f.id)} title={f.name}>{f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} /> : f.name}</button>)}
        </div> : <p className="pe-hint">{t('peNoPictures')}</p>}
        {pf && <>
          <div className="pe-crop" onPointerDown={focusDrag} role="slider" tabIndex={0} aria-label={t('peFocusHint')} aria-valuetext={(pc.fx != null ? pc.fx : 50) + '% ' + (pc.fy != null ? pc.fy : 50) + '%'}
            onKeyDown={(e) => { const d = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key]; if (d) { e.preventDefault(); setCard(pf.id, { fx: clamp((pc.fx != null ? pc.fx : 50) + d[0], 0, 100), fy: clamp((pc.fy != null ? pc.fy : 50) + d[1], 0, 100) }); } }}>
            {pf.thumbUrl && <img src={pf.thumbUrl} alt="" draggable="false" />}
            <i style={{ left: (pc.fx != null ? pc.fx : 50) + '%', top: (pc.fy != null ? pc.fy : 50) + '%' }} />
          </div>
          <p className="pe-hint">{t('peFocusHint')}</p>
          <Range label={t('peZoom')} value={pc.zoom || 1} min={1} max={3} step={0.05} onChange={(v) => setCard(pf.id, { zoom: v === 1 ? null : v })} unit="×" />
          <Pick label={t('peFit')} value={pc.fit || ''} items={['', 'cover', 'contain']} names={(v) => (v === 'cover' ? t('peFitFill') : v === 'contain' ? t('peFitWhole') : t('peAuto'))} onChange={(v) => setCard(pf.id, { fit: v || null })} />
          <Pick label={t('peCardSize')} value={pc.span || '11'} items={SPANS} names={(v) => SPAN_NAME[v]} onChange={(v) => setCard(pf.id, { span: v })} />
          <TextField label={t('peCardName')} value={pc.name || ''} placeholder={pf.name} onChange={(v) => setCard(pf.id, { name: v })} />
          <button className="pe-wide" onClick={() => setCard(pf.id, { fx: null, fy: null, zoom: null, fit: null })}>{t('peResetCrop')}</button>
        </>}
      </div>
      <div className="pe-group">
        <p className="pe-h">{t('peAllPiecesSet')}</p>
        <Pick label={t('peShape')} value={c.ratio} items={RATIOS} names={ratioName} onChange={(v) => set({ ratio: v })} />
        <Pick label={t('peFit')} value={c.fit} items={['cover', 'contain']} names={(v) => (v === 'cover' ? t('peFitFill') : t('peFitWhole'))} onChange={(v) => set({ fit: v })} />
        <Toggle label={t('peCaptions')} value={c.captions} onChange={(v) => set({ captions: v })} />
        <Toggle label={t('peMeta')} value={c.meta} onChange={(v) => set({ meta: v })} />
        {(c.captions || c.meta) && <Pick label={t('peCapPos')} value={c.capPos} items={['below', 'overlay', 'hover']} onChange={(v) => set({ capPos: v })} />}
        <Pick label={t('peVideo')} value={c.video} items={['hover', 'auto', 'controls']} names={(v) => t('peV_' + v)} onChange={(v) => set({ video: v })} />
        <Pick label={t('peAudio')} value={c.audio} items={['hover', 'native']} names={(v) => t('peA_' + v)} onChange={(v) => set({ audio: v })} />
      </div>
      <More find="albums" title={t('peAlbums') + ((c.albums || []).length ? ' · ' + c.albums.length : '')}>
        <Albums albums={c.albums || []} onChange={(albums) => set({ albums })} media={media} />
      </More>
    </>
  );

  // ---- Find anything: go to a setting, a page or a named element ----
  function reveal(tb, id) {
    // on a computer every site-wide setting lives in the panel shown when nothing is selected
    if (tb && !narrow) { setTab('edit'); setSel(null); setItem(null); } else if (tb) setTab(tb);
    setTimeout(() => {
      const el = document.querySelector('.pe [data-find="' + id + '"]'); if (!el) return;
      for (let p = el; p; p = p.parentElement && p.parentElement.closest('details')) if (p.tagName === 'DETAILS') p.open = true;
      if (el.tagName === 'DETAILS') el.open = true;
      el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.classList.remove('pe-flash'); void el.offsetWidth; el.classList.add('pe-flash');
      const f = el.matches('button,input,select,summary') ? el : el.querySelector('summary,button,input,select'); if (f) f.focus({ preventScroll: true });
    }, 90);
  }
  const W_ = (k) => t('fdw_' + k);
  const commands = [
    { id: 'pageC', label: t('fd_pageC'), where: W_('qb') + ' › ' + t('qbPage'), words: 'background colour color bg farba pozadie', swatch: c.bg.c1, run: () => reveal(null, 'pageC') },
    { id: 'textC', label: t('fd_textC'), where: W_('qb') + ' › ' + t('qbText'), words: 'font colour color farba pisma', swatch: c.text, run: () => reveal(null, 'textC') },
    { id: 'accent', label: t('fd_accent'), where: W_('qb') + ' › ' + t('qbAccent'), words: 'highlight colour color farba', swatch: c.accent, run: () => reveal(null, 'accent') },
    { id: 'theme', label: t('fd_theme'), where: W_('style'), words: 'preset look colours tema vzhlad', glyph: '◐', run: () => reveal('style', 'themes') },
    { id: 'font', label: t('fd_font'), where: W_('qb'), words: 'typeface type pismo', glyph: 'Aa', run: () => reveal(null, 'font') },
    { id: 'size', label: t('fd_size'), where: W_('qb'), words: 'bigger smaller text size velkost', glyph: 'XL', run: () => reveal(null, 'size') },
    { id: 'pairs', label: t('fd_pairs'), where: W_('style'), words: 'fonts heading body pismo', glyph: 'Aa', run: () => reveal('style', 'pairs') },
    { id: 'fine', label: t('fd_fine'), where: W_('style'), words: 'weight tracking leading line height spacing letter', glyph: 'Aa', run: () => reveal('style', 'fine') },
    { id: 'bg', label: t('fd_bgPic'), where: W_('style'), words: 'background image picture video gradient pozadie obrazok', glyph: '▧', run: () => reveal('style', 'bg') },
    { id: 'fromWork', label: t('fd_fromWork'), where: W_('style'), words: 'palette colours automatic farby', glyph: '◐', run: () => reveal('style', 'colours') },
    { id: 'cards', label: t('fd_cards'), where: W_('style'), words: 'radius corners border shadow rohy okraj tien', glyph: '▢', run: () => reveal('style', 'cards') },
    { id: 'layout', label: t('fd_layout'), where: W_('layout'), words: 'grid masonry columns bento rozlozenie stlpce', glyph: '▦', run: () => reveal('layout', 'layout') },
    { id: 'spacing', label: t('fd_spacing'), where: W_('layout'), words: 'gap padding width margin medzery sirka', glyph: '↔', run: () => reveal('layout', 'spacing') },
    { id: 'motion', label: t('fd_motion'), where: W_('layout'), words: 'animation hover parallax pohyb animacia', glyph: '↝', run: () => reveal('layout', 'motion') },
    { id: 'crop', label: t('fd_crop'), where: W_('media'), words: 'crop focus zoom picture orez', glyph: '⌗', run: () => reveal('media', 'crop') },
    { id: 'albums', label: t('fd_albums'), where: W_('media'), words: 'music tracks audio hudba', glyph: '♪', run: () => reveal('media', 'albums') },
    { id: 'nav', label: t('fd_nav'), where: W_('edit'), words: 'menu navigation header', glyph: '≡', run: () => { setSel(null); setItem(null); reveal('edit', 'nav'); } },
    { id: 'site', label: t('fd_site'), where: W_('edit'), words: 'title name url address seo', glyph: '⌂', run: () => { setSel(null); setItem(null); reveal('edit', 'site'); } },
    { id: 'link', label: t('fd_link'), where: W_('qb') + ' › ' + t('qbLink'), words: 'button anchor page href odkaz tlacidlo', glyph: '#', run: () => startLink(0) },
    { id: 'addPage', label: t('fd_addPage'), where: W_('top'), words: 'new page stranka', glyph: '+', run: addPage },
    { id: 'addSec', label: t('fd_addSec'), where: W_('top') + ' › ' + t('peInsert'), words: 'insert block section heading text gallery pridat', glyph: '+', run: () => setIns(true) },
    { id: 'export', label: t('fd_export'), where: W_('top'), words: 'download save publish zip html', glyph: '↓', run: () => setExp('pick') },
    { id: 'preview', label: t('fd_preview'), where: W_('top') + ' (P)', words: 'view look nahlad', glyph: '◉', run: () => setPrev(true) },
    { id: 'tour', label: t('fd_tour'), where: t('help'), words: 'help tutorial guide pomoc navod', glyph: '?', run: () => setTour(true) }
  ];
  const places = c.pages.flatMap((pg, i) => [
    { id: 'pg-' + pg.id, kind: 'page', label: pageLabel(pg, i), where: t('fdPages'), run: () => goPage(pg.id) },
    ...targetsOf(pg).filter((x) => x.anchor).map((x) => ({ id: 'el-' + x.bid + (x.iid || ''), kind: x.kind, anchor: x.anchor, label: '#' + x.anchor, where: pageLabel(pg, i) + (x.label ? ' › ' + x.label : ''), run: () => { setPageId(pg.id); pick(x.bid, x.iid); } }))
  ]);

  const typing = !!(vv && narrow);
  const peStyle = vv ? { top: vv.top, height: vv.h, bottom: 'auto' } : undefined;
  const panel = (id) => (id === 'layers' ? layers : id === 'edit' ? editTab() : id === 'style' ? style : id === 'layout' ? layout : mediaTab);
  const tabName = (id) => t('peTab' + id[0].toUpperCase() + id.slice(1));
  const divider = <div className="pe-div" role="separator" aria-orientation="vertical" aria-label={t('peDivider')} aria-valuenow={Math.round((edW / Math.max(1, bodyW)) * 100)} aria-valuemin={0} aria-valuemax={100} tabIndex={0}
    onPointerDown={divDown} onKeyDown={divKey} onDoubleClick={divSwap}><i /></div>;
  const stage = (
    <div className="pe-stage" ref={box} data-tour="stage">
      <div className="pe-sbar">
        <div className="seg2" role="group" aria-label={t('pePreview')}>
          {Object.keys(DEVICES).map((d) => <button key={d} aria-pressed={device === d} onClick={() => setDevice(d)} aria-label={t('pe' + d[0].toUpperCase() + d.slice(1))} title={t('pe' + d[0].toUpperCase() + d.slice(1))}>
            {d === 'tablet' ? <Svg d={DEV_ICON.tablet} size={16} /> : <Icon name={d === 'phone' ? 'phone' : 'monitor'} size={16} />}
          </button>)}
        </div>
        <span className="pe-zoom">{Math.round(k * 100)}%</span>

      </div>
      {!prev && !narrow && <ToolStrip tool={tool} setTool={setTool} />}
      <div className="pe-view" ref={view} onContextMenu={(e) => { if (narrow || e.target !== e.currentTarget) return; e.preventDefault(); setSel(null); setItem(null); openMenu({}, e.clientX, e.clientY); }}>
        <div className={'pe-device ' + device} style={{ width: W * k, height: H * k }}>
          <iframe ref={frame} title={t('pePreview')} srcDoc={first.current} sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox" style={{ width: W, height: H, transform: `scale(${k})` }}
            onLoad={() => { sent.current.body = null; setLoads((n) => n + 1); }} />
        </div>
      </div>
    </div>
  );
  return (
    <Portal>
    <div className={'pe' + (narrow ? ' narrow' : '') + (typing ? ' typing' : '') + (dragging ? ' dragging' : '') + (prev ? ' prev' : '')} role="dialog" aria-modal="true" aria-label={t('peTitle')} style={peStyle}>
      <header className="pe-top">
        <button className="pe-ib" onClick={onClose} aria-label={t('close')}><Icon name="close" size={18} /></button>
        {narrow
          ? <select className="pe-psel" value={page.id} aria-label={t('pePages')} onChange={(e) => { if (e.target.value === '+') addPage(); else goPage(e.target.value); }}>
              {c.pages.map((pg, i) => <option key={pg.id} value={pg.id}>{pageLabel(pg, i)}</option>)}
              <option value="+">+ {t('peAddPage')}</option>
            </select>
          : <div className={'pe-ptabs' + (link && link.step === 'page' ? ' picking' : '')} role="tablist" aria-label={t('pePages')} data-tour="pages">
              {c.pages.map((pg, i) => <button key={pg.id} role="tab" aria-selected={pg.id === page.id} className={!pg.name ? 'unnamed' : ''} onClick={() => (link && link.step === 'page' ? linkPage(pg.id) : goPage(pg.id))} onContextMenu={(e) => { e.preventDefault(); openMenu({ page: pg.id }, e.clientX, e.clientY); }}>{pageLabel(pg, i)}</button>)}
              <button className="add" onClick={addPage} aria-label={t('peAddPage')} title={t('peAddPage')}>+</button>
            </div>}
        {!prev && <button className="pe-ib pe-insb" aria-expanded={ins} aria-haspopup="dialog" onClick={() => setIns((v) => !v)} title={freePage ? t('peInsert') : t('peInsert') + ' (T, I, R, B)'}><Icon name="plus" size={18} /><span>{t('peInsert')}</span></button>}

        <span className="pe-fill" />
        {narrow
          ? <button className="pe-ib" onClick={() => setFind(true)} aria-label={t('fdFind')} title={t('fdFind') + ' (Ctrl K)'} data-tour="find"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          : <button className="pe-findbox" onClick={() => setFind(true)} data-tour="find"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg><span>{t('fdFind')}</span><kbd>Ctrl K</kbd></button>}
        <button className="pe-ib pe-help" onClick={() => setTour(true)} aria-label={t('help')} title={t('help')}><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" /></svg></button>
        <button className="pe-ib" onClick={undo} aria-label={t('peUndo')} title={t('peUndo') + ' (Ctrl+Z)'}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5" /><path d="M4 9h11a5 5 0 0 1 0 10h-3" /></svg></button>
        <button className="pe-ib pe-redo" onClick={redo} aria-label={t('peRedo')} title={t('peRedo') + ' (Ctrl+Shift+Z)'}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 14 5-5-5-5" /><path d="M20 9H9a5 5 0 0 0 0 10h3" /></svg></button>
        <button className={'pe-ib' + (prev ? ' on' : '')} aria-pressed={prev} onClick={() => setPrev((v) => !v)} aria-label={t('pePreviewMode')} title={t('pePreviewMode') + ' (P)'}><Icon name="eye" size={18} /></button>
        <button className="btn vi sm pe-exp-btn" onClick={() => setExp('pick')} disabled={!!busy && busy !== 'pal'} aria-label={t('peExport')}><Icon name="down" size={16} /><span>{busy === 'html' || busy === 'zip' ? t('saving') + '…' : t('peExport')}</span></button>
        {ins && <Insert onAdd={addSection} onTemplate={applyTemplate} onClose={() => setIns(false)} tplIcon={(id) => <Mini rects={TPL_ICON[id]} />} freePage={freePage} onPiece={addPiece} onMakeFree={makeFree} />}
      </header>
      {!prev && <QuickBar c={c} set={set} selB={selB} item={item} editBlock={editBlock} custom={custom} narrow={narrow} linking={!!link}
        onLink={() => (selX && selX.k === 'btn' ? reveal(null, 'click') : link ? endLink(true) : startLink(0))}
        snap={snap} setSnap={setSnap} guides={guides} setGuides={setGuides} grid={grid} setGrid={setGrid}
        onArrange={(a) => act(a)} zoom={zoom} setZoom={setZoom} fitK={fitK} />}
      {link && link.step === 'page' && (
        <div className="pe-lbar" role="status">
          <span>{t('lkBanner').replace('{x}', ((homeOf(link.bid) || page).blocks.find((b) => b.id === link.bid)?.items?.[link.which]?.label) || t('qbLink'))}</span>
          <div className="pe-lpages">{c.pages.map((pg, i) => <button key={pg.id} onClick={() => linkPage(pg.id)}>{pageLabel(pg, i)}{homeOf(link.bid) && homeOf(link.bid).id === pg.id ? <small>{t('lkHere')}</small> : null}</button>)}</div>
          <button className="btn sm ghost" onClick={() => endLink(true)}>{t('lkCancel')}</button>
        </div>
      )}
      <div className="pe-body" ref={body} style={{ '--edw': edW + 'px', '--lyw': layW + 'px' }}>
        {narrow ? <>
          <aside className="pe-panel" key={tab}>{panel(tab)}</aside>
          {divider}
          {stage}
          {!prev && !typing && <ToolStrip tool={tool} setTool={setTool} row />}
          <nav className="pe-rail" aria-label={t('peTitle')}>
            {PHONE_TABS.map((id) => (
              <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}><Svg d={TAB_ICON[id]} size={20} /><span>{tabName(id)}</span></button>
            ))}
          </nav>
        </> : <>
          <aside className="pe-panel pe-lpanel" aria-label={t('peLayers')}>{layers}</aside>
          {stage}
          {divider}
          <aside className="pe-panel pe-insp" aria-label={selX ? t('v4Selected') : selB ? tabName('edit') : t('v4ThisPage')}>
            <div className="pe-ibody">{editTab()}<p className="pe-note">{t('peNote4')}</p></div>
          </aside>
        </>}
      </div>
      {link && link.step === 'el' && (() => {
        const pg = c.pages.find((x) => x.id === link.pageId); const pi = c.pages.indexOf(pg);
        const src = homeOf(link.bid), btn = src && src.blocks.find((b) => b.id === link.bid);
        return pg ? <LinkPicker key={pg.id} page={pg} label={pageLabel(pg, pi)} buttons={(btn && btn.items) || []} which={link.which} setWhich={(w) => setLink((l) => ({ ...l, which: w }))} onPick={finishLink} onCancel={() => endLink(true)} /> : null;
      })()}
      {tour && <Tour onEnd={() => { setTour(false); store.set('pe-tour-done', true); }} />}
      {menuEl}
      {find && <FindAnything commands={commands} places={places} onClose={() => setFind(false)} />}
      {typing && <div className="pe-kbar"><button className="btn vi sm" onMouseDown={(e) => e.preventDefault()} onClick={() => document.activeElement && document.activeElement.blur()}>{t('peDoneTyping')}</button></div>}
      {toast && <div className="pe-toast" role="status"><span>{toast.msg || toast}</span>{toast.undo !== false && <button onClick={() => { undo(); setToast(null); }}>{t('peUndoIt')}</button>}</div>}
      {exp && <ExportDialog onClose={() => setExp(null)} onFolder={saveFolder} onFile={saveFile} busy={busy} done={exp === 'guide'} />}
    </div>
    </Portal>
  );
}

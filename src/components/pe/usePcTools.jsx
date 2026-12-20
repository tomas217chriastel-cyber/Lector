import { useCallback, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { uid, pageLabel, newBlock, newShape } from '../../lib/site.js';
import { dupBlock } from './Blocks.jsx';
import { blockName, itemName } from './Layers.jsx';
import ContextMenu from './ContextMenu.jsx';

const CLIP = 'pe-clip';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };

/* Everything the PC editor adds on top of clicking: the right-click menu, renaming layers,
   copy / cut / paste (kept between pages and visits), layer order and shapes.
   Kept apart from PortfolioEditor.jsx so the two can change independently. */
export default function usePcTools({ c, page, sel, item, selB, narrow, prev, pieces, frame, act, pick, goPage, editBlock, setBlocks, setPages, setToast, setIns, setPrev, setTypeAt, undo, redo }) {
  const [menu, setMenu] = useState(null); // { x, y, at: { bid, iid } | { page } | {} }
  const [ren, setRen] = useState(null); // renaming a layer: { bid, iid }
  const closeMenu = useCallback(() => setMenu(null), []);
  const startRename = (bid, iid) => { pick(bid, iid); setRen({ bid, iid: iid || null }); };
  const onRename = (bid, iid, v) => {
    if (v === undefined) { startRename(bid, iid); return; }
    setRen(null);
    if (v == null) return;
    const name = v.trim() || undefined;
    editBlock(bid, (b) => (iid ? { items: (b.items || []).map((x) => (x.id === iid ? { ...x, name } : x)) } : { name }));
  };
  const blockAt = (bid) => page.blocks.find((x) => x.id === bid);
  const copy = (bid, iid, cut) => {
    const b = blockAt(bid); if (!b) return false;
    const x = iid && b.t === 'free' ? (b.items || []).find((y) => y.id === iid) : null;
    store.set(CLIP, x ? { k: 'item', v: x } : { k: 'block', v: b });
    if (cut) { act('rm', bid, iid); setToast({ msg: t('cmCutDone') }); } else setToast({ msg: t('cmCopied'), undo: false });
    return true;
  };
  const after = (nb, at) => setBlocks(page.id, (bs) => { const n = [...bs]; const i = n.findIndex((b) => b.id === at); n.splice(i < 0 ? n.length : i + 1, 0, nb); return n; });
  // a free element goes into the chosen free section, otherwise into a new one after the chosen section
  const putItem = (x, into) => {
    const b = blockAt(into);
    if (b && b.t === 'free') {
      const its = b.items || [], top = Math.max(0, ...its.map((y) => y.z || 0));
      const n = { ...x, x: clamp(x.x || 0, 0, 1 - (x.w || 0.3)), ...(top ? { z: top + 1 } : {}) };
      editBlock(b.id, (bb) => ({ items: [...(bb.items || []), n] })); pick(b.id, n.id); return;
    }
    const nb = newBlock('free'); nb.items = [{ ...x, y: 0.04, z: undefined }];
    after(nb, into); pick(nb.id, x.id);
  };
  const paste = (bid = sel, iid = item) => {
    const cl = store.get(CLIP, null); if (!cl || !cl.v) return false;
    if (cl.k === 'block') { const nb = dupBlock(cl.v); after(nb, bid); pick(nb.id, null); return true; }
    const src = structuredClone(cl.v), b = blockAt(bid);
    const same = b && b.t === 'free' && (b.items || []).some((y) => y.id === src.id);
    putItem({ ...src, id: uid(), ...(same || iid ? { x: (src.x || 0) + 0.02, y: (src.y || 0) + 0.02 } : {}) }, bid);
    return true;
  };
  const addShape = (shape, into = selB && selB.t === 'free' ? selB.id : sel) => {
    const b = blockAt(into), n = b && b.t === 'free' ? (b.items || []).length : 0;
    putItem(newShape(shape, { x: 0.42 + (n % 6) * 0.02, y: 0.04 + (n % 6) * 0.03 }), into);
  };
  const setZ = (bid, iid, how) => editBlock(bid, (bb) => {
    const its = bb.items || [], top = Math.max(0, ...its.map((y) => y.z || 0));
    return { items: its.map((y) => {
      if (y.id !== iid) return how === 'back' ? { ...y, z: (y.z || 0) + 1 } : y;
      const z = how === 'front' ? top + 1 : how === 'back' ? 0 : how === 'up' ? (y.z || 0) + 1 : Math.max(0, (y.z || 0) - 1);
      return { ...y, z };
    }) };
  });
  const flag = (bid, k) => editBlock(bid, (b) => ({ [k]: b[k] ? undefined : true }));
  // pages by id (the menu can act on a page that is not open)
  const pageAct = (pid, a) => {
    const i = c.pages.findIndex((x) => x.id === pid); if (i < 0) return;
    if (a === 'rename') { goPage(pid); setTimeout(() => { const el = document.getElementById('pe-pname'); if (el) { el.focus(); el.select(); } }, 60); }
    if (a === 'dup') { const pg = { ...structuredClone(c.pages[i]), id: uid(), name: (c.pages[i].name || pageLabel(c.pages[i], i)) + ' 2' }; pg.blocks = pg.blocks.map(dupBlock); setPages((ps) => { const n = [...ps]; n.splice(i + 1, 0, pg); return n; }); goPage(pg.id); }
    if (a === 'del' && c.pages.length > 1) { setPages((ps) => ps.filter((x) => x.id !== pid)); if (pid === page.id) goPage(c.pages[i ? i - 1 : 1].id); }
    if (a === 'left' || a === 'right') setPages((ps) => { const n = [...ps]; const j = i + (a === 'left' ? -1 : 1); if (j < 0 || j >= n.length) return ps; [n[i], n[j]] = [n[j], n[i]]; return n; });
  };
  const openMenu = (at, x, y) => { if (narrow || prev) return; setIns(false); setMenu({ x, y, at: at || {} }); };
  // the menu's items for what was right-clicked
  const menuItems = (at) => {
    const hasClip = !!store.get(CLIP, null);
    const shapes = (into) => [{ title: t('cmAddShape') }, { shapes: (s) => addShape(s, into) }];
    if (at.page) {
      const i = c.pages.findIndex((x) => x.id === at.page); if (i < 0) return [];
      return [{ title: pageLabel(c.pages[i], i) },
        { label: t('cmRename'), run: () => pageAct(at.page, 'rename') },
        { label: t('peDupPage'), run: () => pageAct(at.page, 'dup') },
        'sep',
        { label: t('cmPageLeft'), disabled: i === 0, run: () => pageAct(at.page, 'left') },
        { label: t('cmPageRight'), disabled: i === c.pages.length - 1, run: () => pageAct(at.page, 'right') },
        'sep',
        { label: t('peDelPage'), danger: true, disabled: c.pages.length < 2, run: () => pageAct(at.page, 'del') }];
    }
    const b = at.bid && blockAt(at.bid);
    if (!b) return [
      { label: t('cmPaste'), kbd: 'Ctrl+V', disabled: !hasClip, run: () => paste(page.blocks.length ? page.blocks[page.blocks.length - 1].id : null, null) },
      { label: t('fd_addSec') + '…', run: () => setIns(true) },
      ...shapes(null), 'sep',
      { label: t('peUndo'), kbd: 'Ctrl+Z', run: undo },
      { label: t('peRedo'), kbd: 'Ctrl+Shift+Z', run: redo },
      { label: t('pePreviewMode'), kbd: 'P', run: () => setPrev(true) }];
    const x = at.iid && b.t === 'free' ? (b.items || []).find((y) => y.id === at.iid) : null;
    const typed = x ? x.k === 'text' : ['heading', 'text', 'links'].includes(b.t);
    const common = [
      { label: t('cmRename'), kbd: 'F2', run: () => startRename(b.id, at.iid) },
      { label: t('peDuplicate'), kbd: 'Ctrl+D', run: () => act('dup', b.id, at.iid) },
      { label: t('cmCopy'), kbd: 'Ctrl+C', run: () => copy(b.id, at.iid) },
      { label: t('cmCut'), kbd: 'Ctrl+X', run: () => copy(b.id, at.iid, true) },
      { label: t('cmPaste'), kbd: 'Ctrl+V', disabled: !hasClip, run: () => paste(b.id, at.iid) },
      typed && !b.lock ? 'sep' : null,
      typed && !b.lock ? { label: t('cmEditText'), kbd: 'Enter', run: () => { pick(b.id, at.iid); setTypeAt(Date.now()); } } : null
    ];
    if (x) return [{ title: itemName(x, pieces) }, ...common, 'sep',
      { label: t('peFront'), kbd: 'Shift+]', run: () => setZ(b.id, x.id, 'front') },
      { label: t('peIForward'), kbd: ']', run: () => setZ(b.id, x.id, 'up') },
      { label: t('peIBackward'), kbd: '[', run: () => setZ(b.id, x.id, 'down') },
      { label: t('peBack'), kbd: 'Shift+[', run: () => setZ(b.id, x.id, 'back') },
      'sep', ...shapes(b.id), 'sep',
      { label: t('delete'), kbd: 'Del', danger: true, run: () => act('rm', b.id, x.id) }];
    const i = page.blocks.indexOf(b);
    return [{ title: blockName(b, pieces) }, ...common, 'sep',
      { label: t('peUp'), kbd: 'Alt+↑', disabled: i === 0, run: () => act('up', b.id) },
      { label: t('peDown'), kbd: 'Alt+↓', disabled: i === page.blocks.length - 1, run: () => act('down', b.id) },
      { label: t(b.hide ? 'peShow' : 'peHide'), run: () => flag(b.id, 'hide') },
      { label: t(b.lock ? 'peUnlock' : 'peLock'), run: () => flag(b.id, 'lock') },
      'sep', ...shapes(b.id), 'sep',
      { label: t('delete'), kbd: 'Del', danger: true, run: () => act('rm', b.id) }];
  };
  // Shift+F10 or the menu key: the menu for the selection, next to its layer
  const keyMenu = () => {
    const el = document.querySelector('.pe-ly.on') || frame.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    openMenu(sel ? { bid: sel, iid: item } : {}, r.left + Math.min(r.width, 200), r.top + Math.min(r.height, 24));
  };
  const menuEl = menu ? <ContextMenu key={menu.x + ':' + menu.y} x={menu.x} y={menu.y} items={menuItems(menu.at)} onClose={closeMenu} /> : null;
  return { menuEl, closeMenu, openMenu, keyMenu, ren, startRename, onRename, copy, paste, addShape };
}

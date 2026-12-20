import { useEffect, useState } from 'react';

// The person's own fonts for the portfolio page: uploaded font files or fonts
// installed on this computer (Local Font Access, Chrome/Edge on desktop). Both are
// kept as files in IndexedDB so the preview and the exported page can embed them.

const DB = 'lector-fonts', STORE = 'fonts';
let dbp = null;
function db() {
  if (!dbp) dbp = new Promise((ok, bad) => {
    if (typeof indexedDB === 'undefined') { bad(new Error('no indexedDB')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => bad(r.error);
  });
  return dbp;
}
async function run(mode, fn) {
  const d = await db();
  return new Promise((ok, bad) => {
    const t = d.transaction(STORE, mode), s = t.objectStore(STORE), r = fn(s);
    t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
    t.onerror = () => bad(t.error);
  });
}
const subs = new Set();
const notify = () => subs.forEach((f) => f());

// For syncing through Multiflow (see files.js).
const GONE = 'lector-fonts-deleted';
export const deletedFonts = () => { try { return JSON.parse(localStorage.getItem(GONE) || '{}'); } catch { return {}; } };
export const watchFonts = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export const listFontRecords = async () => (await run('readonly', (s) => s.getAll())) || [];
export async function syncPutFont(rec) { await run('readwrite', (s) => s.put(rec)); notify(); }
export async function syncDeleteFont(id) { await run('readwrite', (s) => s.delete(id)); notify(); }

export const FONT_EXT = ['ttf', 'otf', 'woff', 'woff2'];
const WEIGHTS = [['hairline', 100], ['thin', 100], ['extralight', 200], ['ultralight', 200], ['light', 300], ['regular', 400], ['book', 400], ['normal', 400],
  ['medium', 500], ['semibold', 600], ['demibold', 600], ['extrabold', 800], ['ultrabold', 800], ['bold', 700], ['black', 900], ['heavy', 900]];

// "Inter-SemiBoldItalic.woff2" -> { family: 'Inter', weight: 600, style: 'italic' }
export function parseFace(name) {
  const base = name.replace(/\.[a-z0-9]+$/i, '');
  const flat = base.toLowerCase().replace(/[^a-z]/g, '');
  const variable = /variable|\[.*\]|vf\b/i.test(base);
  let weight = 400;
  for (const [w, n] of WEIGHTS) if (flat.includes(w)) { weight = n; break; }
  const style = /italic|oblique/i.test(base) ? 'italic' : 'normal';
  const family = base.replace(/\[.*\]/g, '')
    .replace(/[-_ ]?(variable|vf|italic|oblique|hairline|thin|extra ?light|ultra ?light|light|regular|book|normal|medium|semi ?bold|demi ?bold|extra ?bold|ultra ?bold|bold|black|heavy)+$/gi, '')
    .replace(/[-_]+/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').trim() || base;
  return { family, weight: variable ? 0 : weight, style };
}

async function saveFamily(family, faces, source) {
  const all = (await run('readonly', (s) => s.getAll())) || [];
  const old = all.find((f) => f.name.toLowerCase() === family.toLowerCase());
  const rec = old || { id: Math.random().toString(36).slice(2, 10), name: family, faces: [], source, created: Date.now() };
  for (const f of faces) {
    const i = rec.faces.findIndex((x) => x.weight === f.weight && x.style === f.style);
    if (i >= 0) rec.faces[i] = f; else rec.faces.push(f);
  }
  rec.faces.sort((a, b) => a.weight - b.weight);
  rec.t = Date.now();
  await run('readwrite', (s) => s.put(rec));
  notify();
  return rec;
}

// Font files from an <input type=file> or a drop; grouped into families by file name.
export async function addFontFiles(list) {
  const fams = new Map();
  for (const file of list) {
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    if (!FONT_EXT.includes(ext)) continue;
    const p = parseFace(file.name);
    if (!fams.has(p.family)) fams.set(p.family, []);
    fams.get(p.family).push({ blob: file, weight: p.weight, style: p.style, ext });
  }
  const out = [];
  for (const [fam, faces] of fams) out.push(await saveFamily(fam, faces, 'upload'));
  return out;
}

export const canUseLocalFonts = () => typeof window !== 'undefined' && 'queryLocalFonts' in window;

// Installed families, grouped. Must be called from a click (the browser asks for permission).
export async function localFamilies() {
  const all = await window.queryLocalFonts();
  const m = new Map();
  for (const f of all) { if (!m.has(f.family)) m.set(f.family, []); m.get(f.family).push(f); }
  return [...m.entries()].map(([family, faces]) => ({ family, faces })).sort((a, b) => a.family.localeCompare(b.family));
}
// Copies up to 8 faces of an installed family (regular, bold, italics first) into the store.
export async function addLocalFamily(fam) {
  const rank = (f) => { const p = parseFace(f.style || ''); return (p.weight === 400 || p.weight === 700 ? 0 : 1) + (p.style === 'italic' ? 0.5 : 0); };
  const pick = [...fam.faces].sort((a, b) => rank(a) - rank(b)).slice(0, 8);
  const faces = [];
  for (const f of pick) {
    const p = parseFace(f.style || 'Regular');
    faces.push({ blob: await f.blob(), weight: p.weight || 400, style: p.style, ext: 'ttf' });
  }
  return saveFamily(fam.family, faces, 'local');
}

export async function removeFont(id) {
  try { const g = deletedFonts(); g[id] = Date.now(); localStorage.setItem(GONE, JSON.stringify(g)); } catch { /* blocked */ }
  await run('readwrite', (s) => s.delete(id)); notify();
}

// [{ id, name, faces: [{ url, weight, style, ext }] }] with object URLs for the preview.
export function useCustomFonts() {
  const [list, setList] = useState([]);
  useEffect(() => {
    let live = true, urls = [];
    const load = () => run('readonly', (s) => s.getAll()).then((all) => {
      if (!live) return;
      urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
      setList((all || []).sort((a, b) => a.created - b.created).map((f) => ({
        id: f.id, name: f.name, source: f.source, blobs: f.faces.map((x) => x.blob),
        faces: f.faces.map((x) => { const url = URL.createObjectURL(x.blob); urls.push(url); return { url, weight: x.weight, style: x.style, ext: x.ext }; })
      })));
    }).catch(() => {});
    load(); subs.add(load);
    return () => { live = false; subs.delete(load); urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, []);
  return list;
}

const toData = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = bad; r.readAsDataURL(blob); });
// Same list with data URLs, for the exported page.
export async function embedFonts(list, used) {
  const out = [];
  for (const f of list) {
    if (!used.includes('u-' + f.id)) continue;
    const faces = [];
    for (let i = 0; i < f.faces.length; i++) faces.push({ ...f.faces[i], url: await toData(f.blobs[i]) });
    out.push({ ...f, faces });
  }
  return out;
}

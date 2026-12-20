import { useEffect, useState } from 'react';
import { monoOf, detectTempo, detectKey } from './music.js';

// The learner's own files (tracks, renders, screenshots, samples, project files),
// kept in IndexedDB on this device. Each has a small preview image.

const DB = 'lector-files', STORE = 'files';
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
const tx = async (mode, fn) => {
  const d = await db();
  return new Promise((ok, bad) => {
    const t = d.transaction(STORE, mode), s = t.objectStore(STORE);
    const out = fn(s);
    t.oncomplete = () => ok(out && 'result' in out ? out.result : undefined);
    t.onerror = () => bad(t.error);
    t.onabort = () => bad(t.error);
  });
};

const subs = new Set();
const notify = () => subs.forEach((f) => f());

// For syncing through Multiflow: when each file last changed (t), and which were deleted.
const GONE = 'lector-files-deleted';
export const deletedFiles = () => { try { return JSON.parse(localStorage.getItem(GONE) || '{}'); } catch { return {}; } };
const forget = (id) => { try { const g = deletedFiles(); g[id] = Date.now(); localStorage.setItem(GONE, JSON.stringify(g)); } catch { /* blocked */ } };
export const watchFiles = (fn) => { subs.add(fn); return () => subs.delete(fn); };
// Writes that came from another device keep that device's time.
export async function syncPut(rec) { await tx('readwrite', (s) => s.put(rec)); notify(); }
export async function syncDelete(id) { await tx('readwrite', (s) => s.delete(id)); notify(); }

export const PROJECT_EXT = ['flp', 'aep', 'aet', 'prproj', 'mogrt', 'zip', 'fst', 'als', 'logicx', 'rar', '7z'];
export function kindOf(name, mime = '') {
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (mime.startsWith('audio/') || ['wav', 'mp3', 'ogg', 'flac', 'm4a', 'aif', 'aiff'].includes(ext)) return 'audio';
  if (mime.startsWith('video/') || ['mp4', 'mov', 'webm', 'mkv'].includes(ext)) return 'video';
  if (mime.startsWith('image/') || ['png', 'jpg', 'jpeg', 'gif', 'webp'].includes(ext)) return 'image';
  if (PROJECT_EXT.includes(ext)) return 'project';
  return 'other';
}

const toBlob = (c, q = 0.82) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));

async function thumbOf(blob, kind) {
  try {
    if (kind === 'image') {
      const url = URL.createObjectURL(blob), img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = url; });
      const k = Math.min(1, 480 / img.naturalWidth), c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      return toBlob(c);
    }
    if (kind === 'video') {
      const url = URL.createObjectURL(blob), v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
      await new Promise((ok, bad) => { v.onloadeddata = ok; v.onerror = bad; setTimeout(bad, 8000); });
      await new Promise((ok) => { v.onseeked = ok; v.currentTime = Math.min(1, (v.duration || 2) / 3); setTimeout(ok, 3000); });
      const k = Math.min(1, 480 / v.videoWidth), c = document.createElement('canvas');
      c.width = Math.round(v.videoWidth * k) || 480; c.height = Math.round(v.videoHeight * k) || 270;
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      return toBlob(c);
    }
    if (kind === 'audio') {
      const A = window.AudioContext || window.webkitAudioContext, ctx = new A();
      let buf;
      try { buf = await ctx.decodeAudioData(await blob.arrayBuffer()); } finally { ctx.close && ctx.close(); }
      const d = buf.getChannelData(0), W = 480, H = 270, c = document.createElement('canvas');
      c.width = W; c.height = H;
      const g = c.getContext('2d'); g.fillStyle = '#141417'; g.fillRect(0, 0, W, H); g.fillStyle = '#e4e4e7';
      const bars = 96, step = Math.floor(d.length / bars), bw = W / bars;
      for (let b = 0; b < bars; b++) {
        let m = 0; for (let i = b * step; i < (b + 1) * step; i += 16) { const a = Math.abs(d[i]); if (a > m) m = a; }
        const h = Math.max(2, m * (H - 60));
        g.fillRect(b * bw + 1, H / 2 - h / 2, Math.max(1, bw - 2), h);
      }
      // Tempo and key for anything longer than a one-shot (first 90 s is plenty).
      let bpm = null, key = null;
      if (buf.duration >= 4) {
        try {
          const all = monoOf(buf), mono = all.length > buf.sampleRate * 90 ? all.subarray(0, buf.sampleRate * 90) : all;
          const tp = detectTempo(mono, buf.sampleRate); if (tp && tp.bpm) bpm = tp.bpm;
          const k = detectKey(mono, buf.sampleRate); if (k && k.name) key = { name: k.name, camelot: k.camelot };
        } catch { /* no analysis */ }
      }
      return { thumb: await toBlob(c), duration: buf.duration, bpm, key };
    }
  } catch { /* no preview */ }
  return null;
}

export async function addFile(file, { source = 'library', app = null, name, tags = [], board = null } = {}) {
  const nm = name || file.name || 'file';
  const kind = kindOf(nm, file.type);
  const th = await thumbOf(file, kind);
  const rec = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: nm, kind, mime: file.type || '', size: file.size, blob: file, created: Date.now(), source, app,
    thumb: th && th.thumb ? th.thumb : th, duration: th && th.duration ? th.duration : null,
    bpm: th && th.bpm ? th.bpm : null, key: th && th.key ? th.key : null, tags, board, t: Date.now()
  };
  await tx('readwrite', (s) => s.put(rec));
  notify();
  return rec;
}
// Files saved before tempo/key detection existed get analysed once, on demand.
export async function analyseMissing() {
  const all = await listFiles();
  let n = 0;
  for (const r of all) {
    if (r.kind !== 'audio' || r.bpm !== undefined) continue;
    const th = await thumbOf(r.blob, 'audio');
    r.bpm = th && th.bpm ? th.bpm : null; r.key = th && th.key ? th.key : null;
    await tx('readwrite', (s) => s.put(r)); n++;
  }
  if (n) notify();
}
export const bpmLabel = (f) => [f.bpm ? Math.round(f.bpm * 10) / 10 + ' BPM' : null, f.key ? f.key.name : null].filter(Boolean).join(' · ');
export async function listFiles() {
  try { const all = await tx('readonly', (s) => s.getAll()); return (all || []).sort((a, b) => b.created - a.created); }
  catch { return []; }
}
export async function putRecord(rec) { rec.t = Date.now(); await tx('readwrite', (s) => s.put(rec)); notify(); }
export async function updateFile(id, patch) {
  const all = await listFiles(); const r = all.find((x) => x.id === id); if (!r) return;
  Object.assign(r, typeof patch === 'function' ? patch(r) : patch); r.t = Date.now(); await tx('readwrite', (s) => s.put(r)); notify();
}
// Moodboard pieces that are not files: a sticky note or a colour swatch.
export async function addPiece(kind, { text = '', color = '#8b5cf6', tags = [], board = null } = {}) {
  const rec = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    name: kind === 'color' ? color : (text || 'Note').slice(0, 40), kind, text, color, tags,
    mime: '', size: 0, blob: null, created: Date.now(), source: 'board', app: null, thumb: null, board, t: Date.now()
  };
  await tx('readwrite', (s) => s.put(rec)); notify();
  return rec;
}
export const allTags = (files) => [...new Set((files || []).flatMap((f) => f.tags || []))].sort((a, b) => a.localeCompare(b));
export async function deleteFile(id) { forget(id); await tx('readwrite', (s) => s.delete(id)); notify(); }
export async function renameFile(id, name) {
  const all = await listFiles(); const r = all.find((x) => x.id === id); if (!r) return;
  r.name = name; r.t = Date.now(); await tx('readwrite', (s) => s.put(r)); notify();
}

// Live list for React; object URLs are made per list and freed on change.
// Things saved only to a moodboard (board set) stay out of the library unless asked for.
export function useFiles({ withBoard = false } = {}) {
  const [files, setFiles] = useState(null);
  useEffect(() => {
    let alive = true, urls = [];
    const load = () => listFiles().then((all) => {
      if (!alive) return;
      urls.forEach((u) => URL.revokeObjectURL(u)); urls = [];
      setFiles(all.filter((f) => withBoard || !f.board).map((f) => {
        const thumbUrl = f.thumb ? URL.createObjectURL(f.thumb) : null;
        if (thumbUrl) urls.push(thumbUrl);
        return { ...f, thumbUrl };
      }));
    });
    load(); subs.add(load);
    return () => { alive = false; subs.delete(load); urls.forEach((u) => URL.revokeObjectURL(u)); };
  }, [withBoard]);
  return files;
}

export const fmtSize = (n) => !n ? '' : (n > 1e9 ? (n / 1e9).toFixed(1) + ' GB' : n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' kB');

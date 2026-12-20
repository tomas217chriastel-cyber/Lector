// Your own files and fonts on every device.
// Opened inside Multiflow, Lector copies "My files" (tracks, renders, screenshots, moodboard notes)
// and uploaded fonts through Multiflow to your Google Drive, encrypted, and picks up what your
// other devices added. Nothing to scan or sign in to: it uses the Multiflow account you are in.
//
// How: one small list per kind ("files", "fonts") saved as a Multiflow document, with each item's
// details and when it last changed; the item's contents (the file, its preview, each font face)
// are separate Multiflow files. The newest change of each item wins; deletions are remembered.
// Files over 25 MB stay on the device they were added on.
import { multiflowLink } from './platform.js';
import { listFiles, deletedFiles, watchFiles, syncPut, syncDelete } from './files.js';
import { listFontRecords, deletedFonts, watchFonts, syncPutFont, syncDeleteFont } from './fonts.js';

const MAX = 25 * 1024 * 1024;
const LONG = 180000; // a big file can take a while to reach Drive
const when = (r) => r.t || r.created || 0;

// Multiflow names each file with 32 hex characters
async function fileKey(s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lector:' + s));
  return [...new Uint8Array(b)].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
}

const KINDS = [
  {
    key: 'files', list: listFiles, gone: deletedFiles, put: syncPut, del: syncDelete,
    tooBig: (r) => !!(r.blob && r.blob.size > MAX),
    parts: (r) => [['b', r.blob], ['t', r.thumb]].filter(([, x]) => x instanceof Blob),
    meta: (r) => { const m = { ...r }; delete m.blob; delete m.thumb; return m; },
    build: (m, got, t) => ({ ...m, blob: got.b || null, thumb: got.t || null, t })
  },
  {
    key: 'fonts', list: listFontRecords, gone: deletedFonts, put: syncPutFont, del: syncDeleteFont,
    tooBig: (r) => r.faces.some((f) => f.blob && f.blob.size > MAX),
    parts: (r) => r.faces.map((f, i) => ['f' + i, f.blob]).filter(([, x]) => x instanceof Blob),
    meta: (r) => ({ ...r, faces: r.faces.map((f) => { const x = { ...f }; delete x.blob; return x; }) }),
    build: (m, got, t) => ({ ...m, faces: m.faces.map((f, i) => ({ ...f, blob: got['f' + i] })), t })
  }
];

export async function syncKind(mf, K) {
  const r = await mf.ask({ type: 'mf:data:get', key: K.key });
  let remote; try { remote = r.d ? JSON.parse(r.d) : null; } catch { remote = null; }
  if (!remote || typeof remote.items !== 'object') remote = { items: {} };
  const items = remote.items, gone = K.gone();
  const local = await K.list(), mine = new Map(local.map((x) => [x.id, x]));
  let send = false;

  // what this device has that is newer
  for (const rec of local) {
    const t = when(rec), it = items[rec.id];
    if ((it && (it.t || 0) >= t) || K.tooBig(rec)) continue;
    const parts = K.parts(rec), sizes = {};
    for (const [p, blob] of parts) {
      sizes[p] = blob.size;
      if (it && it.sizes && it.sizes[p] === blob.size) continue; // already there
      await mf.ask({ type: 'mf:file:put', key: await fileKey(K.key + ':' + rec.id + ':' + p), blob }, LONG);
    }
    items[rec.id] = { t, meta: K.meta(rec), sizes };
    send = true;
  }
  for (const [id, t] of Object.entries(gone)) {
    const it = items[id];
    if (!it || (!it.del && (it.t || 0) < t)) { items[id] = { t, del: true }; send = true; }
  }
  if (send) await mf.ask({ type: 'mf:data:set', key: K.key, d: JSON.stringify(remote) });

  // what other devices have that is newer
  for (const [id, it] of Object.entries(items)) {
    const have = mine.get(id), t = have ? when(have) : (gone[id] || 0);
    if ((it.t || 0) <= t) continue;
    if (it.del) { if (have) await K.del(id); continue; }
    const old = have ? Object.fromEntries(K.parts(have)) : {}, got = {};
    try {
      for (const [p, size] of Object.entries(it.sizes || {})) {
        if (old[p] && old[p].size === size) { got[p] = old[p]; continue; }
        got[p] = (await mf.ask({ type: 'mf:file:get', key: await fileKey(K.key + ':' + id + ':' + p) }, LONG)).blob;
      }
    } catch (e) { console.warn('Lector: could not fetch', K.key, id, e); continue; } // tried again next time
    await K.put(K.build(it.meta, got, it.t));
  }
}

let started = false;
export async function startCloudFiles() {
  if (started) return;
  started = true;
  const mf = await multiflowLink();
  if (!mf) return;
  let busy = false, again = false, timer = null;
  const run = async () => {
    if (busy) { again = true; return; }
    busy = true;
    try { for (const K of KINDS) { try { await syncKind(mf, K); } catch (e) { console.warn('Lector: sync', K.key, e); } } }
    finally { busy = false; if (again) { again = false; soon(); } }
  };
  const soon = () => { clearTimeout(timer); timer = setTimeout(run, 1500); };
  watchFiles(soon);
  watchFonts(soon);
  mf.onChange((keys) => { if (keys.includes('files') || keys.includes('fonts')) soon(); });
  run();
}

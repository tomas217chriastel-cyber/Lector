// Device sync without an account: progress travels in a link (or QR code) and
// everything, files included, in a backup file. Nothing goes through a server.
import { listFiles, putRecord } from './files.js';

const SKIP = ['chat', 'gen'];

const b64u = (bytes) => {
  let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
const unb64u = (s) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out;
};
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function packProgress(p) {
  const o = {}; Object.keys(p).forEach((k) => { if (!SKIP.includes(k)) o[k] = p[k]; });
  const raw = new TextEncoder().encode(JSON.stringify(o));
  if (typeof CompressionStream === 'undefined') return 'j' + b64u(raw);
  return 'z' + b64u(await pipe(raw, new CompressionStream('deflate-raw')));
}
export async function unpackProgress(code) {
  const c = decodeURIComponent(String(code).trim().replace(/^.*#sync-/, ''));
  const body = unb64u(c.slice(1));
  const raw = c[0] === 'z' ? await pipe(body, new DecompressionStream('deflate-raw')) : body;
  const o = JSON.parse(new TextDecoder().decode(raw));
  if (!o || typeof o !== 'object' || !('lessons' in o)) throw new Error('not a Lector code');
  return o;
}
export const syncLink = (code) => location.origin + location.pathname + '#sync-' + code;

const RANK = { todo: 0, sent: 1, done: 2 };
// Merge another device's progress into this one: nothing that was learned is lost.
export function mergeProgress(a, b) {
  const d = structuredClone(a);
  const map = (k) => (d[k] = d[k] || {});
  Object.entries(b.lessons || {}).forEach(([id, r]) => {
    const x = map('lessons')[id];
    if (!x) { d.lessons[id] = r; return; }
    const n = Math.max((x.steps || []).length, (r.steps || []).length);
    x.steps = Array.from({ length: n }, (_, i) => !!((x.steps || [])[i] || (r.steps || [])[i]));
    x.done = !!(x.done || r.done);
  });
  Object.entries(b.tests || {}).forEach(([id, r]) => {
    const x = map('tests')[id];
    if (!x) { d.tests[id] = r; return; }
    const newer = (r.at || 0) > (x.at || 0) ? r : x;
    d.tests[id] = { best: Math.max(x.best || 0, r.best || 0), last: newer.last, at: newer.at, runs: Math.max(x.runs || 0, r.runs || 0) };
  });
  Object.entries(b.exercises || {}).forEach(([id, r]) => {
    const x = map('exercises')[id];
    if (!x) { d.exercises[id] = r; return; }
    const keep = (RANK[r.status] || 0) > (RANK[x.status] || 0) ? { ...x, ...r } : { ...r, ...x };
    d.exercises[id] = keep;
  });
  Object.entries(b.known || {}).forEach(([id, v]) => { if (v) map('known')[id] = true; });
  Object.entries(b.challenges || {}).forEach(([id, v]) => { if (v) map('challenges')[id] = true; });
  Object.entries(b.srs || {}).forEach(([id, r]) => {
    const x = map('srs')[id];
    if (!x || (r.box || 0) > (x.box || 0) || ((r.box || 0) === (x.box || 0) && (r.due || 0) > (x.due || 0))) d.srs[id] = r;
  });
  d.days = [...new Set([...(d.days || []), ...(b.days || [])])].sort().slice(-400);
  return d;
}

// ---------- full backup: progress plus every library file ----------
const blobToB64 = (blob) => new Promise((ok, bad) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1] || ''); r.onerror = () => bad(r.error); r.readAsDataURL(blob); });
const b64ToBlob = (s, type) => new Blob([unb64u(s)], { type: type || '' });

export async function makeBackup(p) {
  const files = await listFiles();
  const out = { lector: 1, at: Date.now(), progress: {}, files: [] };
  Object.keys(p).forEach((k) => { if (k !== 'gen') out.progress[k] = p[k]; });
  for (const f of files) {
    const { blob, thumb, ...rest } = f;
    out.files.push({ ...rest, blob: blob ? await blobToB64(blob) : null, thumb: thumb ? await blobToB64(thumb) : null, thumbType: thumb ? thumb.type : null });
  }
  return new Blob([JSON.stringify(out)], { type: 'application/json' });
}
export async function readBackup(file) {
  const o = JSON.parse(await file.text());
  if (!o || o.lector !== 1) throw new Error('not a Lector backup');
  const have = new Set((await listFiles()).map((f) => f.id));
  let added = 0;
  for (const f of o.files || []) {
    if (have.has(f.id)) continue;
    await putRecord({ ...f, blob: f.blob != null ? b64ToBlob(f.blob, f.mime) : null, thumb: f.thumb ? b64ToBlob(f.thumb, f.thumbType || 'image/jpeg') : null });
    added++;
  }
  return { progress: o.progress, added };
}

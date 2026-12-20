import { t } from './i18n.jsx';
// Platform adapter. On claude.ai the page gets Claude (`sample`), a per-user
// database (`db`) and the viewer's id (`user`) through window.claude.use().
// Anywhere else (local dev, GitHub Pages) db and user resolve to null and the app
// keeps progress in localStorage. Claude then comes from our own Worker
// (server/) if VITE_CLAUDE_API points to it, or from the user's own API key.

const hasClaude = () => typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function';

let cache = null;
export function capabilities() {
  if (cache) return cache;
  const get = (name) => (hasClaude() ? window.claude.use(name).catch(() => null) : Promise.resolve(null));
  const api = import.meta.env.VITE_CLAUDE_API;
  cache = { base: !hasClaude() && api ? Promise.resolve(apiSample(api)) : get('sample'), db: get('db'), user: get('user') };
  // the key can be added or removed while the app is open, so `sample` is looked up each time
  Object.defineProperty(cache, 'sample', { get: () => cache.base.then((b) => b || (ownKey() ? keySample() : null)) });
  return cache;
}

// ---------- Claude with the user's own API key ----------
// Pasted in Settings, kept only in this browser's localStorage and sent only to Anthropic.
const KEY = 'lector-claude-key';
const MODEL = 'claude-opus-5-5';
export function ownKey() { try { return localStorage.getItem(KEY) || ''; } catch { return ''; } }
export function setOwnKey(v) { try { if (v) localStorage.setItem(KEY, v.trim()); else localStorage.removeItem(KEY); } catch { /* blocked */ } keyClient = null; }
let keyClient = null;
async function client() {
  if (!keyClient) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    // dangerouslyAllowBrowser: the key is the user's own and never leaves their device except to Anthropic
    keyClient = new Anthropic({ apiKey: ownKey(), dangerouslyAllowBrowser: true });
  }
  return keyClient;
}
const errOf = (e) => {
  if (e && e.name === 'AbortError') return e;
  const st = e && e.status;
  if (st === 401 || st === 403) return { code: 'bad_key', message: t('errKey') };
  if (st === 429) return { code: 'rate_limited', message: t('errBusy') };
  if (st === 529 || st === 503) return { code: 'rate_limited', message: t('errBusy') };
  if (e && e.code) return e;
  return { code: 'error', message: (e && e.message) || t('errGeneric') };
};
// input: a string or [{role, content}]; images: Blobs added to the last user turn
async function keyCall(input, opts = {}, maxTokens = 4096) {
  const msgs = typeof input === 'string' ? [{ role: 'user', content: input }] : input.map((m) => ({ role: m.role, content: m.content }));
  if (opts.images && opts.images.length) {
    const last = msgs[msgs.length - 1];
    const imgs = await Promise.all(opts.images.map(async (b) => ({ type: 'image', source: { type: 'base64', media_type: b.type || 'image/jpeg', data: await toB64(b) } })));
    last.content = [...imgs, { type: 'text', text: String(last.content) }];
  }
  const c = await client();
  try {
    const stream = c.beta.messages.stream({
      model: MODEL, max_tokens: maxTokens,
      output_config: { effort: 'medium' },
      // if a safety check declines, the API retries on a suitable model inside the same call
      betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default',
      messages: msgs
    }, { signal: opts.signal });
    let text = '';
    stream.on('text', (d) => { text += d; if (opts.onText) opts.onText({ text, delta: d }); });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') throw { code: 'refused', message: t('errRefused') };
    return { text: msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('') };
  } catch (e) { throw errOf(e); }
}
function keySample() {
  const sample = (input, opts) => keyCall(input, opts);
  sample.json = async (input, opts) => {
    const { text } = await keyCall(input, opts, 8000);
    const m = text.match(/[[{][\s\S]*[\]}]/);
    return JSON.parse(m ? m[0] : text);
  };
  sample.limits = async () => ({ images: true });
  return sample;
}
// Settings: check the key with a tiny request
export async function testOwnKey() {
  try { await keyCall('Reply with OK.', {}, 64); return true; } catch (e) { throw errOf(e); }
}

// ---------- Claude through our own Worker (GitHub version) ----------
const toB64 = (blob) => new Promise((res, rej) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1]);
  r.onerror = () => rej(r.error);
  r.readAsDataURL(blob);
});

// Same shape as claude.ai's sample: sample(input, opts) -> {text}, sample.json, sample.limits
export function apiSample(base) {
  const call = async (input, opts = {}, json = false) => {
    const images = await Promise.all((opts.images || []).map(async (b) => ({ media_type: b.type || 'image/jpeg', data: await toB64(b) })));
    let res;
    try {
      res = await fetch(base.replace(/\/$/, '') + '/sample', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: opts.signal,
        body: JSON.stringify({ input, images, json })
      });
    } catch (e) { if (e.name === 'AbortError') throw e; throw { code: 'not_available', message: t('errNA') }; }
    if (!res.ok) { let e = {}; try { e = await res.json(); } catch { /* not json */ } throw { code: res.status === 429 ? 'rate_limited' : e.code || 'error', message: e.message || 'Error ' + res.status }; }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let text = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      const z = text.indexOf('\u0000');
      if (z >= 0) { let e = {}; try { e = JSON.parse(text.slice(z + 1)); } catch { /* partial */ } throw { code: e.code || 'error', message: e.message || t('errGeneric'), text: text.slice(0, z) }; }
      if (opts.onText) opts.onText({ text, delta: '' });
    }
    return { text };
  };
  const sample = (input, opts) => call(input, opts);
  sample.json = async (input, opts) => {
    const { text } = await call(input, opts, true);
    const m = text.match(/[[{][\s\S]*[\]}]/);
    return JSON.parse(m ? m[0] : text);
  };
  sample.limits = async () => ({ images: true });
  return sample;
}

// ---------- progress storage ----------
const LS_KEY = 'ucebna-progress-v1';

function lsLoad() {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || 'null'); } catch { return null; }
}
function lsSave(data) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch { /* storage may be blocked */ }
}

// ---------- Multiflow ----------
// Opened inside Multiflow (on the PC or its online version), progress is saved through Multiflow,
// so every device signed in to the same Multiflow account has the same progress.
const MF_ORIGINS = ['http://localhost:5317', 'http://127.0.0.1:5317', 'https://tomas217chriastel-cyber.github.io'];
let mfReady = null;
function multiflow() {
  if (mfReady) return mfReady;
  mfReady = new Promise((resolve) => {
    let inFrame;
    try { inFrame = window.parent !== window; } catch { inFrame = true; }
    if (!inFrame) return resolve(null);
    let origin = null, seq = 0;
    const pending = new Map(), subs = new Set();
    const ask = (m, ms = 20000) => new Promise((ok, no) => {
      const id = 'l' + (++seq);
      pending.set(id, { ok, no });
      window.parent.postMessage({ ...m, id }, origin);
      setTimeout(() => { if (pending.delete(id)) no(new Error('Multiflow did not answer')); }, ms);
    });
    const done = setTimeout(() => resolve(null), 1500);
    window.addEventListener('message', (e) => {
      if (e.source !== window.parent || !MF_ORIGINS.includes(e.origin) || !e.data || typeof e.data !== 'object') return;
      const d = e.data;
      if (d.type === 'mf:session' && d.v === 1) {
        if (origin) return;
        origin = e.origin;
        clearTimeout(done);
        document.documentElement.classList.add('in-multiflow');
        resolve(d.data ? { profile: d.profile || {}, ask, onChange: (fn) => subs.add(fn) } : null);
      } else if (['mf:data:value', 'mf:data:ok', 'mf:data:error'].includes(d.type)) {
        const p = pending.get(d.id);
        if (p) { pending.delete(d.id); d.type === 'mf:data:error' ? p.no(new Error(d.error)) : p.ok(d); }
      } else if (d.type === 'mf:data:changed') subs.forEach((fn) => fn(d.keys || []));
    });
    MF_ORIGINS.forEach((o) => { try { window.parent.postMessage({ type: 'mf:hello' }, o); } catch { /* not that origin */ } });
  });
  return mfReady;
}
// The Multiflow link for other parts of the app (files, fonts): { ask, onChange } or null outside it.
export const multiflowLink = () => multiflow();

const MF_KEY = 'progress';
const stamp = (x) => (x && +x.savedAt) || 0;
function mfStore(mf) {
  let writing = Promise.resolve();
  const read = async () => {
    const r = await mf.ask({ type: 'mf:data:get', key: MF_KEY });
    try { return r.d ? JSON.parse(r.d) : null; } catch { return null; }
  };
  return {
    where: 'multiflow',
    // the newer copy wins: this browser's or the one saved through Multiflow
    load: async () => {
      const here = lsLoad();
      let there;
      try { there = await read(); } catch { return here; }
      if (here && stamp(here) > stamp(there)) { writing = mf.ask({ type: 'mf:data:set', key: MF_KEY, d: JSON.stringify(here) }).catch(() => {}); return here; }
      if (there) lsSave(there);
      return there || here;
    },
    save: (data) => {
      const out = { ...data, savedAt: Date.now() };
      lsSave(out);
      writing = writing.then(() => mf.ask({ type: 'mf:data:set', key: MF_KEY, d: JSON.stringify(out) })).catch(() => {});
      return writing;
    },
    // another device saved: fn(data)
    onRemote: (fn) => mf.onChange(async (keys) => { if (keys.includes(MF_KEY)) { const d = await read().catch(() => null); if (d) { lsSave(d); fn(d); } } })
  };
}

// Returns { load(): Promise<data|null>, save(data), where: 'multiflow'|'account'|'browser', onRemote? }
export async function progressStore() {
  const mf = await multiflow();
  if (mf) return mfStore(mf);
  const { db, user } = capabilities();
  const [d, u] = await Promise.all([db, user]);
  let id = null;
  if (d && u) { try { id = await u.id(); } catch { id = null; } }
  if (!d || !id) return { where: 'browser', load: async () => lsLoad(), save: (data) => lsSave(data) };

  const ref = d.doc('data/users/' + id + '/progress');
  let writing = Promise.resolve();
  return {
    where: 'account',
    load: () => new Promise((resolve) => {
      const timer = setTimeout(() => resolve(lsLoad()), 10000);
      ref.get().then((snap) => { clearTimeout(timer); resolve(snap.exists ? snap.data() : null); })
        .catch(() => { clearTimeout(timer); resolve(lsLoad()); });
    }),
    save: (data) => {
      lsSave(data);
      // one write at a time per document
      writing = writing.then(() => ref.set(JSON.parse(JSON.stringify(data)))).catch(() => {});
      return writing;
    }
  };
}

// ---------- Claude ----------
export async function claudeAvailable() {
  return !!(await capabilities().sample);
}

export async function claudeImagesAvailable() {
  const s = await capabilities().sample;
  if (!s) return false;
  try { return !!(await s.limits()).images; } catch { return false; }
}

// ask(messages|string, { images, onText, signal, system })
export async function askClaude(input, opts = {}) {
  const s = await capabilities().sample;
  if (!s) throw { code: 'not_available', message: t('errNA') };
  const call = { cache: false, modelTier: opts.modelTier || 'default' };
  if (opts.onText) call.onText = opts.onText;
  if (opts.signal) call.signal = opts.signal;
  if (opts.images && opts.images.length) call.images = opts.images;
  const res = await s(input, call);
  return res.text;
}

export async function askClaudeJSON(input, opts = {}) {
  const s = await capabilities().sample;
  if (!s) throw { code: 'not_available', message: t('errNA') };
  const call = { modelTier: opts.modelTier || 'default' };
  if (opts.images && opts.images.length) call.images = opts.images;
  return s.json(input, call);
}

export function claudeErrorText(e) {
  if (!e) return t('errGeneric');
  if (e.code === 'not_granted') return t('errGrant');
  if (e.code === 'rate_limited') return t('errBusy');
  if (e.code === 'not_available') return t('errNA');
  if (e.code === 'bad_key') return t('errKey');
  if (e.code === 'refused') return t('errRefused');
  return e.message || t('errGeneric');
}

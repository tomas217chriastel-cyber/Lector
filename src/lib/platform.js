// Platform adapter. On claude.ai the page gets Claude (`sample`), a per-user
// database (`db`) and the viewer's id (`user`) through window.claude.use().
// Anywhere else (local dev, GitHub Pages) db and user resolve to null and the app
// keeps progress in localStorage. Claude then comes from our own Worker
// (server/), if VITE_CLAUDE_API points to it; without it the mentor is hidden.

const hasClaude = () => typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function';

let cache = null;
export function capabilities() {
  if (cache) return cache;
  const get = (name) => (hasClaude() ? window.claude.use(name).catch(() => null) : Promise.resolve(null));
  const api = import.meta.env.VITE_CLAUDE_API;
  cache = { sample: !hasClaude() && api ? Promise.resolve(apiSample(api)) : get('sample'), db: get('db'), user: get('user') };
  return cache;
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
    } catch (e) { if (e.name === 'AbortError') throw e; throw { code: 'not_available', message: 'Server s Claudom neodpovedá.' }; }
    if (!res.ok) { let e = {}; try { e = await res.json(); } catch { /* not json */ } throw { code: res.status === 429 ? 'rate_limited' : e.code || 'error', message: e.message || 'Chyba servera ' + res.status }; }
    const reader = res.body.getReader(), dec = new TextDecoder();
    let text = '';
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += dec.decode(value, { stream: true });
      const z = text.indexOf('\u0000');
      if (z >= 0) { let e = {}; try { e = JSON.parse(text.slice(z + 1)); } catch { /* partial */ } throw { code: e.code || 'error', message: e.message || 'Chyba', text: text.slice(0, z) }; }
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

// Returns { load(): Promise<data|null>, save(data), where: 'account'|'browser' }
export async function progressStore() {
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
  if (!s) throw { code: 'not_available', message: 'Claude tu nie je dostupný.' };
  const call = { cache: false, modelTier: opts.modelTier || 'default' };
  if (opts.onText) call.onText = opts.onText;
  if (opts.signal) call.signal = opts.signal;
  if (opts.images && opts.images.length) call.images = opts.images;
  const res = await s(input, call);
  return res.text;
}

export async function askClaudeJSON(input, opts = {}) {
  const s = await capabilities().sample;
  if (!s) throw { code: 'not_available', message: 'Claude tu nie je dostupný.' };
  const call = { modelTier: opts.modelTier || 'default' };
  if (opts.images && opts.images.length) call.images = opts.images;
  return s.json(input, call);
}

export function claudeErrorText(e) {
  if (!e) return 'Niečo sa nepodarilo.';
  if (e.code === 'not_granted') return 'Claude nemá povolenie. Povoľ ho v okne, ktoré sa zobrazí, a skús znova.';
  if (e.code === 'rate_limited') return 'Claude má teraz veľa práce. Skús to o chvíľu.';
  if (e.code === 'not_available') return e.message || 'Claude tu nie je dostupný.';
  return e.message || 'Niečo sa nepodarilo.';
}

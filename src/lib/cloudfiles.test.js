import { describe, it, expect } from 'vitest';
import { syncKind } from './cloudfiles.js';

// A pretend Multiflow account (documents + files) shared by two pretend devices.
function account() {
  const docs = {}, files = {};
  return {
    ask: async (m) => {
      if (m.type === 'mf:data:get') return { d: docs[m.key] ?? null };
      if (m.type === 'mf:data:set') { docs[m.key] = m.d; return {}; }
      if (m.type === 'mf:file:put') { files[m.key] = m.blob; return {}; }
      if (m.type === 'mf:file:get') { if (!files[m.key]) throw new Error('Not found'); return { blob: files[m.key] }; }
      throw new Error('unknown ' + m.type);
    },
    files
  };
}
// One device's "My files", shaped like files.js records.
function device() {
  const recs = new Map(), gone = {};
  return {
    recs, gone,
    K: {
      key: 'files', list: async () => [...recs.values()], gone: () => gone,
      put: async (r) => { recs.set(r.id, r); }, del: async (id) => { recs.delete(id); },
      tooBig: (r) => !!(r.blob && r.blob.size > 25 * 1024 * 1024),
      parts: (r) => [['b', r.blob], ['t', r.thumb]].filter(([, x]) => x instanceof Blob),
      meta: (r) => { const m = { ...r }; delete m.blob; delete m.thumb; return m; },
      build: (m, got, t) => ({ ...m, blob: got.b || null, thumb: got.t || null, t })
    }
  };
}
const add = (d, id, text, t) => d.recs.set(id, { id, name: id + '.wav', kind: 'audio', blob: new Blob([text]), thumb: new Blob(['th-' + text]), created: t, t });

describe('files and fonts through Multiflow', () => {
  it('a file added on the PC shows up on the phone, with its contents', async () => {
    const mf = account(), pc = device(), phone = device();
    add(pc, 'a', 'beat', 1000);
    await syncKind(mf, pc.K);
    await syncKind(mf, phone.K);
    const got = phone.recs.get('a');
    expect(got.name).toBe('a.wav');
    expect(await got.blob.text()).toBe('beat');
    expect(await got.thumb.text()).toBe('th-beat');
  });

  it('both devices end with both files', async () => {
    const mf = account(), pc = device(), phone = device();
    add(pc, 'a', 'one', 1000); add(phone, 'b', 'two', 2000);
    await syncKind(mf, pc.K); await syncKind(mf, phone.K); await syncKind(mf, pc.K);
    expect([...pc.recs.keys()].sort()).toEqual(['a', 'b']);
    expect([...phone.recs.keys()].sort()).toEqual(['a', 'b']);
  });

  it('a rename on one device wins over the older name', async () => {
    const mf = account(), pc = device(), phone = device();
    add(pc, 'a', 'one', 1000);
    await syncKind(mf, pc.K); await syncKind(mf, phone.K);
    phone.recs.set('a', { ...phone.recs.get('a'), name: 'renamed.wav', t: 5000 });
    await syncKind(mf, phone.K); await syncKind(mf, pc.K);
    expect(pc.recs.get('a').name).toBe('renamed.wav');
    expect(await pc.recs.get('a').blob.text()).toBe('one');
  });

  it('a deletion reaches the other device and the file does not come back', async () => {
    const mf = account(), pc = device(), phone = device();
    add(pc, 'a', 'one', 1000);
    await syncKind(mf, pc.K); await syncKind(mf, phone.K);
    phone.recs.delete('a'); phone.gone.a = 9000;
    await syncKind(mf, phone.K); await syncKind(mf, pc.K); await syncKind(mf, phone.K);
    expect(pc.recs.has('a')).toBe(false);
    expect(phone.recs.has('a')).toBe(false);
  });

  it('a file that could not be fetched is tried again later, not saved empty', async () => {
    const mf = account(), pc = device(), phone = device();
    add(pc, 'a', 'one', 1000);
    await syncKind(mf, pc.K);
    const saved = { ...mf.files };
    for (const k of Object.keys(mf.files)) delete mf.files[k];
    await syncKind(mf, phone.K);
    expect(phone.recs.has('a')).toBe(false);
    Object.assign(mf.files, saved);
    await syncKind(mf, phone.K);
    expect(await phone.recs.get('a').blob.text()).toBe('one');
  });
});

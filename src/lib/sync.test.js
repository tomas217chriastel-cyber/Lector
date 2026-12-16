import { describe, it, expect, vi } from 'vitest';
vi.mock('./files.js', () => ({ listFiles: async () => [], putRecord: async () => {} }));
import { packProgress, unpackProgress, mergeProgress } from './sync.js';

const a = { v: 1, lessons: { l1: { steps: [true, false], done: false } }, tests: { t1: { best: 50, last: 50, at: 1, runs: 1 } }, exercises: { e1: { status: 'sent' } }, known: { k1: true }, challenges: {}, srs: { k1: { box: 1, due: 5 } }, days: ['2026-12-01'], chat: [{ x: 1 }], lang: 'en' };
const b = { v: 1, lessons: { l1: { steps: [false, true], done: false }, l2: { steps: [true], done: true } }, tests: { t1: { best: 80, last: 30, at: 2, runs: 3 } }, exercises: { e1: { status: 'done' } }, known: { k2: true }, challenges: { '2026-12-02': true }, srs: { k1: { box: 3, due: 9 } }, days: ['2026-12-02'] };

describe('sync', () => {
  it('round-trips progress through a code, without chat', async () => {
    const code = await packProgress(a);
    expect(code).toMatch(/^[zj][\w-]+$/);
    const back = await unpackProgress('https://x.example/Lector/#sync-' + code);
    expect(back.lessons).toEqual(a.lessons);
    expect(back.chat).toBeUndefined();
  });
  it('rejects junk', async () => {
    await expect(unpackProgress('zzzz')).rejects.toBeTruthy();
  });
  it('merges without losing anything', () => {
    const m = mergeProgress(a, b);
    expect(m.lessons.l1).toEqual({ steps: [true, true], done: false });
    expect(m.lessons.l2.done).toBe(true);
    expect(m.tests.t1).toEqual({ best: 80, last: 30, at: 2, runs: 3 });
    expect(m.exercises.e1.status).toBe('done');
    expect(m.known).toEqual({ k1: true, k2: true });
    expect(m.srs.k1.box).toBe(3);
    expect(m.days).toEqual(['2026-12-01', '2026-12-02']);
    expect(m.lang).toBe('en');
  });
});

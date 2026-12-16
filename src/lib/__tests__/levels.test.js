import { describe, it, expect } from 'vitest';
import { appStats, lessonDone, testPassed, PASS } from '../levels.js';
import { content, findLesson, APPS } from '../../data/index.js';

const empty = () => ({ lessons: {}, known: {}, tests: {}, exercises: {}, days: [], challenges: {}, chat: [] });

describe('levels', () => {
  it('starts at zero', () => { expect(appStats(empty(), 'ae').pct).toBe(0); });
  it('reaches 100 % when a program is done', () => {
    for (const { id } of APPS) {
      const p = empty(), c = content(id);
      c.lessons.forEach((l) => { p.lessons[l.id] = { done: true }; });
      c.tests.forEach((t) => { p.tests[t.id] = { best: 1 }; });
      c.exercises.forEach((e) => { p.exercises[e.id] = { status: 'done' }; });
      c.shortcuts.forEach((s) => { p.known[s.id] = true; });
      expect(appStats(p, id).pct).toBeCloseTo(1);
    }
  });
  it('passes a test from 80 %', () => {
    const t = content('ae').tests[0];
    expect(testPassed({ tests: { [t.id]: { best: PASS } } }, t)).toBe(true);
    expect(testPassed({ tests: { [t.id]: { best: PASS - 0.01 } } }, t)).toBe(false);
  });
  it('marks a lesson done only when flagged', () => {
    const l = content('ae').lessons[0];
    expect(lessonDone({ lessons: { [l.id]: { steps: [true] } } }, l)).toBe(false);
  });
});

describe('content', () => {
  it('has unique ids across programs', () => {
    for (const kind of ['lessons', 'tests', 'exercises', 'shortcuts']) {
      const ids = APPS.flatMap((a) => content(a.id)[kind].map((x) => x.id));
      expect(new Set(ids).size).toBe(ids.length);
    }
  });
  it('links lessons to existing tests and exercises', () => {
    for (const { id } of APPS) {
      const c = content(id);
      c.lessons.forEach((l) => {
        expect(c.tests.some((t) => t.id === l.test)).toBe(true);
        expect(c.exercises.some((e) => e.id === l.exercise)).toBe(true);
      });
    }
    expect(findLesson('fl-beat').app).toBe('fl');
  });
  it('gives every text both languages', () => {
    const walk = (x) => {
      if (Array.isArray(x)) return x.forEach(walk);
      if (x && typeof x === 'object') { if ('en' in x || 'sk' in x) { expect(typeof x.en).toBe('string'); expect(typeof x.sk).toBe('string'); } else Object.values(x).forEach(walk); }
    };
    APPS.forEach((a) => walk(content(a.id)));
  });
});

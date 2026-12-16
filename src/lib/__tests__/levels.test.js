import { describe, it, expect } from 'vitest';
import { levelStats, lessonDone, testPassed, PASS } from '../levels.js';
import { LESSONS } from '../../data/lessons.js';
import { TESTS } from '../../data/tests.js';

const empty = () => ({ lessons: {}, known: {}, tests: {}, exercises: {}, days: [], challenges: {}, chat: [] });

describe('levels', () => {
  it('starts at zero', () => {
    expect(levelStats(empty(), 1).pct).toBe(0);
  });
  it('reaches 100 % when level 1 is done', () => {
    const p = empty();
    LESSONS.filter((l) => l.level === 1 && !l.locked).forEach((l) => { p.lessons[l.id] = { done: true }; });
    TESTS.filter((t) => t.level === 1).forEach((t) => { p.tests[t.id] = { best: 1 }; });
    p.exercises = { 'e-lopta': { status: 'done' }, 'e-logo': { status: 'done' }, 'e-pisaci': { status: 'done' }, 'e-strih': { status: 'done' } };
    for (let i = 1; i <= 40; i++) p.known['k1-' + i] = true;
    expect(levelStats(p, 1).pct).toBeCloseTo(1);
  });
  it('passes a test from 80 %', () => {
    const t = TESTS[0];
    expect(testPassed({ tests: { [t.id]: { best: PASS } } }, t)).toBe(true);
    expect(testPassed({ tests: { [t.id]: { best: PASS - 0.01 } } }, t)).toBe(false);
  });
  it('marks a lesson done only when flagged', () => {
    expect(lessonDone({ lessons: { [LESSONS[0].id]: { steps: [true] } } }, LESSONS[0])).toBe(false);
  });
});

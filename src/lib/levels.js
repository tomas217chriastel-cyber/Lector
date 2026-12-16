import { content } from '../data/index.js';

export const PASS = 0.8; // a test counts as passed from 80 %

export function lessonDone(p, l) { return !!(p.lessons[l.id] && p.lessons[l.id].done); }
export function testPassed(p, t) { const r = p.tests[t.id]; return !!(r && r.best >= PASS); }
export function exerciseDone(p, e) { const r = p.exercises[e.id]; return !!(r && r.status === 'done'); }

// Progress in one program as 0–1, plus counts for display.
export function appStats(p, app) {
  const c0 = content(app);
  const c = {
    lessons: [c0.lessons.filter((l) => lessonDone(p, l)).length, c0.lessons.length],
    keys: [c0.shortcuts.filter((k) => p.known[k.id]).length, c0.shortcuts.length],
    tests: [c0.tests.filter((t) => testPassed(p, t)).length, c0.tests.length],
    exercises: [c0.exercises.filter((e) => exerciseDone(p, e)).length, c0.exercises.length]
  };
  const parts = [[c.lessons, 3], [c.exercises, 3], [c.tests, 2], [c.keys, 1]];
  const w = parts.reduce((a, [, x]) => a + x, 0);
  const pct = parts.reduce((a, [[d, n], x]) => a + (n ? d / n : 0) * x, 0) / w;
  return { pct, c };
}

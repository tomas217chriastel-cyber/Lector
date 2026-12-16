import { LESSONS } from '../data/lessons.js';
import { SHORTCUTS } from '../data/shortcuts.js';
import { TESTS } from '../data/tests.js';
import { EXERCISES } from '../data/exercises.js';

export const PASS = 0.8; // a test counts as passed from 80 %

export function lessonDone(p, l) { return !!(p.lessons[l.id] && p.lessons[l.id].done); }
export function testPassed(p, t) { const r = p.tests[t.id]; return !!(r && r.best >= PASS); }
export function exerciseDone(p, e) { const r = p.exercises[e.id]; return !!(r && r.status === 'done'); }

// Progress of one level as 0–1, plus counts for display.
export function levelStats(p, level = 1) {
  const ls = LESSONS.filter((l) => l.level === level && !l.locked);
  const ks = SHORTCUTS[level - 1] || [];
  const ts = TESTS.filter((t) => t.level === level);
  const es = EXERCISES.filter((e) => e.level === level && !e.locked);
  const c = {
    lessons: [ls.filter((l) => lessonDone(p, l)).length, ls.length],
    keys: [ks.filter((k) => p.known[k.id]).length, ks.length],
    tests: [ts.filter((t) => testPassed(p, t)).length, ts.length],
    exercises: [es.filter((e) => exerciseDone(p, e)).length, es.length]
  };
  // lessons and exercises weigh most, shortcuts least per item
  const parts = [[c.lessons, 3], [c.exercises, 3], [c.tests, 2], [c.keys, 1]];
  const w = parts.reduce((a, [, x]) => a + x, 0);
  const pct = parts.reduce((a, [[d, n], x]) => a + (n ? d / n : 0) * x, 0) / w;
  return { pct, c };
}

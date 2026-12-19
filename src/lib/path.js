// Learning path (foundation): a small daily plan built from the learner's goals
// and progress, plus streak numbers. No grades, just what to do next.
import { pick } from '../data/index.js';
import { forGoals } from '../data/goals.js';
import { lessonDone, exerciseDone, PASS } from './levels.js';
import { dueCount } from './srs.js';

const key = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

// Up to three steps for today: the next lesson for your goals, its test or
// exercise once the lesson is done, and shortcut reviews that are due.
export function dailyPlan(p, app = 'all', now = Date.now()) {
  const goals = app === 'all' ? (p.goals || {}) : { [app]: (p.goals || {})[app] || [] };
  const { top, rest } = forGoals(pick(app, 'lessons'), goals);
  const lessons = [...top, ...rest];
  const out = [];
  const next = lessons.find((l) => !lessonDone(p, l));
  if (next) out.push({ kind: 'lesson', id: next.id, app: next._app, title: next.title, mins: next.mins, href: '#lesson-' + next.id });
  const done = lessons.filter((l) => lessonDone(p, l));
  for (const l of done) {
    const tests = pick(l._app, 'tests'), ex = pick(l._app, 'exercises');
    const tst = tests.find((x) => x.id === l.test);
    if (tst && !(p.tests[tst.id] && p.tests[tst.id].best >= PASS)) { out.push({ kind: 'test', id: tst.id, app: l._app, title: tst.title, href: '#test-' + tst.id }); break; }
    const e = ex.find((x) => x.id === l.exercise);
    if (e && !exerciseDone(p, e)) { out.push({ kind: 'exercise', id: e.id, app: l._app, title: e.title, mins: e.mins, href: '#exercise-' + e.id }); break; }
  }
  const srs = p.srs || {};
  const due = dueCount(pick(app, 'shortcuts').filter((s) => srs[s.id]), srs, now); // only ones already learned
  if (due > 0) out.push({ kind: 'review', n: due, href: '#shortcuts' });
  return out.slice(0, 3);
}

// current streak, best ever, and active days in the last 7
export function streakStats(days, today = new Date()) {
  const set = new Set(days || []);
  const d = new Date(today);
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let cur = 0;
  while (set.has(key(d))) { cur++; d.setDate(d.getDate() - 1); }
  const sorted = [...set].sort();
  let best = 0, run = 0, prev = null;
  for (const s of sorted) {
    const t = new Date(s + 'T12:00:00');
    run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1;
    best = Math.max(best, run); prev = t;
  }
  let week = 0;
  for (let i = 0; i < 7; i++) { const w = new Date(today); w.setDate(w.getDate() - i); if (set.has(key(w))) week++; }
  return { cur, best: Math.max(best, cur), week };
}

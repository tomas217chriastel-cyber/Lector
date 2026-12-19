import { describe, it, expect } from 'vitest';
import { newProject, addTo, removeFrom, projectsOf, prune } from '../projects.js';
import { streakStats, dailyPlan } from '../path.js';
import { registerTool, toolsFor, toolById } from '../toolSlots.js';
import { forGoals, GOALS } from '../../data/goals.js';
import { pick, APP_IDS } from '../../data/index.js';
import { FRESH } from '../store.jsx';

describe('projects', () => {
  it('adds, removes and prunes items', () => {
    let l = [newProject('Client A'), newProject('Client B')];
    const [a, b] = l;
    l = addTo(l, a.id, 'files', 'f1'); l = addTo(l, a.id, 'files', 'f1'); l = addTo(l, b.id, 'boards', 'b1');
    expect(l[0].files).toEqual(['f1']);
    expect(projectsOf(l, 'boards', 'b1').map((x) => x.name)).toEqual(['Client B']);
    l = removeFrom(l, a.id, 'files', 'f1');
    expect(l[0].files).toEqual([]);
    l = prune(addTo(l, a.id, 'files', 'gone'), { files: [], boards: ['b1'] });
    expect(l[0].files).toEqual([]); expect(l[1].boards).toEqual(['b1']);
    expect(() => addTo(l, a.id, 'nope', 'x')).toThrow();
  });
});

describe('streaks', () => {
  it('counts current, best and this week', () => {
    const today = new Date('2026-12-19T10:00:00');
    const s = streakStats(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-17', '2026-12-18', '2026-12-19'], today);
    expect(s).toEqual({ cur: 3, best: 4, week: 3 });
    expect(streakStats(['2026-12-18'], today).cur).toBe(1); // alive until midnight
    expect(streakStats([], today)).toEqual({ cur: 0, best: 0, week: 0 });
  });
});

describe('daily plan', () => {
  it('starts with the first lesson for your goals', () => {
    const p = { ...structuredClone(FRESH), goals: { ae: ['vfx'] } };
    const plan = dailyPlan(p, 'ae');
    expect(plan[0].kind).toBe('lesson');
    const l = pick('ae', 'lessons').find((x) => x.id === plan[0].id);
    expect(!l.goals || l.goals.includes('vfx')).toBe(true);
  });
  it('offers the test after a finished lesson', () => {
    const first = pick('ae', 'lessons')[0];
    const p = { ...structuredClone(FRESH), lessons: { [first.id]: { done: true } } };
    expect(dailyPlan(p, 'ae').some((x) => x.kind === 'test' || x.kind === 'exercise')).toBe(true);
  });
});

describe('goals', () => {
  it('every goal tag in content exists', () => {
    for (const app of APP_IDS) for (const kind of ['lessons', 'tests', 'exercises', 'challenges']) for (const x of pick(app, kind)) {
      for (const g of x.goals || []) expect(GOALS[app].map((y) => y.id), app + ' ' + x.id).toContain(g);
    }
  });
  it('puts basics and matches first', () => {
    const list = [{ id: 'a', _app: 'ae' }, { id: 'b', _app: 'ae', goals: ['vfx'] }, { id: 'c', _app: 'ae', goals: ['mg'] }];
    expect(forGoals(list, { ae: ['mg'] })).toEqual({ top: [list[0], list[2]], rest: [list[1]] });
    expect(forGoals(list, {}).rest).toEqual([]);
  });
  it('every program has 2+ lessons per goal', () => {
    for (const app of APP_IDS) for (const g of GOALS[app]) {
      expect(pick(app, 'lessons').filter((l) => (l.goals || []).includes(g.id)).length, app + ' ' + g.id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('tool slots', () => {
  it('registers and filters by program', () => {
    registerTool({ id: 'x-test', n: 'X', d: 'x', apps: ['fl'], C: () => null });
    expect(toolById('x-test').glyph).toBe('•');
    expect(toolsFor('fl').some((x) => x.id === 'x-test')).toBe(true);
    expect(toolsFor('ae').some((x) => x.id === 'x-test')).toBe(false);
    expect(() => registerTool({ id: 'bad' })).toThrow();
  });
});

describe('content', () => {
  it('ids are unique across programs and links resolve', () => {
    for (const kind of ['lessons', 'tests', 'exercises', 'challenges']) {
      const ids = pick('all', kind).map((x) => x.id);
      expect(new Set(ids).size, kind).toBe(ids.length);
    }
    for (const app of APP_IDS) {
      const tests = new Set(pick(app, 'tests').map((x) => x.id)), ex = new Set(pick(app, 'exercises').map((x) => x.id)), ls = new Set(pick(app, 'lessons').map((x) => x.id));
      for (const l of pick(app, 'lessons')) {
        if (l.test) expect(tests.has(l.test), l.id + ' test').toBe(true);
        if (l.exercise) expect(ex.has(l.exercise), l.id + ' exercise').toBe(true);
        expect(l.steps.length, l.id).toBeGreaterThan(2);
        for (const v of l.videos || []) expect(!!(v.id || v.q), l.id + ' video').toBe(true);
      }
      for (const c of pick(app, 'challenges')) { if (c.lesson) expect(ls.has(c.lesson), c.id).toBe(true); if (c.test) expect(tests.has(c.test), c.id).toBe(true); }
      for (const tt of pick(app, 'tests')) for (const q of tt.questions) {
        if (q.type === 'choice') { expect(q.a).toBeGreaterThanOrEqual(0); expect(q.a).toBeLessThan(q.opts.length); }
        if (q.type === 'keys') { expect(q.w).toBeTruthy(); expect(q.m).toBeTruthy(); }
      }
    }
  });
});

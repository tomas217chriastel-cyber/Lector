import * as ae from './ae.js';
import * as pr from './pr.js';
import * as fl from './fl.js';

export const APPS = [
  { id: 'ae', name: 'After Effects', short: 'Ae' },
  { id: 'pr', name: 'Premiere Pro', short: 'Pr' },
  { id: 'fl', name: 'FL Studio', short: 'Fl' }
];
const SETS = { ae, pr, fl };
export const appName = (id) => (APPS.find((a) => a.id === id) || APPS[0]).name;

// A shortcut quiz built from the app's own list: 10 keyboard-only shortcuts.
function keysTest(app) {
  const list = SETS[app].shortcuts.filter((s) => !s.noQuiz && !/klik|click/i.test(s.w)).slice(0, 40);
  const step = Math.max(1, Math.floor(list.length / 10));
  const pick = list.filter((_, i) => i % step === 0).slice(0, 10);
  return {
    id: 'keys-' + app, title: { en: 'Shortcut quiz', sk: 'Kvíz skratiek' }, lesson: null, keys: true,
    questions: pick.map((s) => ({ type: 'keys', q: s.a, w: s.w, m: s.m, why: { en: s.a.en + ': ' + s.w, sk: s.a.sk + ': ' + s.w } }))
  };
}

const cache = {};
export function content(app) {
  const id = SETS[app] ? app : 'ae';
  if (!cache[id]) { const s = SETS[id]; cache[id] = { ...s, app: id, tests: [...s.tests, keysTest(id)], challenges: s.challenges.map((c, i) => ({ id: id + '-ch' + i, ...c })) }; }
  return cache[id];
}

// Find an item by id in any app (deep links work whichever app is selected).
function find(kind, id) {
  for (const a of APPS) { const x = content(a.id)[kind].find((i) => i.id === id); if (x) return { item: x, app: a.id }; }
  return { item: null, app: null };
}
export const findLesson = (id) => find('lessons', id);
export const findTest = (id) => find('tests', id);
export const findExercise = (id) => find('exercises', id);

// Items of one kind from one program, or from all three ('all'); each carries its program in _app.
export const APP_IDS = ['ae', 'pr', 'fl'];
const merged = {};
export function pick(app, kind) {
  const ids = app === 'all' ? APP_IDS : [SETS[app] ? app : 'ae'];
  const k = ids.join() + kind;
  if (!merged[k]) merged[k] = ids.flatMap((a) => content(a)[kind].map((x) => ({ ...x, _app: a })));
  return merged[k];
}
export const shortOf = (id) => (APPS.find((a) => a.id === id) || { short: '' }).short;

export function challengeOf(app, dateStr) {
  const list = pick(app, 'challenges');
  const n = dateStr.split('-').reduce((a, b) => a * 31 + Number(b), 7);
  return list[n % list.length];
}

// a video is either a fixed YouTube id or a search (q) that always finds current tutorials
export const ytUrl = (v) => (v.id ? 'https://www.youtube.com/watch?v=' + v.id : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(v.q));
export function keysOf(s, os) { return os === 'mac' ? s.m : s.w; }

// split "Ctrl + Shift + Z / Cmd" into caps and separators
export function capsOf(str) {
  const out = [];
  str.split(' / ').forEach((alt, ai) => {
    if (ai) out.push({ sep: '/' });
    alt.split(' + ').forEach((k, i) => { if (i) out.push({ sep: '+' }); out.push({ key: k }); });
  });
  return out;
}

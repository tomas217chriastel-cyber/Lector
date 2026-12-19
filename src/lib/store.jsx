import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { progressStore } from './platform.js';

const EMPTY = { v: 1, os: null, lessons: {}, known: {}, tests: {}, exercises: {}, days: [], challenges: {}, chat: [], gen: null, srs: {}, lang: 'en', app: 'all', goals: {}, boards: [], chDone: {} };
export const FRESH = EMPTY;

export function today() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

export function streak(days) {
  const set = new Set(days);
  let n = 0;
  const d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1); // streak still alive until midnight
  for (;;) {
    const k = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (!set.has(k)) break;
    n++; d.setDate(d.getDate() - 1);
  }
  return n;
}

const Ctx = createContext(null);

export function ProgressProvider({ children }) {
  const [p, setP] = useState(EMPTY);
  const [status, setStatus] = useState('loading'); // loading | ready
  const [where, setWhere] = useState('browser');
  const storeRef = useRef(null);
  const timer = useRef(null);

  useEffect(() => {
    let alive = true;
    progressStore().then(async (s) => {
      storeRef.current = s;
      const data = await s.load();
      if (!alive) return;
      setWhere(s.where);
      if (data) setP({ ...EMPTY, ...data });
      setStatus('ready');
      // saved on another device (through Multiflow): show it here too
      if (s.onRemote) s.onRemote((d) => { if (alive) setP({ ...EMPTY, ...d }); });
    });
    return () => { alive = false; };
  }, []);

  // change(fn): fn gets a draft copy and returns nothing; saved after a short pause
  const change = useCallback((fn) => {
    setP((prev) => {
      const next = structuredClone(prev);
      fn(next);
      const t = today();
      if (!next.days.includes(t)) next.days = [...next.days, t].slice(-400);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => storeRef.current && storeRef.current.save(next), 700);
      return next;
    });
  }, []);


  // reset(): wipe progress but keep personal settings
  const reset = useCallback(() => change((d) => { const keep = { os: d.os, lang: d.lang, app: d.app, goals: d.goals, boards: d.boards }; Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, structuredClone(EMPTY), keep, { days: [] }); }), [change]);

  const value = useMemo(() => ({ p, change, reset, status, where }), [p, change, reset, status, where]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress() {
  return useContext(Ctx);
}

export function useOS() {
  const { p, change } = useProgress();
  const guess = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? 'mac' : 'win';
  const os = p.os || guess;
  return [os, (v) => change((d) => { d.os = v; })];
}

export function useApp() {
  const { p, change } = useProgress();
  const app = ['all', 'ae', 'pr', 'fl'].includes(p.app) ? p.app : 'all';
  return [app, (v) => change((d) => { d.app = v; })];
}

// Goals per program ({ ae: ['mg', 'kt'] }); undefined until the learner has answered once.
export function useGoals() {
  const { p, change } = useProgress();
  const goals = p.goals || {};
  return [goals, (app, list) => change((d) => { d.goals = { ...(d.goals || {}), [app]: list }; })];
}

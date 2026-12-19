import { useEffect, useState } from 'react';
// Light / dark / system. A device setting (not synced): kept in localStorage and
// applied on <html data-theme>. index.html applies it before the first paint.
const KEY = 'lector-theme';
const mq = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: light)');

export function themeChoice() {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' ? v : 'system'; } catch { return 'system'; }
}
export function resolved(choice = themeChoice()) {
  if (choice !== 'system') return choice;
  const m = mq();
  return m && m.matches ? 'light' : 'dark';
}
export function applyTheme(choice = themeChoice()) {
  const r = resolved(choice);
  document.documentElement.dataset.theme = r;
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.content = r === 'light' ? '#f7f7f8' : '#0b0b0c';
}

const subs = new Set();
export function useTheme() {
  const [choice, setChoice] = useState(themeChoice);
  useEffect(() => {
    const on = (v) => setChoice(v);
    subs.add(on);
    const m = mq();
    const sys = () => { if (themeChoice() === 'system') applyTheme('system'); };
    m && m.addEventListener && m.addEventListener('change', sys);
    return () => { subs.delete(on); m && m.removeEventListener && m.removeEventListener('change', sys); };
  }, []);
  const set = (v) => {
    try { if (v === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch { /* blocked */ }
    applyTheme(v);
    subs.forEach((f) => f(v));
  };
  return [choice, set];
}

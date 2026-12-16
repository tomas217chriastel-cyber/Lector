// "Install app": Chrome and Edge fire beforeinstallprompt; we keep it for the menu button.
import { useEffect, useState } from 'react';

let deferred = null;
const subs = new Set();
const emit = () => subs.forEach((f) => f());

export function initInstall() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; emit(); });
  window.addEventListener('appinstalled', () => { deferred = null; emit(); });
}

export const installed = () => window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: window-controls-overlay)').matches || navigator.standalone === true;

export function useInstall() {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump((n) => n + 1); subs.add(f); return () => subs.delete(f); }, []);
  if (!deferred || installed()) return null;
  return async () => { const e = deferred; deferred = null; emit(); e.prompt(); try { await e.userChoice; } catch { /* dismissed */ } };
}

import { useEffect, useState } from 'react';

// Hash routes are single names such as #skratky or #lekcia-keyframy
// (claude.ai passes only a plain #name between the page and its URL).
export function parseHash() {
  const h = (typeof location !== 'undefined' ? location.hash : '').replace(/^#/, '');
  const known = ['lekcia-', 'test-', 'cvicenie-'];
  for (const k of known) if (h.startsWith(k)) return { page: k.slice(0, -1), id: h.slice(k.length) };
  return { page: h || 'domov', id: null };
}

export function useRoute() {
  const [r, setR] = useState(parseHash);
  useEffect(() => {
    const on = () => { setR(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export const go = (name) => { location.hash = name; };

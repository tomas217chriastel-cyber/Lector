import { capsOf } from '../data/shortcuts.js';

export const Arrow = ({ size = 16 }) => (
  <svg className="arr" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const Spark = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" /></svg>
);
export const Check = ({ size = 14, color = '#0b0b0c' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg>
);
export const Chevron = ({ dir = 'right' }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={dir === 'left' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'} /></svg>
);
export const Upload = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M12 16V4M6 10l6-6 6 6M4 20h16" /></svg>
);
export const Send = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 12l16-8-6 16-2-6z" /></svg>
);
export const Lock = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 018 0v3" /></svg>
);
export const Logo = () => (
  <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><polygon points="17,2 29,13 17,32 5,13" fill="#a78bfa" /><polygon points="17,2 17,32 5,13" fill="#7c3aed" /><polygon points="17,2 29,13 17,17 5,13" fill="#ddd6fe" /></svg>
);

export function Caps({ keys, xl, press }) {
  return (
    <span className="caps" style={xl ? { gap: 13 } : null}>
      {capsOf(keys).map((c, i) => c.sep
        ? <span key={i} className="sep">{c.sep}</span>
        : <span key={i} className={'cap' + (xl ? ' xl' : '') + (press ? ' press' : '')}>{c.key}</span>)}
    </span>
  );
}

// Big headline whose words rise out of a mask one by one
export function Rise({ text, delay = 300, accent }) {
  return text.split(' ').map((w, i) => (
    <span key={i}>{i > 0 && ' '}<span className="mk"><span style={{ animationDelay: delay + i * 80 + 'ms', color: accent === i ? 'var(--vi)' : undefined }}>{w}</span></span></span>
  ));
}

export const pad = (n) => String(n).padStart(2, '0');

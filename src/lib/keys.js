// Turn a KeyboardEvent into the same text the data uses, e.g. "Ctrl + Shift + D".
const NAMES = { ' ': 'Space', Spacebar: 'Space', PageDown: 'Page Down', PageUp: 'Page Up', ArrowRight: '→', ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc' };

const CODES = { BracketLeft: '[', BracketRight: ']', Slash: '/', Backslash: '\\', Quote: "'", Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Semicolon: ';' };

export function comboOf(e, os) {
  const k = e.key;
  if (['Control', 'Shift', 'Alt', 'Meta', 'OS'].includes(k)) return null;
  const mods = [];
  if (os === 'mac') { if (e.metaKey) mods.push('Cmd'); if (e.ctrlKey) mods.push('Ctrl'); if (e.altKey) mods.push('Opt'); }
  else { if (e.ctrlKey || e.metaKey) mods.push('Ctrl'); if (e.altKey) mods.push('Alt'); }
  if (e.shiftKey) mods.push('Shift');
  let main = NAMES[k] || k;
  // with Alt/Opt or Shift the produced character changes; fall back to the physical key
  if (e.code && /^Key[A-Z]$/.test(e.code)) main = e.code.slice(3);
  else if (e.code && /^Digit\d$/.test(e.code)) main = e.code.slice(5);
  else if (CODES[e.code]) main = CODES[e.code];
  else if (main.length === 1) main = main.toUpperCase();
  return [...mods, main].join(' + ');
}

// Does the pressed combo match the expected text (which may hold alternatives "K / J")?
export function matches(pressed, expected) {
  if (!pressed) return false;
  const norm = (s) => s.split(' + ').map((x) => x.trim()).sort().join('+').toLowerCase();
  return expected.split(' / ').some((alt) => norm(alt) === norm(pressed));
}

// Typed answer, e.g. "ctrl shift s", "cmd+opt+n", "⌘⇧K", "space" -> "Ctrl + Shift + S".
// Works on phones, where shortcuts can't be pressed.
const ALIAS = {
  ctrl: 'Ctrl', control: 'Ctrl', ctl: 'Ctrl', strg: 'Ctrl', '^': 'Ctrl', cmd: 'Cmd', command: 'Cmd', '⌘': 'Cmd', meta: 'Cmd', win: 'Cmd',
  alt: 'Alt', opt: 'Opt', option: 'Opt', '⌥': 'Opt', shift: 'Shift', '⇧': 'Shift', shft: 'Shift',
  space: 'Space', spacebar: 'Space', esc: 'Esc', escape: 'Esc', enter: 'Enter', return: 'Enter', '↵': 'Enter', tab: 'Tab',
  del: 'Delete', delete: 'Delete', backspace: 'Backspace', bksp: 'Backspace', home: 'Home', end: 'End',
  pgup: 'Page Up', pageup: 'Page Up', pgdn: 'Page Down', pagedown: 'Page Down',
  left: '←', right: '→', up: '↑', down: '↓', '←': '←', '→': '→', '↑': '↑', '↓': '↓', plus: '+', minus: '-', comma: ',', period: '.', dot: '.'
};
export function parseTyped(text, os) {
  let s = String(text || '').trim();
  if (!s) return null;
  // split glued symbols like ⌘⇧K into parts
  s = s.replace(/([⌘⇧⌥^])/g, ' $1 ');
  const parts = s.split(/\s*\+\s*|\s+|(?<=[a-z0-9])-(?=[a-z0-9])/i).filter(Boolean);
  if (/\+\s*\+$/.test(String(text).trim()) || /^\+$/.test(String(text).trim())) parts.push('+');
  const mods = [], keys = [];
  for (const raw of parts) {
    const low = raw.toLowerCase();
    let k = ALIAS[low] || (/^f\d{1,2}$/i.test(raw) ? raw.toUpperCase() : raw.length === 1 ? raw.toUpperCase() : raw[0].toUpperCase() + raw.slice(1).toLowerCase());
    if (os !== 'mac' && (k === 'Cmd')) k = 'Ctrl';
    if (os !== 'mac' && k === 'Opt') k = 'Alt';
    if (os === 'mac' && k === 'Alt') k = 'Opt';
    if (['Ctrl', 'Cmd', 'Alt', 'Opt', 'Shift'].includes(k)) { if (!mods.includes(k)) mods.push(k); } else keys.push(k);
  }
  if (!keys.length && !mods.length) return null;
  return [...mods, ...keys].join(' + ');
}

// Typed match is forgiving about Ctrl vs Cmd and Alt vs Opt (people mix them up on the other system).
export function matchesTyped(typed, expected) {
  if (!typed) return false;
  const loose = (s) => s.replace(/\bCmd\b/g, 'Ctrl').replace(/\bOpt\b/g, 'Alt');
  return matches(typed, expected) || expected.split(' / ').some((alt) => matches(loose(typed), loose(alt)));
}

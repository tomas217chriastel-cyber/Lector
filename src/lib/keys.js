// Turn a KeyboardEvent into the same text the data uses, e.g. "Ctrl + Shift + D".
const NAMES = { ' ': 'Medzerník', Spacebar: 'Medzerník', PageDown: 'Page Down', PageUp: 'Page Up', ArrowRight: '→', ArrowLeft: '←', ArrowUp: '↑', ArrowDown: '↓', Escape: 'Esc' };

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

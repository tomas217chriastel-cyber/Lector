import { describe, it, expect } from 'vitest';
import { comboOf, matches } from '../keys.js';
import { content, APPS } from '../../data/index.js';
const ALL = APPS.flatMap((a) => content(a.id).shortcuts);

const ev = (key, code, mods = {}) => ({ key, code, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...mods });

describe('comboOf', () => {
  it('reads Windows modifiers', () => {
    expect(comboOf(ev('d', 'KeyD', { ctrlKey: true, shiftKey: true }), 'win')).toBe('Ctrl + Shift + D');
  });
  it('reads Mac modifiers', () => {
    expect(comboOf(ev('n', 'KeyN', { metaKey: true, altKey: true }), 'mac')).toBe('Cmd + Opt + N');
  });
  it('uses the physical key when Alt or Shift change the character', () => {
    expect(comboOf(ev('“', 'BracketLeft', { altKey: true }), 'win')).toBe('Alt + [');
    expect(comboOf(ev('?', 'Slash', { ctrlKey: true, shiftKey: true }), 'win')).toBe('Ctrl + Shift + /');
  });
  it('names special keys', () => {
    expect(comboOf(ev(' ', 'Space'), 'win')).toBe('Space');
    expect(comboOf(ev('F9', 'F9'), 'win')).toBe('F9');
  });
  it('ignores a lone modifier', () => {
    expect(comboOf(ev('Shift', 'ShiftLeft', { shiftKey: true }), 'win')).toBeNull();
  });
});

describe('matches', () => {
  it('ignores the order of keys', () => {
    expect(matches('Shift + Ctrl + D', 'Ctrl + Shift + D')).toBe(true);
  });
  it('accepts any alternative', () => {
    expect(matches('J', 'K / J')).toBe(true);
    expect(matches('Ctrl + Shift + /', 'Ctrl + M / Ctrl + Shift + /')).toBe(true);
    expect(matches('Ctrl + D', 'K / J')).toBe(false);
  });
  it('rejects nothing pressed', () => {
    expect(matches(null, 'V')).toBe(false);
  });
});

describe('shortcut data', () => {
  it('fills both Windows and Mac keys', () => {
    for (const s of ALL) { expect(s.w).toBeTruthy(); expect(s.m).toBeTruthy(); }
  });
  it('has a 10-question key quiz per program whose answers can be pressed', () => {
    for (const a of APPS) {
      const q = content(a.id).tests.find((t) => t.keys).questions;
      expect(q).toHaveLength(10);
      q.forEach((x) => expect(x.w).not.toMatch(/Fwd/));
    }
  });
});

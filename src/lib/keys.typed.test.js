import { describe, it, expect } from 'vitest';
import { parseTyped, matchesTyped } from './keys.js';
describe('typed shortcuts', () => {
  it('parses common forms', () => {
    expect(parseTyped('ctrl shift s', 'win')).toBe('Ctrl + Shift + S');
    expect(parseTyped('Ctrl+Alt+Del', 'win')).toBe('Ctrl + Alt + Delete');
    expect(parseTyped('cmd+opt+n', 'mac')).toBe('Cmd + Opt + N');
    expect(parseTyped('⌘⇧K', 'mac')).toBe('Cmd + Shift + K');
    expect(parseTyped('space', 'win')).toBe('Space');
    expect(parseTyped('f9', 'win')).toBe('F9');
    expect(parseTyped('ctrl -', 'win')).toBe('Ctrl + -');
  });
  it('matches in any order and across systems', () => {
    expect(matchesTyped(parseTyped('shift ctrl r', 'win'), 'Ctrl + Shift + R')).toBe(true);
    expect(matchesTyped(parseTyped('ctrl z', 'mac'), 'Cmd + Z')).toBe(true);
    expect(matchesTyped(parseTyped('ctrl x', 'win'), 'Ctrl + Z')).toBe(false);
    expect(matchesTyped(parseTyped('j', 'win'), 'K / J')).toBe(true);
  });
});

import { describe, it, expect } from 'vitest';
import { pluralForm, word } from '../i18n.jsx';

describe('plurals', () => {
  it('uses three Slovak forms', () => {
    expect([0, 1, 2, 4, 5, 11, 22].map((n) => word(n, 'day', 'sk'))).toEqual(['dní', 'deň', 'dni', 'dni', 'dní', 'dní', 'dní']);
    expect(word(3, 'item', 'sk')).toBe('položky');
    expect(word(7, 'question', 'sk')).toBe('otázok');
  });
  it('uses two English forms', () => {
    expect(word(1, 'lesson', 'en')).toBe('lesson');
    expect(word(0, 'lesson', 'en')).toBe('lessons');
    expect(pluralForm('en', 2)).toBe(1);
  });
});

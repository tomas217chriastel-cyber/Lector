import { describe, it, expect } from 'vitest';
import { review, pickNext, dueCount, INTERVALS } from '../srs.js';

const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];

describe('srs', () => {
  it('moves a card up a box when answered right', () => {
    const c = review(undefined, true, 0);
    expect(c).toEqual({ box: 1, due: INTERVALS[1] });
    expect(review(c, true, 0).box).toBe(2);
  });
  it('drops a card to box 0 when missed', () => {
    expect(review({ box: 4, due: 0 }, false, 100)).toEqual({ box: 0, due: 100 });
  });
  it('picks due cards before later ones', () => {
    const srs = { b: { box: 2, due: 10_000 }, c: { box: 0, due: 0 } };
    expect(pickNext(list, srs, 'a', 5).id).toBe('c');
  });
  it('never repeats the current card when another exists', () => {
    expect(pickNext(list, {}, 'a', 0).id).not.toBe('a');
  });
  it('counts due cards', () => {
    expect(dueCount(list, { a: { box: 3, due: 999 } }, 5)).toBe(2);
  });
});

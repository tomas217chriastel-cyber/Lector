// Spaced repetition for shortcuts (a small Leitner box system).
// p.srs[id] = { box: 0..5, due: ms timestamp }. Box 0 = don't know it yet.
const MIN = 60 * 1000, DAY = 24 * 60 * MIN;
export const INTERVALS = [0, 10 * MIN, 60 * MIN, DAY, 3 * DAY, 7 * DAY];

export function review(card, ok, now = Date.now()) {
  const box = ok ? Math.min(5, ((card && card.box) || 0) + 1) : 0;
  return { box, due: now + INTERVALS[box] };
}

export const isDue = (card, now = Date.now()) => !card || card.due <= now;

// Next shortcut to practise: due cards first (lowest box first), then the one due soonest.
export function pickNext(list, srs, currentId, now = Date.now()) {
  const pool = list.filter((s) => s.id !== currentId);
  if (!pool.length) return list[0] || null;
  const rank = (s) => {
    const c = srs[s.id];
    if (isDue(c, now)) return [0, c ? c.box : -1, c ? c.due : 0];
    return [1, c.due, 0];
  };
  return pool.slice().sort((a, b) => {
    const x = rank(a), y = rank(b);
    for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
    return 0;
  })[0];
}

export const dueCount = (list, srs, now = Date.now()) => list.filter((s) => isDue(srs[s.id], now)).length;

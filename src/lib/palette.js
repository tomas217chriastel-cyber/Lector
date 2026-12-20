// Site colours taken from the learner's own pictures.

const hex2 = (n) => Math.round(Math.min(255, Math.max(0, n))).toString(16).padStart(2, '0');
export function hslHex(h, s, l) {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
  return '#' + hex2(f(0) * 255) + hex2(f(8) * 255) + hex2(f(4) * 255);
}
export function rgbHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h = (h * 60 + 360) % 360;
  return { h, s, l };
}

// rgba pixels → colour buckets (4 bits a channel), most common first.
export function bucketsOf(data, step = 4) {
  const m = new Map();
  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] < 128) continue;
    const key = (data[i] >> 4) << 8 | (data[i + 1] >> 4) << 4 | (data[i + 2] >> 4);
    const b = m.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    b.r += data[i]; b.g += data[i + 1]; b.b += data[i + 2]; b.n++;
    m.set(key, b);
  }
  return [...m.values()].map((b) => ({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n, n: b.n })).sort((a, b) => b.n - a.n);
}

// buckets → { bg, text, muted, accent, card }. dark: keep a dark page.
export function paletteFrom(buckets, dark = true) {
  if (!buckets.length) return null;
  const hs = buckets.map((b) => ({ ...rgbHsl(b.r, b.g, b.b), n: b.n }));
  const total = hs.reduce((a, x) => a + x.n, 0);
  // the page takes the most common colour's hue, kept quiet
  const base = hs[0];
  // the accent: common enough, colourful, not near black or white
  const acc = hs.reduce((best, x) => {
    const score = Math.sqrt(x.n / total) * x.s * (1 - Math.abs(x.l - 0.5) * 1.6);
    return score > best.score ? { x, score } : best;
  }, { x: null, score: 0 }).x || base;
  const h = base.h, sb = Math.min(base.s, 0.28);
  const al = dark ? Math.min(0.74, Math.max(0.58, acc.l)) : Math.min(0.46, Math.max(0.34, acc.l));
  return {
    bg: hslHex(h, sb, dark ? 0.06 : 0.96),
    card: hslHex(h, sb, dark ? 0.11 : 0.91),
    text: hslHex(h, Math.min(sb, 0.12), dark ? 0.95 : 0.08),
    muted: hslHex(h, Math.min(sb, 0.1), dark ? 0.64 : 0.4),
    accent: hslHex(acc.h, Math.max(0.55, Math.min(0.9, acc.s)), al)
  };
}

// Reads small copies of the pictures in the browser.
export async function bucketsOfImages(urls) {
  const all = [];
  for (const u of urls.slice(0, 12)) {
    try {
      const img = new Image();
      await new Promise((ok, bad) => { img.onload = ok; img.onerror = bad; img.src = u; });
      const c = document.createElement('canvas'); c.width = 48; c.height = 48;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 48, 48);
      all.push(...bucketsOf(x.getImageData(0, 0, 48, 48).data, 1));
    } catch { /* skip a picture that will not load */ }
  }
  return all.sort((a, b) => b.n - a.n);
}

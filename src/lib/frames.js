import { t } from './i18n.jsx';

// Pull N evenly spaced frames out of a video file the learner picks, or use a
// single image as is. Everything happens in the browser; only small JPEGs go to Claude.
export async function extractFrames(file, n = 8, width = 640) {
  if (file.type.startsWith('image/')) return imageFrame(file, width * 2);
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  await new Promise((ok, bad) => { v.onloadeddata = ok; v.onerror = () => bad(new Error(t('errVideo'))); });
  const dur = v.duration;
  if (!isFinite(dur) || dur <= 0) throw new Error(t('errVideo'));
  const h = Math.round((v.videoHeight / v.videoWidth) * width) || 360;
  const c = document.createElement('canvas'); c.width = width; c.height = h;
  const g = c.getContext('2d');
  const out = [];
  for (let i = 0; i < n; i++) {
    const tm = Math.min(dur - 0.05, (dur * (i + 0.5)) / n);
    await new Promise((ok) => { v.onseeked = ok; v.currentTime = tm; });
    g.drawImage(v, 0, 0, width, h);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
    out.push({ t: tm, blob, url: URL.createObjectURL(blob) });
  }
  URL.revokeObjectURL(url);
  return { frames: out, duration: dur, width: v.videoWidth, height: v.videoHeight };
}

async function imageFrame(file, max) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  await new Promise((ok, bad) => { img.onload = ok; img.onerror = () => bad(new Error(t('errImage'))); img.src = url; });
  const k = Math.min(1, max / img.naturalWidth);
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
  URL.revokeObjectURL(url);
  return { frames: [{ t: 0, blob, url: URL.createObjectURL(blob) }], duration: 0, width: img.naturalWidth, height: img.naturalHeight, image: true };
}

export const fmtT = (s) => s.toFixed(1) + ' s';

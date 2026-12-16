// Pull N evenly spaced frames out of a video file the learner picks.
// Everything happens in the browser: the video never leaves the device,
// only these small JPEG frames go to Claude.
export async function extractFrames(file, n = 8, width = 640) {
  const url = URL.createObjectURL(file);
  const v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = url;
  await new Promise((ok, bad) => { v.onloadeddata = ok; v.onerror = () => bad(new Error('Video sa nedá prečítať. Skús .mp4 (H.264).')); });
  const dur = v.duration;
  if (!isFinite(dur) || dur <= 0) throw new Error('Video nemá čitateľnú dĺžku.');
  const h = Math.round((v.videoHeight / v.videoWidth) * width) || 360;
  const c = document.createElement('canvas'); c.width = width; c.height = h;
  const g = c.getContext('2d');
  const out = [];
  for (let i = 0; i < n; i++) {
    const t = Math.min(dur - 0.05, (dur * (i + 0.5)) / n);
    await new Promise((ok) => { v.onseeked = ok; v.currentTime = t; });
    g.drawImage(v, 0, 0, width, h);
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.82));
    out.push({ t, blob, url: URL.createObjectURL(blob) });
  }
  URL.revokeObjectURL(url);
  return { frames: out, duration: dur, width: v.videoWidth, height: v.videoHeight };
}

export const fmtT = (t) => t.toFixed(1).replace('.', ',') + ' s';

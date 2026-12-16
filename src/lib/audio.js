import { t } from './i18n.jsx';

// Reads an exported track (WAV / MP3 / OGG / M4A) in the browser and measures it:
// peak and clipping, loudness (≈ LUFS), tempo, length in bars, stereo width,
// tonal balance and silence at the edges. It also draws a waveform and a
// spectrogram, which is what Claude sees (it cannot listen to audio).

const db = (x) => (x > 0 ? 20 * Math.log10(x) : -Infinity);

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < len / 2; k++) {
        const p = i + k, q = p + len / 2;
        const tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}

// Integrated loudness after ITU BS.1770 (K-weighting, 400 ms blocks, gates at -70 LUFS and -10 LU).
async function loudness(buf) {
  const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!Off) return null;
  const ctx = new Off(buf.numberOfChannels, buf.length, buf.sampleRate);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const shelf = ctx.createBiquadFilter(); shelf.type = 'highshelf'; shelf.frequency.value = 1681; shelf.gain.value = 4;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = 0.5;
  src.connect(shelf); shelf.connect(hp); hp.connect(ctx.destination); src.start();
  const k = await ctx.startRendering();
  const sr = k.sampleRate, block = Math.round(sr * 0.4), hop = Math.round(sr * 0.1), ch = [];
  for (let c = 0; c < k.numberOfChannels; c++) ch.push(k.getChannelData(c));
  const z = [];
  for (let s = 0; s + block <= k.length; s += hop) {
    let sum = 0;
    for (const d of ch) { let e = 0; for (let i = s; i < s + block; i++) e += d[i] * d[i]; sum += e / block; }
    z.push(sum);
  }
  const L = (e) => -0.691 + 10 * Math.log10(e);
  const abs = z.filter((e) => L(e) > -70);
  if (!abs.length) return -Infinity;
  const rel = L(abs.reduce((a, b) => a + b, 0) / abs.length) - 10;
  const gated = abs.filter((e) => L(e) > rel);
  return L(gated.reduce((a, b) => a + b, 0) / gated.length);
}

// Tempo from the onset envelope's autocorrelation, kept in 70–180 BPM.
function tempo(mono, sr) {
  const hop = 512, n = Math.floor(mono.length / hop);
  if (n < 64) return null;
  const env = new Float32Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    let e = 0; for (let j = i * hop; j < (i + 1) * hop; j++) e += mono[j] * mono[j];
    e = Math.log1p(e * 100); env[i] = Math.max(0, e - prev); prev = e;
  }
  const fps = sr / hop, lo = Math.floor((60 / 180) * fps), hi = Math.ceil((60 / 70) * fps);
  let best = 0, lag = 0;
  const score = new Float32Array(hi + 2);
  for (let l = lo; l <= hi; l++) { let s = 0; for (let i = l; i < n; i++) s += env[i] * env[i - l]; score[l] = s / (n - l); }
  for (let l = lo + 1; l < hi; l++) {
    const s = score[l] + 0.5 * (score[2 * l] || 0);
    if (s > best) { best = s; lag = l; }
  }
  if (!lag) return null;
  const a = score[lag - 1], b = score[lag], c = score[lag + 1];
  const off = (a - c) / (2 * (a - 2 * b + c)) || 0;
  return Math.round(((60 * fps) / (lag + Math.max(-0.5, Math.min(0.5, off)))) * 10) / 10;
}

const BANDS = [['sub', 20, 60], ['low', 60, 250], ['mid', 250, 2000], ['highMid', 2000, 6000], ['air', 6000, 20000]];

export async function analyzeAudio(file) {
  if (file.size > 80 * 1024 * 1024) throw new Error(t('errAudioBig'));
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) throw new Error(t('errAudio'));
  const ctx = new A();
  let buf;
  try { buf = await ctx.decodeAudioData(await file.arrayBuffer()); } catch { throw new Error(t('errAudio')); } finally { ctx.close && ctx.close(); }
  const sr = buf.sampleRate, len = buf.length, chs = [];
  for (let c = 0; c < buf.numberOfChannels; c++) chs.push(buf.getChannelData(c));
  const mono = new Float32Array(len);
  let peak = 0, clipped = 0, sq = 0, mm = 0, ss = 0, lr = 0, l2 = 0, r2 = 0;
  const clipAt = [];
  for (let i = 0; i < len; i++) {
    let m = 0;
    for (const d of chs) { const x = d[i]; m += x; const a = Math.abs(x); if (a > peak) peak = a; if (a >= 0.999) { clipped++; if (!clipAt.length || i / sr - clipAt[clipAt.length - 1] > 0.5) clipAt.push(i / sr); } }
    m /= chs.length; mono[i] = m; sq += m * m;
    if (chs.length > 1) { const l = chs[0][i], r = chs[1][i], mid = (l + r) / 2, side = (l - r) / 2; mm += mid * mid; ss += side * side; lr += l * r; l2 += l * l; r2 += r * r; }
  }
  const rms = Math.sqrt(sq / len);
  // Silence at the edges (below -50 dBFS).
  const th = 10 ** (-50 / 20);
  let a0 = 0; while (a0 < len && Math.abs(mono[a0]) < th) a0++;
  let a1 = len - 1; while (a1 > a0 && Math.abs(mono[a1]) < th) a1--;

  // Spectrogram (log frequency) and band energy.
  const N = 2048, cols = Math.min(480, Math.max(60, Math.floor(len / N))), rows = 160;
  const spec = new Float32Array(cols * rows), band = new Float64Array(BANDS.length);
  const win = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)));
  const re = new Float32Array(N), im = new Float32Array(N);
  const fmin = 30, fmax = Math.min(18000, sr / 2), binHz = sr / N;
  for (let c = 0; c < cols; c++) {
    const s = Math.floor(((len - N) * c) / Math.max(1, cols - 1));
    for (let i = 0; i < N; i++) { re[i] = (mono[s + i] || 0) * win[i]; im[i] = 0; }
    fft(re, im);
    for (let k = 1; k < N / 2; k++) {
      const p = re[k] * re[k] + im[k] * im[k], f = k * binHz;
      for (let b = 0; b < BANDS.length; b++) if (f >= BANDS[b][1] && f < BANDS[b][2]) band[b] += p;
      if (f < fmin || f > fmax) continue;
      const y = Math.floor((Math.log(f / fmin) / Math.log(fmax / fmin)) * rows);
      const o = (rows - 1 - y) * cols + c;
      if (p > spec[o]) spec[o] = p;
    }
  }
  const total = band.reduce((x, y) => x + y, 0) || 1;
  const balance = Object.fromEntries(BANDS.map(([k], i) => [k, Math.round((band[i] / total) * 100)]));

  const bpm = tempo(mono, sr);
  const lufs = await loudness(buf);
  const stats = {
    duration: len / sr, sampleRate: sr, channels: chs.length,
    peakDb: db(peak), rmsDb: db(rms), lufs, clipped, clipAt: clipAt.slice(0, 12),
    bpm, bars: bpm ? ((len / sr) * bpm) / 240 : null,
    startSilence: a0 / sr, endSilence: (len - 1 - a1) / sr,
    width: chs.length > 1 && mm > 0 ? Math.min(1, Math.sqrt(ss / mm)) : 0,
    correlation: chs.length > 1 && l2 > 0 && r2 > 0 ? lr / Math.sqrt(l2 * r2) : 1,
    balance
  };
  const picture = drawPicture(mono, sr, spec, cols, rows, clipAt);
  const blob = await new Promise((ok) => picture.toBlob(ok, 'image/jpeg', 0.86));
  return {
    audio: true, name: file.name, url: URL.createObjectURL(file), duration: stats.duration, stats,
    frames: [{ t: 0, blob, url: URL.createObjectURL(blob) }], width: picture.width, height: picture.height
  };
}

// Waveform on top, spectrogram below, with a time ruler: one image for the learner and for Claude.
function drawPicture(mono, sr, spec, cols, rows, clipAt) {
  const W = 1200, WH = 220, SH = 360, RH = 26, c = document.createElement('canvas');
  c.width = W; c.height = WH + SH + RH;
  const g = c.getContext('2d');
  g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, W, c.height);
  const len = mono.length, dur = len / sr, step = len / W;
  g.fillStyle = '#e4e4e7';
  for (let x = 0; x < W; x++) {
    let lo = 0, hi = 0;
    for (let i = Math.floor(x * step), e = Math.floor((x + 1) * step); i < e; i += 4) { const v = mono[i]; if (v < lo) lo = v; if (v > hi) hi = v; }
    g.fillRect(x, WH / 2 - hi * (WH / 2 - 6), 1, Math.max(1, (hi - lo) * (WH / 2 - 6)));
  }
  g.fillStyle = 'rgba(255,80,80,.9)';
  for (const s of clipAt) g.fillRect((s / dur) * W - 1, 0, 3, WH);
  g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(0, WH / 2); g.lineTo(W, WH / 2); g.stroke();
  let max = 0; for (const v of spec) if (v > max) max = v;
  const img = g.createImageData(cols, rows);
  for (let i = 0; i < spec.length; i++) {
    const v = Math.max(0, Math.min(1, (10 * Math.log10(spec[i] / max + 1e-12) + 80) / 80));
    const o = i * 4;
    img.data[o] = Math.min(255, v * 2.2 * 255); img.data[o + 1] = Math.max(0, (v - 0.35) * 1.6 * 255); img.data[o + 2] = Math.max(0, (v - 0.75) * 4 * 255) + (1 - v) * 40 * v; img.data[o + 3] = 255;
  }
  const tmp = document.createElement('canvas'); tmp.width = cols; tmp.height = rows; tmp.getContext('2d').putImageData(img, 0, 0);
  g.imageSmoothingEnabled = true; g.drawImage(tmp, 0, WH, W, SH);
  g.fillStyle = '#a1a1aa'; g.font = '13px monospace';
  for (const [f, label] of [[100, '100 Hz'], [1000, '1 kHz'], [10000, '10 kHz']]) {
    const y = WH + SH - (Math.log(f / 30) / Math.log(18000 / 30)) * SH;
    g.fillText(label, 6, y - 3); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(0, y, W, 1); g.fillStyle = '#a1a1aa';
  }
  const every = dur > 120 ? 30 : dur > 40 ? 10 : dur > 12 ? 2 : 1;
  for (let s = 0; s <= dur; s += every) { const x = (s / dur) * W; g.fillRect(x, WH + SH, 1, 6); g.fillText(s + 's', Math.min(W - 40, x + 3), WH + SH + 19); }
  return c;
}

// Plain-language checks from the numbers, shown even without Claude.
export function audioChecks(s, target = {}) {
  const out = [];
  const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
  if (s.clipped > 0) out.push({ k: 'peak', ok: false, v: f1(s.peakDb) + ' dB', text: t('aClip') });
  else if (s.peakDb > -1) out.push({ k: 'peak', ok: 'warn', v: f1(s.peakDb) + ' dB', text: t('aHot') });
  else out.push({ k: 'peak', ok: true, v: f1(s.peakDb) + ' dB', text: t('aPeakOk') });
  if (s.lufs != null && isFinite(s.lufs)) {
    const v = f1(s.lufs) + ' LUFS';
    if (s.lufs < -20) out.push({ k: 'loud', ok: 'warn', v, text: t('aQuiet') });
    else if (s.lufs > -7) out.push({ k: 'loud', ok: 'warn', v, text: t('aLoud') });
    else out.push({ k: 'loud', ok: true, v, text: t('aLoudOk') });
  }
  if (s.bpm) {
    const inRange = !target.bpm || (s.bpm >= target.bpm[0] && s.bpm <= target.bpm[1]) || (s.bpm * 2 >= target.bpm[0] && s.bpm * 2 <= target.bpm[1]) || (s.bpm / 2 >= target.bpm[0] && s.bpm / 2 <= target.bpm[1]);
    out.push({ k: 'bpm', ok: inRange ? true : 'warn', v: '≈ ' + Math.round(s.bpm) + ' BPM', text: target.bpm ? (inRange ? t('aTempoOk') : t('aTempoOff') + ' ' + target.bpm[0] + '–' + target.bpm[1] + ' BPM.') : t('aTempo') });
  }
  if (s.bars && target.bars) {
    const bars = Math.round(s.bars);
    const ok = s.bars >= target.bars * 0.85;
    out.push({ k: 'bars', ok: ok ? true : 'warn', v: '≈ ' + bars + ' ' + t('aBarsW'), text: ok ? t('aBarsOk') : t('aBarsShort') + ' ' + target.bars + '.' });
  }
  if (s.channels > 1) {
    if (s.correlation < 0) out.push({ k: 'stereo', ok: false, v: f1(s.correlation), text: t('aPhase') });
    else out.push({ k: 'stereo', ok: true, v: Math.round(s.width * 100) + ' %', text: s.width < 0.05 ? t('aMono') : t('aWide') });
  }
  const b = s.balance;
  if (b.sub + b.low > 75) out.push({ k: 'bal', ok: 'warn', v: b.sub + b.low + ' % low', text: t('aBoomy') });
  else if (b.highMid + b.air > 35) out.push({ k: 'bal', ok: 'warn', v: b.highMid + b.air + ' % high', text: t('aHarsh') });
  else out.push({ k: 'bal', ok: true, v: b.sub + b.low + ' / ' + b.mid + ' / ' + (b.highMid + b.air), text: t('aBalOk') });
  if (s.startSilence > 1) out.push({ k: 'sil', ok: 'warn', v: f1(s.startSilence) + ' s', text: t('aSilence') });
  return out;
}

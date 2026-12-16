// Music analysis for the home tools: decode, tempo, key, note, slicing into samples, WAV export.
// Everything runs in the browser.

export async function decode(file) {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) throw new Error('Web Audio is not available');
  const ctx = new A();
  try { return await ctx.decodeAudioData(await file.arrayBuffer()); }
  finally { ctx.close && ctx.close(); }
}

export function monoOf(buf) {
  const n = buf.length, m = new Float32Array(n), k = buf.numberOfChannels;
  for (let c = 0; c < k; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) m[i] += d[i] / k; }
  return m;
}

export function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let x = re[i]; re[i] = re[j]; re[j] = x; x = im[i]; im[i] = im[j]; im[j] = x; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = (-2 * Math.PI) / len, wr = Math.cos(a), wi = Math.sin(a), h = len >> 1;
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = 0; k < h; k++) {
        const p = i + k, q = p + h;
        const tr = re[q] * cr - im[q] * ci, ti = re[q] * ci + im[q] * cr;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
        const nr = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = nr;
      }
    }
  }
}
const hann = (N) => { const w = new Float32Array(N); for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1)); return w; };

// Spectral-flux onset envelope (log magnitude, positive changes), hop in samples.
export function onsetEnvelope(mono, sr, hop = 256, N = 1024) {
  const frames = Math.max(0, Math.floor((mono.length - N) / hop));
  const env = new Float32Array(frames), w = hann(N), re = new Float32Array(N), im = new Float32Array(N);
  let prev = new Float32Array(N / 2), cur = new Float32Array(N / 2);
  const kmax = Math.min(N / 2, Math.round((8000 / sr) * N));
  for (let f = 0; f < frames; f++) {
    const s = f * hop;
    for (let i = 0; i < N; i++) { re[i] = mono[s + i] * w[i]; im[i] = 0; }
    fft(re, im);
    let flux = 0;
    for (let k = 1; k < kmax; k++) { const m = Math.log1p(100 * Math.hypot(re[k], im[k])); cur[k] = m; const d = m - prev[k]; if (d > 0) flux += d; }
    env[f] = flux;
    const t = prev; prev = cur; cur = t;
  }
  // remove the slow trend so only hits stay
  const out = new Float32Array(frames), W = 16;
  for (let f = 0; f < frames; f++) {
    let s = 0, n = 0; for (let j = Math.max(0, f - W); j < Math.min(frames, f + W); j++) { s += env[j]; n++; }
    out[f] = Math.max(0, env[f] - s / n);
  }
  return { env: out, fps: sr / hop, hop };
}

// Tempo: autocorrelation for the rough value, then a fine comb search (0.01 BPM) around it.
// Returns { bpm, raw, confidence, half, double }.
export function detectTempo(mono, sr, lo = 60, hi = 200) {
  const o = onsetEnvelope(mono, sr), fps = o.fps, n = o.env.length;
  // soften the one-frame peaks so fractional beat lengths still line up over many bars
  const env = new Float32Array(n), K = [1, 3, 4, 3, 1];
  for (let i = 0; i < n; i++) { let s = 0; for (let j = -2; j <= 2; j++) s += (o.env[i + j] || 0) * K[j + 2]; env[i] = s / 12; }
  if (n < fps * 3) return null;
  const lagOf = (b) => (60 * fps) / b;
  const minL = Math.floor(lagOf(hi)), maxL = Math.ceil(lagOf(lo));
  const ac = new Float32Array(Math.min(n - 1, maxL * 4 + 2));
  for (let l = 1; l < ac.length; l++) { let s = 0; for (let i = l; i < n; i++) s += env[i] * env[i - l]; ac[l] = s / (n - l); }
  let best = -1, bl = 0;
  for (let l = minL; l <= maxL; l++) {
    // reward lags whose multiples also line up (bar-level periodicity)
    // prefer tempos near 125 BPM (how people count beats); bar-level periodicity helps a little
    const bpm = (60 * fps) / l, prior = Math.exp(-0.5 * (Math.log2(bpm / 125) / 0.55) ** 2);
    const s = (ac[l] + 0.5 * (ac[2 * l] || 0) + 0.5 * (ac[4 * l] || 0) + 0.5 * (ac[Math.round(l / 2)] || 0)) * prior;
    if (s > best) { best = s; bl = l; }
  }
  if (!bl) return null;
  // comb score for a BPM: best phase, sum of envelope at each beat (linear interp)
  const at = (x) => { const i = Math.floor(x), f = x - i; return i + 1 < n ? env[i] * (1 - f) + env[i + 1] * f : 0; };
  let phase = 0;
  const comb = (bpm, keep) => {
    const p = lagOf(bpm); let bestS = 0, bestP = 0;
    for (let ph = 0; ph < p; ph += Math.max(1, p / 24)) {
      let s = 0, k = 0; for (let x = ph; x < n - 1; x += p) { s += at(x); k++; }
      if (k && s / k > bestS) { bestS = s / k; bestP = ph; }
    }
    if (keep) phase = bestP;
    return bestS;
  };
  let rough = (60 * fps) / bl;
  // 3:2 check: of the tempo and its 3:2 neighbours, keep the one whose beats sit on the hits
  const cands = [rough, rough * 1.5, rough / 1.5].filter((b) => b >= lo && b <= hi);
  let cs = -1; for (const b of cands) { const v = comb(b) * (b === rough ? 1.3 : 1); if (v > cs) { cs = v; rough = b; } }
  let fb = rough, fs = -1;
  for (let b = rough - 3; b <= rough + 3; b += 0.05) { const s = comb(b); if (s > fs) { fs = s; fb = b; } }
  for (let b = fb - 0.06; b <= fb + 0.06; b += 0.005) { const s = comb(b); if (s > fs) { fs = s; fb = b; } }
  comb(fb, true);
  const mean = env.reduce((a, b) => a + b, 0) / n || 1;
  const round = Math.abs(fb - Math.round(fb)) < 0.2 ? Math.round(fb) : Math.round(fb * 10) / 10;
  return { bpm: round, raw: Math.round(fb * 100) / 100, offset: (phase * o.hop + 512) / sr, confidence: Math.min(1, fs / mean / 6), half: round / 2, double: round * 2 };
}

// Key: chroma from long FFT frames, matched to Krumhansl–Schmuckler profiles.
const MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88];
const MIN = [6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
export const NOTES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
const CAMELOT_MAJ = ['8B', '3B', '10B', '5B', '12B', '7B', '2B', '9B', '4B', '11B', '6B', '1B'];
const CAMELOT_MIN = ['5A', '12A', '7A', '2A', '9A', '4A', '11A', '6A', '1A', '8A', '3A', '10A'];
const corr = (a, b) => {
  const ma = a.reduce((x, y) => x + y, 0) / 12, mb = b.reduce((x, y) => x + y, 0) / 12;
  let s = 0, sa = 0, sb = 0; for (let i = 0; i < 12; i++) { s += (a[i] - ma) * (b[i] - mb); sa += (a[i] - ma) ** 2; sb += (b[i] - mb) ** 2; }
  return s / Math.sqrt(sa * sb || 1);
};
export function detectKey(mono, sr) {
  const N = 8192, w = hann(N), re = new Float32Array(N), im = new Float32Array(N), chroma = new Float64Array(12);
  const frames = Math.floor(mono.length / N), step = Math.max(1, Math.floor(frames / 240));
  const pc = new Int8Array(N / 2).fill(-1), weight = new Float32Array(N / 2);
  for (let k = 1; k < N / 2; k++) {
    const f = (k * sr) / N; if (f < 55 || f > 2000) continue;
    const midi = 69 + 12 * Math.log2(f / 440), near = Math.round(midi);
    if (Math.abs(midi - near) > 0.35) continue; // only bins close to a semitone centre
    pc[k] = ((near % 12) + 12) % 12; weight[k] = f < 110 ? 0.6 : 1;
  }
  for (let fr = 0; fr < frames; fr += step) {
    const s = fr * N;
    for (let i = 0; i < N; i++) { re[i] = mono[s + i] * w[i]; im[i] = 0; }
    fft(re, im);
    const frameC = new Float64Array(12); let tot = 0;
    for (let k = 1; k < N / 2; k++) if (pc[k] >= 0) { const m = Math.sqrt(Math.hypot(re[k], im[k])); frameC[pc[k]] += m * weight[k]; tot += m; }
    if (tot > 1e-3) for (let i = 0; i < 12; i++) chroma[i] += frameC[i] / tot;
  }
  const res = [];
  for (let r = 0; r < 12; r++) {
    const rot = (p) => p.map((_, i) => p[(i - r + 12) % 12]);
    res.push({ tonic: r, mode: 'major', score: corr([...chroma], rot(MAJ)) });
    res.push({ tonic: r, mode: 'minor', score: corr([...chroma], rot(MIN)) });
  }
  res.sort((a, b) => b.score - a.score);
  const b = res[0];
  const rel = b.mode === 'major' ? { tonic: (b.tonic + 9) % 12, mode: 'minor' } : { tonic: (b.tonic + 3) % 12, mode: 'major' };
  return {
    tonic: b.tonic, mode: b.mode, name: NOTES[b.tonic] + (b.mode === 'major' ? ' major' : ' minor'),
    camelot: (b.mode === 'major' ? CAMELOT_MAJ : CAMELOT_MIN)[b.tonic],
    relative: NOTES[rel.tonic] + (rel.mode === 'major' ? ' major' : ' minor'),
    confidence: Math.max(0, Math.min(1, (b.score - res[1].score) * 6 + b.score * 0.4)),
    runnerUp: NOTES[res[1].tonic] + (res[1].mode === 'major' ? ' major' : ' minor'),
    chroma: [...chroma].map((x) => x / Math.max(...chroma))
  };
}

// Pitch of a one-shot (808, bass, vocal note) by autocorrelation on its sustained part.
export function detectNote(mono, sr) {
  let peak = 0, pi = 0; for (let i = 0; i < mono.length; i++) { const a = Math.abs(mono[i]); if (a > peak) { peak = a; pi = i; } }
  const start = Math.min(mono.length - 1, pi + Math.round(sr * 0.04));
  const len = Math.min(mono.length - start, Math.round(sr * 0.5));
  if (len < sr * 0.05) return null;
  const x = mono.subarray(start, start + len);
  const minLag = Math.floor(sr / 1000), maxLag = Math.min(Math.floor(sr / 25), Math.floor(len / 2));
  // YIN difference function with cumulative normalisation
  const d = new Float32Array(maxLag + 1); d[0] = 1; let run = 0, tau = -1;
  for (let l = 1; l <= maxLag; l++) {
    let s = 0; for (let i = 0; i + l < len; i += 2) { const v = x[i] - x[i + l]; s += v * v; }
    run += s; d[l] = run ? (s * l) / run : 1;
  }
  for (let l = minLag; l < maxLag; l++) if (d[l] < 0.15 && d[l] <= d[l + 1]) { tau = l; break; }
  if (tau < 0) { let m = Infinity; for (let l = minLag; l <= maxLag; l++) if (d[l] < m) { m = d[l]; tau = l; } }
  const a = d[tau - 1] || d[tau], b = d[tau], c = d[tau + 1] || d[tau];
  const shift = (a - c) / (2 * (a - 2 * b + c)) || 0;
  const hz = sr / (tau + Math.max(-0.5, Math.min(0.5, shift)));
  const midi = 69 + 12 * Math.log2(hz / 440), near = Math.round(midi);
  return { hz: Math.round(hz * 10) / 10, note: NOTES[((near % 12) + 12) % 12], octave: Math.floor(near / 12) - 1, cents: Math.round((midi - near) * 100), clarity: Math.max(0, 1 - d[tau]) };
}

// Slices a beat at its hits. sens 0..1 (higher = more slices). Returns [{start,end}] in samples.
export function sliceOnsets(mono, sr, sens = 0.5, max = 16) {
  const { env, hop } = onsetEnvelope(mono, sr, 512, 1024);
  const n = env.length; if (!n) return [];
  const sorted = [...env].sort((a, b) => a - b), med = sorted[Math.floor(n / 2)], top = sorted[Math.floor(n * 0.98)] || 1;
  const th = med + (top - med) * (0.5 - sens * 0.42);
  const gap = Math.round((0.09 * sr) / hop), peaks = [];
  for (let i = 1; i < n - 1; i++) {
    if (env[i] > th && env[i] >= env[i - 1] && env[i] >= env[i + 1]) {
      if (peaks.length && i - peaks[peaks.length - 1].i < gap) { if (env[i] > peaks[peaks.length - 1].v) peaks[peaks.length - 1] = { i, v: env[i] }; }
      else peaks.push({ i, v: env[i] });
    }
  }
  let picked = peaks;
  if (picked.length > max) picked = [...peaks].sort((a, b) => b.v - a.v).slice(0, max).sort((a, b) => a.i - b.i);
  const pre = Math.round(sr * 0.008);
  return picked.map((p, k) => {
    const start = Math.max(0, p.i * hop - pre);
    const next = k + 1 < picked.length ? picked[k + 1].i * hop - pre : mono.length;
    return { start, end: Math.min(next, start + Math.round(sr * 2)) };
  });
}

// Copy a region out of a buffer with short fades so it doesn't click.
export function cut(buf, start, end) {
  const n = Math.max(1, end - start), out = [], fade = Math.min(Math.round(buf.sampleRate * 0.004), Math.floor(n / 4)), tail = Math.min(Math.round(buf.sampleRate * 0.02), Math.floor(n / 3));
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c).slice(start, end);
    for (let i = 0; i < fade; i++) d[i] *= i / fade;
    for (let i = 0; i < tail; i++) d[n - 1 - i] *= i / tail;
    out.push(d);
  }
  return { channels: out, sampleRate: buf.sampleRate, length: n };
}

export function wavBlob({ channels, sampleRate, length }) {
  const ch = channels.length, bytes = 44 + length * ch * 2, b = new ArrayBuffer(bytes), v = new DataView(b);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, bytes - 8, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
  v.setUint16(22, ch, true); v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * ch * 2, true); v.setUint16(32, ch * 2, true); v.setUint16(34, 16, true);
  w(36, 'data'); v.setUint32(40, length * ch * 2, true);
  let o = 44;
  for (let i = 0; i < length; i++) for (let c = 0; c < ch; c++) { const s = Math.max(-1, Math.min(1, channels[c][i])); v.setInt16(o, s < 0 ? s * 0x8000 : s * 0x7fff, true); o += 2; }
  return new Blob([b], { type: 'audio/wav' });
}

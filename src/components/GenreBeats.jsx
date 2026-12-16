import { useEffect, useRef, useState } from 'react';
import { GENRES, CURVES } from '../data/genres.js';
import { t, L } from '../lib/i18n.jsx';
import { Waveform } from './fx.jsx';

// ---------- Web Audio genre drum machine ----------
let ctx = null, bus = null;
function audio() {
  if (!ctx) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return null;
    ctx = new A();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const shaper = (c, amt) => {
  const s = c.createWaveShaper(), n = 1024, k = amt * 60, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
  s.curve = curve; return s;
};
const crusher = (c) => { // 3-bit staircase: the chiptune grit
  const s = c.createWaveShaper(), n = 1024, curve = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; curve[i] = Math.round(x * 4) / 4; }
  s.curve = curve; return s;
};

// Master chain per genre: drive -> optional crush -> echo send -> compressor -> out.
function makeBus(c, fx) {
  if (bus) { try { bus.input.disconnect(); bus.out.disconnect(); } catch { /* ignore */ } }
  const input = c.createGain();
  const drive = shaper(c, fx.drive || 0);
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  const out = c.createGain(); out.gain.value = 0.8;
  let node = input;
  node.connect(drive); node = drive;
  if (fx.crush) { const cr = crusher(c); node.connect(cr); node = cr; }
  node.connect(comp);
  // Short stereo-ish echo for space.
  const send = c.createGain(); send.gain.value = (fx.space || 0) * 0.35;
  const dl = c.createDelay(1); dl.delayTime.value = 0.18;
  const fb = c.createGain(); fb.gain.value = 0.35;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3500;
  node.connect(send); send.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(comp);
  comp.connect(out); out.connect(c.destination);
  const an = c.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.8; out.connect(an);
  bus = { input, out, an };
  return bus;
}

const hz = (semi) => 440 * 2 ** ((semi - 9) / 12); // semitone 0 = C4
let noiseBuf = null;
const noise = (c) => {
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const n = c.createBufferSource(); n.buffer = noiseBuf; return n;
};
function env(c, g, when, peak, a, d) { g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + a); g.gain.exponentialRampToValueAtTime(0.0001, when + a + d); }
function osc(c, type, f, when, dur, dest, peak, a = 0.003) {
  const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, when);
  o.connect(g); g.connect(dest); env(c, g, when, peak, a, dur); o.start(when); o.stop(when + a + dur + 0.05); return o;
}
function noiseHit(c, when, dur, dest, peak, type, freq, q = 1) {
  const n = noise(c), f = c.createBiquadFilter(), g = c.createGain();
  f.type = type; f.frequency.value = freq; f.Q.value = q; n.connect(f); f.connect(g); g.connect(dest);
  env(c, g, when, peak, 0.001, dur); n.start(when, Math.random() * 0.5); n.stop(when + dur + 0.05);
}

const SOUNDS = {
  kick(c, w, v, _p, d) { const o = osc(c, 'sine', 150, w, 0.32, d, v); o.frequency.exponentialRampToValueAtTime(45, w + 0.12); noiseHit(c, w, 0.015, d, v * 0.3, 'highpass', 3000); },
  808(c, w, v, p, d, step) { const f = hz(p - 36), o = osc(c, 'sine', f * 2.2, w, 0.9, d, v * 0.95); o.frequency.exponentialRampToValueAtTime(f, w + 0.06); if (step.slide) o.frequency.exponentialRampToValueAtTime(f * 2 ** (step.slide / 12), w + 0.35); },
  '808s'(c, w, v, p, d) { const f = hz(p - 36), o = osc(c, 'sine', f * 3, w, 0.28, d, v); o.frequency.exponentialRampToValueAtTime(f, w + 0.04); },
  snare(c, w, v, _p, d) { noiseHit(c, w, 0.18, d, v * 0.6, 'bandpass', 1900, 0.7); const o = osc(c, 'triangle', 220, w, 0.08, d, v * 0.4); o.frequency.exponentialRampToValueAtTime(140, w + 0.08); },
  clap(c, w, v, _p, d) { [0, 0.011, 0.022].forEach((k) => noiseHit(c, w + k, k === 0.022 ? 0.16 : 0.01, d, v * 0.55, 'bandpass', 1300, 1.2)); },
  hat(c, w, v, _p, d) { noiseHit(c, w, 0.045, d, v * 0.32, 'highpass', 8000); },
  bell(c, w, v, _p, d) { osc(c, 'square', 587, w, 0.12, d, v * 0.12); osc(c, 'square', 845, w, 0.12, d, v * 0.12); },
  chipkick(c, w, v, _p, d) { const o = osc(c, 'square', 220, w, 0.12, d, v * 0.35); o.frequency.exponentialRampToValueAtTime(40, w + 0.1); },
  noise(c, w, v, _p, d) { noiseHit(c, w, 0.12, d, v * 0.5, 'highpass', 1200); },
  tick(c, w, v, _p, d) { noiseHit(c, w, 0.02, d, v * 0.28, 'highpass', 6000); },
  square(c, w, v, p, d) { osc(c, 'square', hz(p - 12), w, 0.07, d, v * 0.12); },
  tri(c, w, v, p, d) { osc(c, 'triangle', hz(p - 24), w, 0.16, d, v * 0.5); },
  pluck(c, w, v, p, d) { const f = hz(p - 12); osc(c, 'triangle', f, w, 0.5, d, v * 0.28); osc(c, 'sine', f * 2, w, 0.25, d, v * 0.1); },
  bell2(c, w, v, p, d) { const f = hz(p - 12); osc(c, 'sine', f, w, 0.6, d, v * 0.22); osc(c, 'sine', f * 2.76, w, 0.3, d, v * 0.08); osc(c, 'square', f / 2, w, 0.12, d, v * 0.05); },
  saw(c, w, v, p, d) { const f = hz(p - 12); [-12, -4, 0, 5, 12].forEach((cents) => { const o = osc(c, 'sawtooth', f, w, 0.16, d, v * 0.045); o.detune.value = cents; }); },
  bass(c, w, v, p, d) {
    const f = hz(p - 24), o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.Q.value = 8;
    lp.frequency.setValueAtTime(300 + 2200 * v, w); lp.frequency.exponentialRampToValueAtTime(220, w + 0.1);
    o.connect(lp); lp.connect(g); g.connect(d); env(c, g, w, v * 0.32, 0.002, 0.11); o.start(w); o.stop(w + 0.15);
  },
  pad(c, w, v, p, d) { [0, 3, 7, 10, 14].forEach((k) => { const o = osc(c, 'sawtooth', hz(p + k - 12), w, 2.6, d, v * 0.03, 0.6); o.detune.value = (Math.random() - 0.5) * 14; }); },
  keys(c, w, v, p, d) { [0, 3, 7, 10].forEach((k) => { osc(c, 'sine', hz(p + k - 12), w, 1.1, d, v * 0.09, 0.01); osc(c, 'triangle', hz(p + k), w, 0.4, d, v * 0.025); }); }
};

function play(sound, when, vel, pitch, dest, step = {}) {
  const c = audio(); const s = SOUNDS[sound];
  if (c && s && vel > 0) s(c, when, vel, pitch, dest, step);
}

// ---------- UI ----------
const clone = (g) => g.rows.map((r) => ({ ...r, v: [...r.v], p: r.p ? [...r.p] : null }));

export default function GenreDemo({ lesson }) {
  const start = Math.max(0, GENRES.findIndex((g) => g.id === (lesson && lesson.genre)));
  const [gi, setGi] = useState(start);
  const g = GENRES[gi];
  const [rows, setRows] = useState(() => clone(GENRES[start]));
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [bpm, setBpm] = useState(GENRES[start].bpm);
  const live = useRef({ rows, bpm, g });
  live.current = { rows, bpm, g };

  const pick = (i) => { setGi(i); setRows(clone(GENRES[i])); setBpm(GENRES[i].bpm); setSel(0); if (bus && ctx) makeBus(ctx, GENRES[i].fx); };

  // Look-ahead scheduler: tight timing with swing and ratchets (hi-hat rolls).
  useEffect(() => {
    if (!playing) { setStep(-1); return undefined; }
    const c = audio(); if (!c) return undefined;
    makeBus(c, live.current.g.fx);
    let i = 0, next = c.currentTime + 0.06;
    const timers = [];
    const id = setInterval(() => {
      while (next < c.currentTime + 0.12) {
        const { rows: R, bpm: B, g: G } = live.current;
        const dur = 60 / B / 4, at = next + (i % 2 ? G.swing * dur : 0);
        R.forEach((r) => {
          const vel = r.v[i]; if (!vel) return;
          const pitch = G.root + (r.p ? (r.p.length === 1 ? r.p[0] : r.p[i]) : 0);
          const n = (r.r && r.r[i]) || 1;
          for (let k = 0; k < n; k++) play(r.s, at + (k * dur) / n, vel * (n > 1 ? 0.6 + (0.4 * (k + 1)) / n : 1), pitch, bus.input);
        });
        const s = i;
        timers.push(setTimeout(() => setStep(s), Math.max(0, (at - c.currentTime) * 1000)));
        if (timers.length > 64) timers.splice(0, 32);
        next += dur; i = (i + 1) % 16;
      }
    }, 25);
    return () => { clearInterval(id); timers.forEach(clearTimeout); };
  }, [playing]);
  useEffect(() => () => setPlaying(false), []);

  const edit = (r, fn) => setRows((rs) => rs.map((row, k) => (k === r ? { ...row, v: fn(row.v) } : row)));
  const toggle = (r, c) => {
    edit(r, (v) => v.map((x, j) => (j === c ? (x ? 0 : 0.78) : x)));
    const row = rows[r];
    if (!rows[r].v[c]) { const a = audio(); if (a) { if (!bus) makeBus(a, g.fx); play(row.s, a.currentTime, 0.78, g.root + (row.p ? (row.p.length === 1 ? row.p[0] : row.p[c] || row.p.find((x) => x) || 0) : 0), bus.input); } }
  };
  const curve = (cv) => edit(sel, (v) => v.map((x, i) => (x ? Math.max(0.1, cv.f(i, x)) : 0)));

  // Velocity lane: drag up/down across the bars, like FL's graph editor.
  const lane = useRef(null), drag = useRef(false);
  const setFromPointer = (e) => {
    const el = lane.current; if (!el) return;
    const r = el.getBoundingClientRect();
    const c = Math.floor(((e.clientX - r.left) / r.width) * 16);
    if (c < 0 || c > 15) return;
    const val = Math.min(1, Math.max(0.05, 1 - (e.clientY - r.top) / r.height));
    edit(sel, (v) => v.map((x, j) => (j === c && x ? val : x)));
  };

  return (
    <div className="demo-col gb">
      <div className="chips" role="tablist" aria-label={t('genre')}>
        {GENRES.map((x, i) => <button key={x.id} role="tab" aria-selected={i === gi} className="chip" aria-pressed={i === gi} onClick={() => pick(i)}>{x.name}</button>)}
      </div>
      <p className="gb-spice"><span className="m">{g.artists}</span>{L(g.spice)}</p>
      <div className="gb-grid">
        {rows.map((r, ri) => (
          <div key={r.n} className={'gb-row' + (sel === ri ? ' sel' : '')}>
            <button className="gb-name m" onClick={() => setSel(ri)} aria-pressed={sel === ri}>{r.n}</button>
            {r.v.map((v, c) => (
              <button key={c} className={'gb-cell' + (v ? ' on' : '') + (step === c ? ' now' : '') + (Math.floor(c / 4) % 2 ? ' alt' : '')}
                aria-label={r.n + ' ' + (c + 1)} aria-pressed={!!v} onClick={() => toggle(ri, c)}>
                {v > 0 && <i style={{ height: Math.round(v * 100) + '%' }} />}
                {r.r && r.r[c] > 1 && v > 0 && <b>×{r.r[c]}</b>}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="gb-lane-wrap">
        <span className="label">{t('velocity')} · {rows[sel].n}</span>
        <div className="gb-lane" ref={lane} onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setFromPointer(e); }}
          onPointerMove={(e) => drag.current && setFromPointer(e)} onPointerUp={() => { drag.current = false; }} role="group" aria-label={t('velocity')}>
          {rows[sel].v.map((v, c) => <span key={c} className={step === c ? 'now' : ''}><i style={{ height: Math.round(v * 100) + '%', opacity: v ? 1 : 0 }} /></span>)}
        </div>
        <div className="chips">{CURVES.map((cv) => <button key={cv.id} className="chip" onClick={() => curve(cv)}>{L(cv.n)}</button>)}</div>
      </div>
      <Waveform analyser={playing && bus ? bus.an : null} />
      <div className="gb-ctl">
        <button className="btn sm vi" onClick={() => { audio(); setPlaying(!playing); }}>{playing ? t('stop') : '▶ ' + t('play')}</button>
        <label className="m gb-bpm">BPM <input type="range" className="range" min="70" max="180" value={bpm} onChange={(e) => setBpm(+e.target.value)} /> <b>{bpm}</b></label>
        <button className="chip" onClick={() => pick(gi)}>{t('restore')}</button>
      </div>
    </div>
  );
}

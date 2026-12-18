import GenreDemo from './GenreBeats.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { t, L, getLang } from '../lib/i18n.jsx';

// Small live demos shown beside each lesson.

function Track({ label, easing, color = 'var(--vi)', glow, dur = 2.1, playKey }) {
  return (
    <div>
      <div className="m" style={{ color: '#c9c9d1', marginBottom: 8 }}>{label}</div>
      <div style={{ position: 'relative', height: 34, borderRadius: 34, background: 'rgba(255,255,255,.06)' }}>
        <span key={playKey} className="dtrack" style={{ animationTimingFunction: easing, animationDuration: dur + 's', background: color, boxShadow: glow ? '0 0 21px ' + color + ', 0 0 5px #fff' : 'none' }} />
      </div>
    </div>
  );
}

export function EaseDemo() {
  return (
    <div className="demo-col">
      <Track label={getLang() === 'sk' ? 'Lineárne' : 'Linear'} easing="linear" color="#71717a" />
      <Track label="Easy Ease · F9" easing="cubic-bezier(.33,0,.67,1)" glow />
      <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Speed graph">
        <path d="M0 110 H300" stroke="rgba(255,255,255,.1)" />
        <path d="M10 60 H290" stroke="#71717a" strokeWidth="2" strokeDasharray="5 5" fill="none" />
        <path className="draw" d="M10 108 C 90 108, 110 13, 150 13 S 210 108, 290 108" stroke="var(--vi)" strokeWidth="3" fill="none" />
      </svg>
      <div className="m mute">Graph Editor · Shift + F3</div>
    </div>
  );
}

// Influence slider = how far the speed-graph handles are pulled
export function GraphDemo() {
  const [inf, setInf] = useState(33);
  const x = inf / 100;
  const easing = `cubic-bezier(${x.toFixed(2)},0,${(1 - x).toFixed(2)},1)`;
  // speed curve = derivative of the bezier, sampled
  const path = useMemo(() => {
    const bx = (t) => 3 * (1 - t) * (1 - t) * t * x + 3 * (1 - t) * t * t * (1 - x) + t * t * t;
    const by = (t) => 3 * (1 - t) * t * t + t * t * t;
    const pts = []; let prev = [0, 0];
    for (let i = 1; i <= 60; i++) { const t = i / 60, cur = [bx(t), by(t)]; const v = (cur[1] - prev[1]) / Math.max(1e-4, cur[0] - prev[0]); pts.push([(cur[0] + prev[0]) / 2, v]); prev = cur; }
    const max = Math.max(...pts.map((q) => q[1]), 1.5);
    return 'M10 108 ' + pts.map(([px, v]) => `L${(10 + px * 280).toFixed(1)} ${(108 - (v / max) * 95).toFixed(1)}`).join(' ') + ' L290 108';
  }, [x]);
  return (
    <div className="demo-col">
      <Track label={'Pohyb · influence ' + inf + ' %'} easing={easing} glow playKey={inf} />
      <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Speed curve">
        <path d="M0 110 H300" stroke="rgba(255,255,255,.1)" />
        <path d={path} stroke="var(--vi)" strokeWidth="3" fill="rgba(167,139,250,.12)" />
      </svg>
      <label className="m" htmlFor="inf" style={{ color: '#c9c9d1' }}>Influence</label>
      <input id="inf" type="range" min="0" max="95" value={inf} onChange={(e) => setInf(Number(e.target.value))} className="range" />
      <div className="m mute">{getLang() === 'sk' ? '33 % je Easy Ease. Viac = prudší švih.' : '33 % is Easy Ease. More = a sharper whip.'}</div>
    </div>
  );
}

export function LayersDemo() {
  const [v, setV] = useState({ p: 0, s: 100, r: 0, t: 100 });
  const props = [['p', 'Position X', 'P', -80, 80, 'px'], ['s', 'Scale', 'S', 40, 160, '%'], ['r', 'Rotation', 'R', -180, 180, '°'], ['t', 'Opacity', 'T', 0, 100, '%']];
  return (
    <div className="demo-col">
      <div style={{ position: 'relative', height: 178, borderRadius: 8, background: 'rgba(255,255,255,.04)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 72, height: 72, marginLeft: -36, marginTop: -36, borderRadius: 8, background: 'var(--vi)', boxShadow: '0 0 34px rgba(167,139,250,.5)', opacity: v.t / 100, transform: `translateX(${v.p}px) rotate(${v.r}deg) scale(${v.s / 100})`, transition: 'transform 210ms var(--ease)' }}>
          <span style={{ position: 'absolute', left: '50%', top: '50%', width: 10, height: 10, margin: -5, borderRadius: '50%', border: '2px solid #fff' }} />
        </div>
      </div>
      {props.map(([k, label, key, min, max, u]) => (
        <div key={k} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) 55px', gap: 13, alignItems: 'center' }}>
          <span className="cap">{key}</span>
          <label className="sr" htmlFor={'ly' + k}>{label}</label>
          <input id={'ly' + k} className="range" type="range" min={min} max={max} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} />
          <span className="m" style={{ textAlign: 'right' }}>{v[k]} {u}</span>
        </div>
      ))}
      <div className="m mute">{getLang() === 'sk' ? 'Biely krúžok je anchor point.' : 'The white ring is the anchor point.'}</div>
    </div>
  );
}

export function InterfaceDemo({ lesson }) {
  const P = lesson.panels;
  const AREAS = ['1 / 1 / 2 / 3', '1 / 3 / 2 / 5', '1 / 5 / 2 / 6', '2 / 1 / 3 / 6'];
  const [on, setOn] = useState(1);
  return (
    <div className="demo-col">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gridTemplateRows: '96px 64px', gap: 5 }}>
        {P.map(([n], i) => (
          <button key={n} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={on === i}
            style={{ gridArea: AREAS[i], border: '1px solid ' + (on === i ? 'var(--vi)' : 'rgba(255,255,255,.1)'), borderRadius: 6, background: on === i ? 'color-mix(in srgb, var(--ac) 15%, transparent)' : 'rgba(255,255,255,.03)', color: '#fff', padding: 8, textAlign: 'left', cursor: 'pointer', transition: 'all 340ms var(--ease)' }}>
            <span className="m">{n}</span>
          </button>
        ))}
      </div>
      <p style={{ color: '#d4d4d8', minHeight: 48 }}><b>{P[on][0]}</b> · {L(P[on][1])}</p>
    </div>
  );
}

export function TextDemo() {
  const word = getLang() === 'sk' ? 'Učím sa After Effects' : 'Learning After Effects';
  const [start, setStart] = useState(40);
  const n = Math.round((start / 100) * word.length);
  return (
    <div className="demo-col">
      <div style={{ minHeight: 89, display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em' }}>
        {word.split('').map((c, i) => <span key={i} style={{ opacity: i < n ? 1 : 0.08, transition: 'opacity 210ms', whiteSpace: 'pre' }}>{c}</span>)}
        <span className="blink" style={{ color: 'var(--vi)' }}>|</span>
      </div>
      <label className="m" htmlFor="rs" style={{ color: '#c9c9d1' }}>Range Selector · Start {start} %</label>
      <input id="rs" className="range" type="range" min="0" max="100" value={start} onChange={(e) => setStart(Number(e.target.value))} />
      <div className="m mute">{getLang() === 'sk' ? 'Start z 0 na 100 % = písmená postupne.' : 'Start 0 → 100 % = letters one by one.'}</div>
    </div>
  );
}

export function PremiereDemo() {
  const [cuts, setCuts] = useState([38, 70]);
  const ref = useRef(null);
  const add = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    if (x > 3 && x < 97 && !cuts.some((c) => Math.abs(c - x) < 4)) setCuts([...cuts, x].sort((a, b) => a - b));
  };
  const segs = [0, ...cuts, 100];
  const colors = ['var(--vi2)', 'var(--vi)', '#a1a1aa', 'color-mix(in srgb, var(--ac) 55%, transparent)', '#e4e4e7', '#52525b'];
  return (
    <div className="demo-col">
      <div ref={ref} onClick={add} role="button" tabIndex={0} aria-label={t('cut')} onKeyDown={(e) => { if (e.key === 'Enter') setCuts([...cuts, 50].sort((a, b) => a - b)); }}
        style={{ position: 'relative', height: 55, borderRadius: 5, background: 'rgba(255,255,255,.04)', cursor: 'crosshair' }}>
        {segs.slice(0, -1).map((s, i) => (
          <div key={i} className="pop" style={{ position: 'absolute', top: 5, bottom: 5, left: `calc(${s}% + 2px)`, width: `calc(${segs[i + 1] - s}% - 4px)`, borderRadius: 3, background: colors[i % colors.length], opacity: 0.85 }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="m">{segs.length - 1} {segs.length - 1 === 1 ? (getLang() === 'sk' ? 'klip' : 'clip') : getLang() === 'sk' ? (segs.length - 1 <= 4 ? 'klipy' : 'klipov') : 'clips'}</span>
        <button className="btn sm ghost" onClick={() => setCuts([])}>{t('undo')}</button>
      </div>
      <div className="m mute">{t('cut')} · C</div>
    </div>
  );
}

// Premiere J K L: J back, K stop, L forward; repeated J/L speeds up.
export function JklDemo() {
  const [speed, setSpeed] = useState(0);
  const [pos, setPos] = useState(30);
  useEffect(() => {
    if (!speed) return undefined;
    const id = setInterval(() => setPos((x) => Math.max(0, Math.min(100, x + speed * 0.6))), 40);
    return () => clearInterval(id);
  }, [speed]);
  const press = (k) => setSpeed((v) => (k === 'K' ? 0 : k === 'L' ? (v > 0 ? Math.min(v * 2, 8) : 1) : (v < 0 ? Math.max(v * 2, -8) : -1)));
  return (
    <div className="demo-col" onKeyDown={(e) => { const k = e.key.toUpperCase(); if ('JKL'.includes(k) && k.length === 1) { e.preventDefault(); press(k); } }}>
      <div style={{ position: 'relative', height: 55, borderRadius: 6, background: 'repeating-linear-gradient(90deg, rgba(255,255,255,.06) 0 2px, transparent 2px 10%)' }}>
        <span style={{ position: 'absolute', top: -4, bottom: -4, left: pos + '%', width: 2, background: 'var(--vi)', boxShadow: '0 0 13px var(--vi)' }} />
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {['J', 'K', 'L'].map((k) => <button key={k} className="cap" style={{ width: 55, height: 48, fontSize: 18, cursor: 'pointer', border: 0 }} onClick={() => press(k)}>{k}</button>)}
        <span className="m" style={{ marginLeft: 'auto', color: speed ? 'var(--vi)' : 'var(--mute)' }}>{speed === 0 ? t('stop') : (speed > 0 ? '▶ ' : '◀ ') + Math.abs(speed) + '×'}</span>
      </div>
    </div>
  );
}

// Tiny Web Audio drum machine for the FL Studio step sequencer.
let ctx = null;
const audio = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) ctx = new A(); } if (ctx && ctx.state === 'suspended') ctx.resume(); return ctx; };
function hit(kind, when, freq) {
  const c = audio(); if (!c) return;
  const g = c.createGain(); g.connect(c.destination);
  if (kind === 'note') {
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = freq; o.connect(g);
    g.gain.setValueAtTime(0.18, when); g.gain.exponentialRampToValueAtTime(0.001, when + 0.35); o.start(when); o.stop(when + 0.36); return;
  }
  if (kind === 'kick') {
    const o = c.createOscillator(); o.frequency.setValueAtTime(140, when); o.frequency.exponentialRampToValueAtTime(40, when + 0.15); o.connect(g);
    g.gain.setValueAtTime(0.9, when); g.gain.exponentialRampToValueAtTime(0.001, when + 0.25); o.start(when); o.stop(when + 0.26); return;
  }
  const len = kind === 'hat' ? 0.05 : 0.18;
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * len), c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const n = c.createBufferSource(); n.buffer = b;
  const f = c.createBiquadFilter(); f.type = kind === 'hat' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'hat' ? 7000 : 1500;
  n.connect(f); f.connect(g); g.gain.value = kind === 'hat' ? 0.25 : 0.5; n.start(when);
}

function useSequencer(cols, onStep) {
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const ref = useRef(onStep); ref.current = onStep;
  useEffect(() => {
    if (!playing) { setStep(-1); return undefined; }
    let i = 0;
    const tick = () => { const c = audio(); ref.current(i, c ? c.currentTime + 0.01 : 0); setStep(i); i = (i + 1) % cols; };
    tick();
    const id = setInterval(tick, 60000 / 120 / 4);
    return () => clearInterval(id);
  }, [playing, cols]);
  return [playing, setPlaying, step];
}

export function StepsDemo() {
  const ROWS = [['Kick', 'kick'], ['Clap', 'clap'], ['Hi-hat', 'hat']];
  const [grid, setGrid] = useState(() => [[0, 4, 8, 12], [4, 12], [2, 6, 10, 14]].map((on) => Array.from({ length: 16 }, (_, i) => on.includes(i))));
  const [playing, setPlaying, step] = useSequencer(16, (i, when) => grid.forEach((r, k) => { if (r[i]) hit(ROWS[k][1], when); }));
  const flip = (r, c) => setGrid((g) => g.map((row, k) => (k === r ? row.map((v, j) => (j === c ? !v : v)) : row)));
  return (
    <div className="demo-col">
      {ROWS.map(([n], r) => (
        <div key={n} style={{ display: 'grid', gridTemplateColumns: '54px repeat(16, minmax(0,1fr))', gap: 3, alignItems: 'center' }}>
          <span className="m mute">{n}</span>
          {grid[r].map((v, c) => (
            <button key={c} aria-label={n + ' ' + (c + 1)} aria-pressed={v} onClick={() => flip(r, c)}
              style={{ height: 26, border: 0, borderRadius: 3, cursor: 'pointer', padding: 0, background: v ? 'var(--vi)' : Math.floor(c / 4) % 2 ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.13)', outline: step === c ? '2px solid #fff' : 'none', outlineOffset: -2 }} />
          ))}
        </div>
      ))}
      <button className="btn sm vi" style={{ alignSelf: 'flex-start' }} onClick={() => setPlaying(!playing)}>{playing ? t('stop') : '▶ ' + t('play')}</button>
    </div>
  );
}

export function PianoDemo() {
  const NOTES = [['C5', 523.25], ['A4', 440], ['G4', 392], ['E4', 329.63], ['D4', 293.66], ['C4', 261.63]];
  const [on, setOn] = useState(() => new Set(['5-0', '3-2', '2-4', '1-6', '2-7']));
  const [playing, setPlaying, step] = useSequencer(8, (i, when) => NOTES.forEach(([, f], r) => { if (on.has(r + '-' + i)) hit('note', when, f); }));
  const flip = (k, f) => setOn((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else { n.add(k); hit('note', 0, f); } return n; });
  return (
    <div className="demo-col">
      <div style={{ display: 'grid', gridTemplateColumns: '34px repeat(8, minmax(0,1fr))', gap: 3 }}>
        {NOTES.map(([n, f], r) => [
          <span key={n} className="m mute" style={{ alignSelf: 'center' }}>{n}</span>,
          ...Array.from({ length: 8 }, (_, c) => {
            const k = r + '-' + c, v = on.has(k);
            return <button key={k} aria-label={n + ' ' + (c + 1)} aria-pressed={v} onClick={() => flip(k, f)}
              style={{ height: 24, border: 0, borderRadius: 3, padding: 0, cursor: 'pointer', background: v ? 'var(--vi)' : step === c ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)' }} />;
          })
        ])}
      </div>
      <button className="btn sm vi" style={{ alignSelf: 'flex-start' }} onClick={() => setPlaying(!playing)}>{playing ? t('stop') : '▶ ' + t('play')}</button>
    </div>
  );
}

// FL Studio toolbar: click an icon to see what it does.
export function ToolbarDemo({ lesson }) {
  const tools = lesson.tools;
  const [on, setOn] = useState(0);
  const [g, n, k, d] = tools[on];
  return (
    <div className="demo-col">
      <div className="tb" role="toolbar" aria-label="FL Studio toolbar">
        {tools.map(([gl, name], i) => <button key={name} aria-label={name} aria-pressed={on === i} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)}>{gl}</button>)}
      </div>
      <p style={{ color: '#d4d4d8', minHeight: 72, margin: 0 }}><b className="m" style={{ color: 'var(--vi)' }}>{g}</b> <b>{n}</b>{k && <span className="m mute"> · {k}</span>}<br />{L(d)}</p>
    </div>
  );
}

export const DEMOS = { toolbar: ToolbarDemo, genre: GenreDemo, ease: EaseDemo, graph: GraphDemo, layers: LayersDemo, interface: InterfaceDemo, text: TextDemo, premiere: PremiereDemo, jkl: JklDemo, steps: StepsDemo, piano: PianoDemo };

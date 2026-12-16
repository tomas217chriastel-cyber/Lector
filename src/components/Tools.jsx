import { useEffect, useMemo, useRef, useState } from 'react';
import { L, t } from '../lib/i18n.jsx';
import { decode, monoOf, detectTempo, detectKey, detectNote, sliceOnsets, cut, wavBlob, NOTES } from '../lib/music.js';
import { analyzeAudio } from '../lib/audio.js';
import { addFile, useFiles, fmtSize } from '../lib/files.js';
import { Upload } from './ui.jsx';
import { HOT, HOT_CATS } from '../data/hot.js';
import { useApp } from '../lib/store.jsx';

const T = (en, sk) => ({ en, sk });
let actx = null;
const audio = () => { if (!actx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; actx = new A(); } if (actx.state === 'suspended') actx.resume(); return actx; };

const click = (c, at, accent) => {
  const o = c.createOscillator(), g = c.createGain();
  o.frequency.value = accent ? 1760 : 1100;
  g.gain.setValueAtTime(accent ? 0.5 : 0.3, at); g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
  o.connect(g); g.connect(c.destination); o.start(at); o.stop(at + 0.06);
};
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
const base = (n) => n.replace(/\.[^.]+$/, '');

// ---------- shared: pick audio from disk or from the library ----------
function AudioPick({ onFile, label, busy }) {
  const files = useFiles();
  const audioFiles = (files || []).filter((f) => f.kind === 'audio');
  const pick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) onFile(f, false); };
  return (
    <div className="tpick">
      <label className="upl tupl">
        <input type="file" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a,.aif,.aiff" onChange={pick} className="sr" />
        <Upload /> <span>{busy ? t('analysing') : label || t('upSong')}</span>
      </label>
      {audioFiles.length > 0 && (
        <select className="input tsel" value="" onChange={(e) => { const f = audioFiles.find((x) => x.id === e.target.value); if (f) onFile(new File([f.blob], f.name, { type: f.mime }), true); }} aria-label={t('fromLibrary')}>
          <option value="">{t('fromLibrary')} ({audioFiles.length})</option>
          {audioFiles.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      )}
    </div>
  );
}
function SaveBtn({ file, saved, onSaved }) {
  const [state, setState] = useState(saved ? 'done' : 'idle');
  if (!file) return null;
  return (
    <button className="btn sm ghost" disabled={state !== 'idle'} onClick={async () => { setState('busy'); await addFile(file, { source: 'tool' }); setState('done'); onSaved && onSaved(); }}>
      {state === 'done' ? '✓ ' + t('inLibrary') : t('saveLibrary')}
    </button>
  );
}
function useAnalyse(fn) {
  const [s, setS] = useState({ busy: false, err: '', res: null, file: null, fromLib: false });
  const run = async (file, fromLib) => {
    setS({ busy: true, err: '', res: null, file, fromLib });
    try { const res = await fn(file); setS({ busy: false, err: '', res, file, fromLib }); }
    catch (x) { setS({ busy: false, err: (x && x.message) || t('errAudio'), res: null, file, fromLib }); }
  };
  return [s, run];
}
const Big = ({ v, unit, sub }) => <div className="tbig"><b>{v}</b>{unit && <span>{unit}</span>}{sub && <small className="m mute">{sub}</small>}</div>;

// ---------- 1. Tempo meter ----------
function TempoTool() {
  const [s, run] = useAnalyse(async (file) => { const buf = await decode(file); const r = detectTempo(monoOf(buf), buf.sampleRate); if (!r) throw new Error(t('tooShort')); return { ...r, buf }; });
  const [mult, setMult] = useState(1);
  const [play, setPlay] = useState(false);
  const stopRef = useRef(null);
  useEffect(() => () => stopRef.current && stopRef.current(), []);
  useEffect(() => { setMult(1); }, [s.res]);
  const bpm = s.res ? Math.round(s.res.bpm * mult * 10) / 10 : 0;
  const toggle = () => {
    if (play) { stopRef.current && stopRef.current(); setPlay(false); return; }
    const c = audio(); if (!c || !s.res) return;
    const src = c.createBufferSource(); src.buffer = s.res.buf; src.connect(c.destination);
    const t0 = c.currentTime + 0.1; src.start(t0);
    const beat = 60 / bpm; let k = 0;
    const id = setInterval(() => { while (t0 + k * beat < c.currentTime + 0.2) { click(c, t0 + (s.res.offset || 0) + k * beat, k % 4 === 0); k++; } }, 50);
    stopRef.current = () => { clearInterval(id); try { src.stop(); } catch { /* stopped */ } };
    src.onended = () => { clearInterval(id); setPlay(false); };
    setPlay(true);
  };
  return (
    <div className="tbody">
      <AudioPick onFile={(f, lib) => { stopRef.current && stopRef.current(); setPlay(false); run(f, lib); }} busy={s.busy} />
      {s.err && <p className="coral" role="alert">{s.err}</p>}
      {s.res && (
        <>
          <Big v={bpm} unit="BPM" sub={t('measured') + ' ' + (s.res.raw * mult).toFixed(2)} />
          <div className="chips">
            <button className="chip" aria-pressed={mult === 0.5} onClick={() => setMult(mult === 0.5 ? 1 : 0.5)}>÷2 · {s.res.bpm / 2}</button>
            <button className="chip" aria-pressed={mult === 2} onClick={() => setMult(mult === 2 ? 1 : 2)}>×2 · {s.res.bpm * 2}</button>
          </div>
          <p className="tnote">{t('tempoHint')}</p>
          <div className="trow">
            <button className="btn sm vi" onClick={toggle}>{play ? t('stop') : '▶ ' + t('playClick')}</button>
            <button className="btn sm ghost" onClick={() => navigator.clipboard && navigator.clipboard.writeText(String(bpm))}>{t('copy')}</button>
            {!s.fromLib && <SaveBtn file={s.file} />}
          </div>
        </>
      )}
    </div>
  );
}

// ---------- 2. Key finder ----------
const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10] };
function KeyTool() {
  const [s, run] = useAnalyse(async (file) => { const buf = await decode(file); return detectKey(monoOf(buf), buf.sampleRate); });
  const r = s.res;
  return (
    <div className="tbody">
      <AudioPick onFile={run} busy={s.busy} />
      {s.err && <p className="coral" role="alert">{s.err}</p>}
      {r && (
        <>
          <Big v={r.name.replace(' major', '').replace(' minor', '')} unit={r.mode === 'major' ? t('major') : t('minor')} sub={'Camelot ' + r.camelot + ' · ' + t('relative') + ' ' + r.relative} />
          <div className="tmeter" aria-label={t('confidence')}><i style={{ width: Math.round(r.confidence * 100) + '%' }} /><span className="m">{t('confidence')} {Math.round(r.confidence * 100)} %</span></div>
          <div className="chroma" aria-hidden="true">
            {r.chroma.map((v, i) => <span key={i} className={SCALE[r.mode].map((x) => (x + r.tonic) % 12).includes(i) ? 'in' : ''}><i style={{ height: Math.round(v * 100) + '%' }} /><b>{NOTES[i]}</b></span>)}
          </div>
          <p className="tnote"><b>{t('scaleNotes')}:</b> {SCALE[r.mode].map((x) => NOTES[(x + r.tonic) % 12]).join(' · ')}</p>
          <p className="tnote mute">{t('keyHint')} {t('orMaybe')} {r.runnerUp}.</p>
          {!s.fromLib && <div className="trow"><SaveBtn file={s.file} /></div>}
        </>
      )}
    </div>
  );
}

// ---------- 3. Sampler ----------
const PADKEYS = ['1', '2', '3', '4', 'q', 'w', 'e', 'r', 'a', 's', 'd', 'f', 'z', 'x', 'c', 'v'];
function SamplerTool() {
  const [s, run] = useAnalyse(async (file) => { const buf = await decode(file); return { buf, mono: monoOf(buf) }; });
  const [sens, setSens] = useState(0.5);
  const [hot, setHot] = useState(-1);
  const [saved, setSaved] = useState(false);
  const wave = useRef(null);
  const slices = useMemo(() => (s.res ? sliceOnsets(s.res.mono, s.res.buf.sampleRate, sens) : []), [s.res, sens]);
  useEffect(() => { setSaved(false); }, [s.res, sens]);
  const playSlice = (i) => {
    const c = audio(); const sl = slices[i]; if (!c || !sl) return;
    const x = cut(s.res.buf, sl.start, sl.end), b = c.createBuffer(x.channels.length, x.length, x.sampleRate);
    x.channels.forEach((d, k) => b.copyToChannel(d, k));
    const src = c.createBufferSource(); src.buffer = b; src.connect(c.destination); src.start();
    setHot(i); setTimeout(() => setHot((h) => (h === i ? -1 : h)), 160);
  };
  const blobOf = (i) => wavBlob(cut(s.res.buf, slices[i].start, slices[i].end));
  const nameOf = (i) => base(s.file.name) + '-slice-' + String(i + 1).padStart(2, '0') + '.wav';
  useEffect(() => {
    if (!slices.length) return undefined;
    const k = (e) => { if (e.target.closest && e.target.closest('input,textarea,select')) return; const i = PADKEYS.indexOf(e.key.toLowerCase()); if (i >= 0 && i < slices.length) { e.preventDefault(); playSlice(i); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }); // re-bind with the latest slices
  useEffect(() => {
    const c = wave.current; if (!c || !s.res) return;
    const r = c.getBoundingClientRect(), W = (c.width = Math.round(r.width * 2)), H = (c.height = Math.round(r.height * 2)), g = c.getContext('2d'), m = s.res.mono;
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.75)';
    const step = m.length / W;
    for (let x = 0; x < W; x++) { let mx = 0; for (let i = Math.floor(x * step); i < (x + 1) * step; i += 8) mx = Math.max(mx, Math.abs(m[i])); g.fillRect(x, H / 2 - mx * H * 0.45, 1, Math.max(1, mx * H * 0.9)); }
    const acc = getComputedStyle(document.documentElement).getPropertyValue('--vi');
    slices.forEach((sl, i) => { const x = (sl.start / m.length) * W; g.fillStyle = acc; g.fillRect(x, 0, 3, H); g.font = '22px monospace'; g.fillText(String(i + 1), x + 6, 24); });
  }, [s.res, slices]);
  return (
    <div className="tbody">
      <AudioPick onFile={run} busy={s.busy} label={t('upBeat')} />
      {s.err && <p className="coral" role="alert">{s.err}</p>}
      {s.res && (
        <>
          <canvas ref={wave} className="twave" aria-hidden="true" />
          <label className="m trange">{t('sensitivity')} <input type="range" className="range" min="0" max="1" step="0.05" value={sens} onChange={(e) => setSens(+e.target.value)} /> <b>{slices.length}</b></label>
          <div className="pads">
            {slices.map((sl, i) => (
              <div key={i} className={'pad' + (hot === i ? ' hot' : '')}>
                <button className="padp" onPointerDown={(e) => { if (e.pointerType !== 'keyboard') { e.preventDefault(); playSlice(i); } }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playSlice(i); } }} aria-label={t('slice') + ' ' + (i + 1)}>
                  <b>{i + 1}</b><small className="m">{((sl.end - sl.start) / s.res.buf.sampleRate).toFixed(2)} s · {PADKEYS[i].toUpperCase()}</small>
                </button>
                <button className="padl" onClick={() => download(blobOf(i), nameOf(i))} aria-label={t('download') + ' ' + (i + 1)}>↓</button>
              </div>
            ))}
          </div>
          {slices.length === 0 && <p className="tnote">{t('noHits')}</p>}
          <div className="trow">
            <button className="btn sm vi" disabled={!slices.length || saved} onClick={async () => { for (let i = 0; i < slices.length; i++) await addFile(new File([blobOf(i)], nameOf(i), { type: 'audio/wav' }), { source: 'sampler' }); setSaved(true); }}>
              {saved ? '✓ ' + t('inLibrary') : t('saveAll') + ' (' + slices.length + ')'}
            </button>
            <button className="btn sm ghost" disabled={!slices.length} onClick={() => slices.forEach((_, i) => setTimeout(() => download(blobOf(i), nameOf(i)), i * 250))}>{t('downloadAll')}</button>
          </div>
          <p className="tnote mute">{t('samplerHint')}</p>
        </>
      )}
    </div>
  );
}

// ---------- 4. Note finder (808 / one-shot) ----------
function NoteTool() {
  const [s, run] = useAnalyse(async (file) => { const buf = await decode(file); const r = detectNote(monoOf(buf), buf.sampleRate); if (!r) throw new Error(t('tooShort')); return r; });
  const r = s.res;
  const ref = () => {
    const c = audio(); if (!c || !r) return;
    const midi = NOTES.indexOf(r.note) + (r.octave + 1) * 12, f = 440 * 2 ** ((midi - 69) / 12);
    const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = 'sine';
    g.gain.setValueAtTime(0.4, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 1.4);
    o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 1.5);
  };
  return (
    <div className="tbody">
      <AudioPick onFile={run} busy={s.busy} label={t('upOneShot')} />
      {s.err && <p className="coral" role="alert">{s.err}</p>}
      {r && (
        <>
          <Big v={r.note + r.octave} unit={(r.cents > 0 ? '+' : '') + r.cents + ' ct'} sub={r.hz + ' Hz'} />
          <div className="tuner" aria-hidden="true"><i style={{ left: 50 + r.cents + '%' }} /><span /></div>
          <p className="tnote">{Math.abs(r.cents) <= 10 ? t('inTune') : t('tuneBy') + ' ' + (-r.cents) + ' ' + t('cents') + '.'}</p>
          <p className="tnote mute">{t('noteHint')}</p>
          <div className="trow"><button className="btn sm ghost" onClick={ref}>▶ {t('refTone')}</button>{!s.fromLib && <SaveBtn file={s.file} />}</div>
        </>
      )}
    </div>
  );
}

// ---------- 5. Loudness meter ----------
const TARGETS = [['Spotify', -14], ['YouTube', -14], ['Apple Music', -16], ['SoundCloud', -10], ['TikTok / Reels', -14]];
function LoudTool() {
  const [s, run] = useAnalyse((file) => analyzeAudio(file));
  const st = s.res && s.res.stats;
  return (
    <div className="tbody">
      <AudioPick onFile={run} busy={s.busy} />
      {s.err && <p className="coral" role="alert">{s.err}</p>}
      {st && (
        <>
          <Big v={st.lufs != null && isFinite(st.lufs) ? st.lufs.toFixed(1) : '—'} unit="LUFS" sub={t('a_peak') + ' ' + st.peakDb.toFixed(1) + ' dB' + (st.clipped ? ' · ' + t('clips') : '')} />
          <div className="ttable">
            {TARGETS.map(([n, v]) => { const d = v - st.lufs; return <div key={n}><span>{n}</span><span className="m mute">{v} LUFS</span><b className={Math.abs(d) < 1 ? 'lime' : ''}>{Math.abs(d) < 1 ? '✓' : (d > 0 ? '+' : '') + d.toFixed(1) + ' dB'}</b></div>; })}
          </div>
          <p className="tnote mute">{t('loudHint')}</p>
          {!s.fromLib && <div className="trow"><SaveBtn file={s.file} /></div>}
        </>
      )}
    </div>
  );
}

// ---------- 6. Tap tempo + metronome ----------
function TapTool() {
  const [taps, setTaps] = useState([]);
  const [bpm, setBpm] = useState(120);
  const [on, setOn] = useState(false);
  const [beat, setBeat] = useState(-1);
  const st = useRef({});
  const tap = () => {
    const now = performance.now();
    setTaps((x) => {
      const n = (x.length && now - x[x.length - 1] > 2000 ? [] : x).concat(now).slice(-8);
      if (n.length > 1) { const d = (n[n.length - 1] - n[0]) / (n.length - 1); setBpm(Math.round((60000 / d) * 10) / 10); }
      return n;
    });
  };
  useEffect(() => {
    if (!on) return undefined;
    const c = audio(); if (!c) return undefined;
    let next = c.currentTime + 0.05, k = 0;
    const id = setInterval(() => {
      const b = 60 / st.current.bpm;
      while (next < c.currentTime + 0.12) { click(c, next, k % 4 === 0); const kk = k; setTimeout(() => setBeat(kk % 4), Math.max(0, (next - c.currentTime) * 1000)); next += b; k++; }
    }, 25);
    return () => { clearInterval(id); setBeat(-1); };
  }, [on]);
  st.current.bpm = bpm;
  useEffect(() => {
    const k = (e) => { if (e.target.closest && e.target.closest('input,textarea,select,button')) return; if (e.key === 't' || e.key === 'T') { e.preventDefault(); tap(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, []);
  return (
    <div className="tbody">
      <button className="tap" onPointerDown={(e) => { e.preventDefault(); tap(); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } }}>
        <b>{Math.round(bpm * 10) / 10}</b><span className="m">BPM · {taps.length > 1 ? taps.length + ' ' + t('taps') : t('tapHere')}</span>
      </button>
      <div className="beats" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} className={beat === i ? 'on' : ''} />)}</div>
      <label className="m trange">BPM <input type="range" className="range" min="40" max="220" step="1" value={Math.round(bpm)} onChange={(e) => setBpm(+e.target.value)} /> <b>{Math.round(bpm)}</b></label>
      <div className="trow"><button className="btn sm vi" onClick={() => { audio(); setOn(!on); }}>{on ? t('stop') : '▶ ' + t('metronome')}</button><button className="btn sm ghost" onClick={() => setTaps([])}>{t('resetTaps')}</button></div>
      <p className="tnote mute">{t('tapHint')}</p>
    </div>
  );
}

// ---------- 7. Beat calculator: note lengths in ms, Hz and frames ----------
const FPS = [23.976, 24, 25, 29.97, 30, 50, 60];
function BeatCalc() {
  const [bpm, setBpm] = useState(140);
  const [fps, setFps] = useState(30);
  const q = 60000 / (bpm || 1);
  const rows = [['1/1', 4], ['1/2', 2], ['1/4', 1], ['1/8', 0.5], ['1/16', 0.25], ['1/32', 0.125]];
  return (
    <div className="tbody">
      <div className="trow">
        <label className="tfield"><span className="m">BPM</span><input className="input" type="number" inputMode="decimal" min="20" max="400" value={bpm} onChange={(e) => setBpm(+e.target.value)} /></label>
        <label className="tfield"><span className="m">FPS</span><select className="input" value={fps} onChange={(e) => setFps(+e.target.value)}>{FPS.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
      </div>
      <div className="ttable calc">
        <div className="th"><span>{t('note')}</span><span>ms</span><span>{t('dotted')}</span><span>{t('triplet')}</span><span>{t('frames')}</span></div>
        {rows.map(([n, k]) => { const ms = q * k; return <div key={n}><span>{n}</span><b>{ms.toFixed(1)}</b><span>{(ms * 1.5).toFixed(1)}</span><span>{((ms * 2) / 3).toFixed(1)}</span><span>{((ms / 1000) * fps).toFixed(2)}</span></div>; })}
      </div>
      <p className="tnote mute">{t('calcHint')} {t('barIs')} {((q * 4) / 1000).toFixed(3)} s = {(((q * 4) / 1000) * fps).toFixed(1)} {t('frames')}.</p>
    </div>
  );
}

// ---------- 8. Timecode ----------
function TimecodeTool() {
  const [fps, setFps] = useState(25);
  const [frames, setFrames] = useState(250);
  const [tc, setTc] = useState('');
  const nominal = Math.round(fps);
  const toTc = (n) => { const f = n % nominal, s = Math.floor(n / nominal), p = (x) => String(x).padStart(2, '0'); return p(Math.floor(s / 3600)) + ':' + p(Math.floor(s / 60) % 60) + ':' + p(s % 60) + ':' + p(f); };
  const fromTc = (str) => { const a = str.split(/[:;.]/).map(Number); if (a.some(isNaN)) return null; while (a.length < 4) a.unshift(0); return ((a[0] * 60 + a[1]) * 60 + a[2]) * nominal + a[3]; };
  const shown = tc !== '' ? tc : toTc(frames);
  return (
    <div className="tbody">
      <label className="tfield"><span className="m">FPS</span><select className="input" value={fps} onChange={(e) => setFps(+e.target.value)}>{FPS.map((f) => <option key={f} value={f}>{f}</option>)}</select></label>
      <label className="tfield"><span className="m">{t('timecode')} (HH:MM:SS:FF)</span><input className="input mono" inputMode="numeric" value={shown} onChange={(e) => { setTc(e.target.value); const n = fromTc(e.target.value); if (n != null) setFrames(n); }} onBlur={() => setTc('')} /></label>
      <label className="tfield"><span className="m">{t('frames')}</span><input className="input mono" type="number" inputMode="numeric" min="0" value={frames} onChange={(e) => { setTc(''); setFrames(Math.max(0, Math.round(+e.target.value))); }} /></label>
      <Big v={(frames / fps).toFixed(3)} unit={t('seconds')} sub={fps % 1 ? t('ndf') : ''} />
      <p className="tnote mute">{t('tcHint')}</p>
    </div>
  );
}

// ---------- 9. Export size ----------
const PRESETS = [['YouTube 1080p', 10, 320], ['YouTube 4K', 45, 320], ['Instagram / TikTok', 6, 256], ['ProRes 422 1080p', 147, 1536]];
function ExportTool() {
  const [min, setMin] = useState(3);
  const [sec, setSec] = useState(0);
  const [v, setV] = useState(10);
  const [a, setA] = useState(320);
  const [target, setTarget] = useState(100);
  const dur = min * 60 + sec;
  const mb = ((v * 1e6 + a * 1e3) * dur) / 8 / 1e6;
  const fit = dur > 0 ? Math.max(0, ((target * 8 * 1e6) / dur - a * 1e3) / 1e6) : 0;
  return (
    <div className="tbody">
      <div className="chips">{PRESETS.map(([n, vv, aa]) => <button key={n} className="chip" aria-pressed={v === vv && a === aa} onClick={() => { setV(vv); setA(aa); }}>{n}</button>)}</div>
      <div className="trow">
        <label className="tfield"><span className="m">{t('minutes')}</span><input className="input" type="number" inputMode="numeric" min="0" value={min} onChange={(e) => setMin(Math.max(0, +e.target.value))} /></label>
        <label className="tfield"><span className="m">{t('seconds')}</span><input className="input" type="number" inputMode="numeric" min="0" max="59" value={sec} onChange={(e) => setSec(Math.max(0, +e.target.value))} /></label>
      </div>
      <div className="trow">
        <label className="tfield"><span className="m">{t('video')} Mbps</span><input className="input" type="number" inputMode="decimal" min="0" value={v} onChange={(e) => setV(+e.target.value)} /></label>
        <label className="tfield"><span className="m">{t('audioW')} kbps</span><input className="input" type="number" inputMode="numeric" min="0" value={a} onChange={(e) => setA(+e.target.value)} /></label>
      </div>
      <Big v={mb >= 1000 ? (mb / 1000).toFixed(2) : mb.toFixed(0)} unit={mb >= 1000 ? 'GB' : 'MB'} sub={fmtSize(mb * 1e6)} />
      <label className="tfield"><span className="m">{t('mustFit')} (MB)</span><input className="input" type="number" inputMode="numeric" min="1" value={target} onChange={(e) => setTarget(+e.target.value)} /></label>
      <p className="tnote">{t('useBitrate')} <b>{fit.toFixed(2)} Mbps</b>.</p>
    </div>
  );
}

// ---------- hot right now ----------
const txt = (x) => (typeof x === 'string' ? x : L(x));
function HotQuiz() {
  const [app] = useApp();
  const [cat, setCat] = useState('all');
  const deck = useMemo(() => {
    const sh = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
    const pool = HOT.filter((h) => cat === 'all' || h.cat === cat);
    const mine = sh(pool.filter((h) => h.app === app)), rest = sh(pool.filter((h) => h.app !== app));
    return [...mine, ...rest].map((h) => ({ ...h, order: sh(h.o.map((_, i) => i)) }));
  }, [app, cat]);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const h = deck[i % deck.length];
  const next = () => { setPick(null); setI((n) => n + 1); };
  const pickCat = (c) => { setCat(c); setI(0); setPick(null); };
  return (
    <div className="tbody hot">
      <div className="chips">
        <button className="chip" aria-pressed={cat === 'all'} onClick={() => pickCat('all')}>{t('all')}</button>
        {HOT_CATS.map(([id, n]) => <button key={id} className="chip" aria-pressed={cat === id} onClick={() => pickCat(id)}>{L(n)}</button>)}
      </div>
      <div className="m mute">{txt(h.tag)} · {(i % deck.length) + 1}/{deck.length}</div>
      <h3 className="hotq">{txt(h.q)}</h3>
      <div className="hoto">
        {h.order.map((oi) => {
          const st = pick === null ? '' : oi === h.a ? ' ok' : oi === pick ? ' no' : ' dim';
          return <button key={oi} className={'hotb' + st} disabled={pick !== null} onClick={() => setPick(oi)}>{txt(h.o[oi])}</button>;
        })}
      </div>
      {pick !== null && (
        <div className="hotwhy" role="status">
          <b className={pick === h.a ? 'lime' : 'coral'}>{pick === h.a ? t('hotRight') : t('hotNot')}</b> {txt(h.why)}
        </div>
      )}
      {pick !== null && <button className="btn sm vi" onClick={next} autoFocus>{t('hotNext')} →</button>}
    </div>
  );
}

// ---------- registry ----------
export const TOOLS = [
  { id: 'hot', n: T('Hot right now', 'Práve frčí'), d: T('Quick questions on what’s new and trending.', 'Rýchle otázky o novinkách a trendoch.'), apps: ['fl', 'pr', 'ae'], C: HotQuiz },
  { id: 'tempo', n: T('Tempo meter', 'Merač tempa'), d: T('Upload a song, get its exact BPM.', 'Nahraj skladbu, zistíš presné BPM.'), apps: ['fl', 'pr', 'ae'], C: TempoTool },
  { id: 'key', n: T('Key finder', 'Hľadač tóniny'), d: T('Finds the key and the scale notes.', 'Nájde tóninu a tóny stupnice.'), apps: ['fl'], C: KeyTool },
  { id: 'sampler', n: T('Sampler', 'Sampler'), d: T('Cuts a beat into playable samples.', 'Rozstrihá beat na hrateľné samply.'), apps: ['fl'], C: SamplerTool },
  { id: 'note', n: T('808 tuner', 'Ladička 808'), d: T('The note of an 808 or one-shot.', 'Tón 808 alebo one-shotu.'), apps: ['fl'], C: NoteTool },
  { id: 'loud', n: T('Loudness meter', 'Merač hlasitosti'), d: T('LUFS and how far from Spotify or YouTube.', 'LUFS a koľko chýba do Spotify či YouTube.'), apps: ['fl', 'pr'], C: LoudTool },
  { id: 'tap', n: T('Tap tempo', 'Ťukanie tempa'), d: T('Tap the beat; metronome included.', 'Ťukaj do rytmu; s metronómom.'), apps: ['fl', 'pr', 'ae'], C: TapTool },
  { id: 'calc', n: T('Beat calculator', 'Kalkulačka dôb'), d: T('Note lengths in ms and frames.', 'Dĺžky nôt v ms a snímkach.'), apps: ['fl', 'ae', 'pr'], C: BeatCalc },
  { id: 'tc', n: T('Timecode', 'Timecode'), d: T('Frames, timecode and seconds.', 'Snímky, timecode a sekundy.'), apps: ['ae', 'pr'], C: TimecodeTool },
  { id: 'export', n: T('Export size', 'Veľkosť exportu'), d: T('File size from bitrate, or the reverse.', 'Veľkosť súboru z bitrate alebo naopak.'), apps: ['pr', 'ae'], C: ExportTool }
];
export const toolsFor = (app) => [...TOOLS].sort((a, b) => (b.apps.includes(app) ? 1 : 0) - (a.apps.includes(app) ? 1 : 0) || a.apps.indexOf(app) - b.apps.indexOf(app));
export const toolName = (tool) => L(tool.n);

// Small live picture per tool for its home tile.
export function ToolArt({ id }) {
  if (id === 'hot') return <div className="ta ta-hot"><b>?</b><i /><i /><i /><span className="m">{t('hotTag')}</span></div>;
  if (id === 'tempo') return <div className="ta ta-tempo"><i /><b>128</b><span className="m">BPM</span></div>;
  if (id === 'key') return <div className="ta ta-key">{NOTES.map((n, i) => <span key={n} style={{ transform: `rotate(${i * 30}deg) translateY(-42px) rotate(${-i * 30}deg)` }} className={[9, 0, 4].includes(i) ? 'in' : ''}>{n}</span>)}<b>Am</b></div>;
  if (id === 'sampler') return <div className="ta ta-pads">{Array.from({ length: 16 }, (_, i) => <i key={i} style={{ animationDelay: ((i * 7) % 16) * 130 + 'ms' }} />)}</div>;
  if (id === 'note') return <div className="ta ta-note"><b>A1</b><span className="needle" /><span className="arc" /></div>;
  if (id === 'loud') return <div className="ta ta-loud">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ animationDelay: i * 90 + 'ms' }} />)}<b className="m">-14 LUFS</b></div>;
  if (id === 'tap') return <div className="ta ta-tap"><i /><i /><b className="m">TAP</b></div>;
  if (id === 'calc') return <div className="ta ta-calc"><span>♩ = 428.6 ms</span><span>♪ = 214.3 ms</span><span>𝅘𝅥𝅯 = 107.1 ms</span></div>;
  if (id === 'tc') return <div className="ta ta-tc m"><b>00:00:10:</b><b className="ff" /></div>;
  return <div className="ta ta-export"><i /><b className="m">245 MB</b></div>;
}

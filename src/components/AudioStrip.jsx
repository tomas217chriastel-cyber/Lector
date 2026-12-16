import { useEffect, useRef, useState } from 'react';
import { analyzeAudio, audioChecks } from '../lib/audio.js';
import { t } from '../lib/i18n.jsx';
import { Upload } from './ui.jsx';

const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

// Upload an exported track: player over its waveform + spectrogram, measured checks below.
// `marks` are times (s) Claude pointed at; `seek` jumps playback there.
export default function AudioStrip({ track, onTrack, target, marks = [], seekTo }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pos, setPos] = useState(0);
  const [playing, setPlaying] = useState(false);
  const el = useRef(null);
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    setBusy(true); setErr('');
    try { onTrack(await analyzeAudio(f)); setPos(0); }
    catch (x) { setErr(x.message || t('errGeneric')); }
    setBusy(false);
  };
  useEffect(() => {
    if (seekTo && el.current && track) { el.current.currentTime = seekTo.at; el.current.play().catch(() => {}); }
  }, [seekTo, track]);
  const jump = (e) => {
    if (!el.current || !track) return;
    const r = e.currentTarget.getBoundingClientRect();
    el.current.currentTime = ((e.clientX - r.left) / r.width) * track.duration;
    if (el.current.paused) el.current.play().catch(() => {});
  };
  const toggle = () => { const a = el.current; if (!a) return; if (a.paused) a.play().catch(() => {}); else a.pause(); };
  const checks = track ? audioChecks(track.stats, target) : [];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      {!track ? (
        <div className="card" style={{ aspectRatio: '16 / 9', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
          <label className="upl">
            <input type="file" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a" onChange={pick} className="sr" />
            <Upload /> <span>{busy ? t('analysing') : t('upAudio')}</span>
          </label>
        </div>
      ) : (
        <>
          <div className="aud card">
            <button className="aud-pic" onClick={jump} aria-label={t('seek')}>
              <img src={track.frames[0].url} alt={t('audioPic')} />
              {marks.map((m, i) => <span key={i} className="aud-mark" style={{ left: (m / track.duration) * 100 + '%' }} aria-hidden="true" />)}
              <span className="aud-head" style={{ left: (pos / track.duration) * 100 + '%' }} aria-hidden="true" />
            </button>
            <div className="aud-bar">
              <button className="icon-btn" onClick={toggle} aria-label={playing ? t('pause') : t('play')}>
                {playing
                  ? <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" /></svg>
                  : <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z" /></svg>}
              </button>
              <span className="m">{fmt(pos)} / {fmt(track.duration)}</span>
              <span className="m mute aud-name">{track.name}</span>
            </div>
            <audio ref={el} src={track.url} preload="auto" onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)}
              onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
          </div>
          <div className="achecks">
            {checks.map((c) => (
              <div key={c.k} className={'acheck ' + (c.ok === true ? 'ok' : c.ok === false ? 'bad' : 'warn')}>
                <span className="m">{t('a_' + c.k)}</span><b>{c.v}</b><span>{c.text}</span>
              </div>
            ))}
          </div>
          <label className="btn sm ghost" style={{ alignSelf: 'flex-start' }}><input type="file" accept="audio/*,.wav,.mp3,.ogg,.flac,.m4a" onChange={pick} className="sr" />{busy ? t('analysing') : t('other')}</label>
        </>
      )}
      {err && <span className="coral" role="alert">{err}</span>}
    </div>
  );
}

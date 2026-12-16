import { useState } from 'react';
import { extractFrames, fmtT } from '../lib/frames.js';
import { Upload } from './ui.jsx';

// Upload button + big preview + strip of frames. Calls onFrames(result).
export default function FrameStrip({ video, onVideo, flagged = [], sel, onSel }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    setBusy(true); setErr('');
    try { const r = await extractFrames(f); onVideo({ ...r, name: f.name }); onSel(0); }
    catch (x) { setErr(x.message || 'Video sa nepodarilo načítať.'); }
    setBusy(false);
  };
  const cur = video && video.frames[sel || 0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
      <div className="glass" style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {cur ? (
          <>
            <img src={cur.url} alt={'Snímka ' + fmtT(cur.t)} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }} />
            <span className="scan" aria-hidden="true" />
            <div className="m" style={{ position: 'absolute', left: 21, top: 21, padding: '5px 8px', borderRadius: 5, background: 'rgba(11,11,12,.7)' }}>Snímka {fmtT(cur.t)} · {(sel || 0) + 1}/{video.frames.length}</div>
            {flagged.includes(sel) && <div className="m coral" style={{ position: 'absolute', right: 21, top: 21, padding: '5px 8px', borderRadius: 5, background: 'rgba(11,11,12,.7)' }}>✕ Claude tu niečo našiel</div>}
          </>
        ) : (
          <label className="upl">
            <input type="file" accept="video/*" onChange={pick} className="sr" />
            <Upload /> <span>{busy ? 'Vyberám snímky…' : 'Nahraj video (.mp4)'}</span>
          </label>
        )}
      </div>
      {video && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0,1fr))', gap: 8 }}>
            {video.frames.map((f, i) => (
              <button key={i} onClick={() => onSel(i)} aria-pressed={i === sel} aria-label={'Snímka ' + fmtT(f.t)} className="thumb"
                style={{ boxShadow: i === sel ? '0 0 0 2px ' + (flagged.includes(i) ? 'var(--coral)' : 'var(--vi)') + ', 0 0 21px rgba(167,139,250,.4)' : 'none', opacity: i === sel ? 1 : 0.62 }}>
                <img src={f.url} alt="" />
                {flagged.includes(i) && <span className="flag" aria-hidden="true" />}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 13, flexWrap: 'wrap' }}>
            <span className="m mute">{video.name} · {video.duration.toFixed(1).replace('.', ',')} s · {video.width} × {video.height}</span>
            <label className="btn sm ghost"><input type="file" accept="video/*" onChange={pick} className="sr" />{busy ? 'Načítavam…' : 'Iné video'}</label>
          </div>
        </>
      )}
      {err && <span className="coral" role="alert">{err}</span>}
    </div>
  );
}

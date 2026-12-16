import { useState } from 'react';
import { extractFrames, fmtT } from '../lib/frames.js';
import { t } from '../lib/i18n.jsx';
import { Upload } from './ui.jsx';

// Upload a video (or an image when kind = 'image'), then show a big preview and the frames.
export default function FrameStrip({ video, onVideo, flagged = [], sel, onSel, kind = 'video' }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const accept = kind === 'image' ? 'image/*' : 'video/*';
  const pick = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    setBusy(true); setErr('');
    try { const r = await extractFrames(f); onVideo({ ...r, name: f.name, file: f }); onSel(0); }
    catch (x) { setErr(x.message || t('errGeneric')); }
    setBusy(false);
  };
  const cur = video && video.frames[sel || 0];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
      <div className="card" style={{ position: 'relative', aspectRatio: '16 / 9', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
        {cur ? (
          <>
            <img src={cur.url} alt={video.image ? video.name : t('frameW') + ' ' + fmtT(cur.t)} style={{ width: '100%', height: '100%', objectFit: 'contain', background: '#000' }} />
            {!video.image && <div className="m" style={{ position: 'absolute', left: 13, top: 13, padding: '5px 8px', borderRadius: 5, background: 'rgba(11,11,12,.7)' }}>{fmtT(cur.t)} · {(sel || 0) + 1}/{video.frames.length}</div>}
            {flagged.includes(sel) && <div className="m coral" style={{ position: 'absolute', right: 13, top: 13, padding: '5px 8px', borderRadius: 5, background: 'rgba(11,11,12,.7)' }}>✕ {t('claudeFound')}</div>}
          </>
        ) : (
          <label className="upl">
            <input type="file" accept={accept} onChange={pick} className="sr" />
            <Upload /> <span>{busy ? t('reading') : kind === 'image' ? t('upImage') : t('upVideo')}</span>
          </label>
        )}
      </div>
      {video && (
        <>
          {video.frames.length > 1 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0,1fr))', gap: 6 }}>
              {video.frames.map((f, i) => (
                <button key={i} onClick={() => onSel(i)} aria-pressed={i === sel} aria-label={t('frameW') + ' ' + fmtT(f.t)} className="thumb"
                  style={{ boxShadow: i === sel ? '0 0 0 2px ' + (flagged.includes(i) ? 'var(--coral)' : 'var(--vi)') : 'none', opacity: i === sel ? 1 : 0.6 }}>
                  <img src={f.url} alt="" />
                  {flagged.includes(i) && <span className="flag" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 13, flexWrap: 'wrap' }}>
            <span className="m mute">{video.name}{video.image ? '' : ' · ' + fmtT(video.duration)} · {video.width} × {video.height}</span>
            <label className="btn sm ghost"><input type="file" accept={accept} onChange={pick} className="sr" />{busy ? t('reading') : t('other')}</label>
          </div>
        </>
      )}
      {err && <span className="coral" role="alert">{err}</span>}
    </div>
  );
}

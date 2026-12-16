import { NotFound } from '../components/fx.jsx';
import { useEffect, useState } from 'react';
import { findExercise, findLesson, appName } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { askClaudeJSON, claudeErrorText } from '../lib/platform.js';
import { fmtT } from '../lib/frames.js';
import { t, L, getLang } from '../lib/i18n.jsx';
import FrameStrip from '../components/FrameStrip.jsx';
import AudioStrip from '../components/AudioStrip.jsx';
import { addFile } from '../lib/files.js';
import { Rise, Arrow, Spark, Check, pad } from '../components/ui.jsx';

const VERDICT = { done: ['vDone', 'lime'], almost: ['vAlmost', 'amber'], redo: ['vRedo', 'coral'] };

function audioWhat(v) {
  const s = v.stats, r = (x, d = 1) => (x == null || !isFinite(x) ? 'n/a' : (Math.round(x * 10 ** d) / 10 ** d).toString());
  return `An exported audio track, ${r(s.duration)} s, ${s.channels === 1 ? 'mono' : 'stereo'}, ${s.sampleRate} Hz.
You cannot hear it. You get exact measurements and one picture: waveform on top (red lines = clipping), spectrogram below (log frequency, 30 Hz bottom to 18 kHz top, time left to right, brighter = louder).
Measured: peak ${r(s.peakDb)} dBFS, clipped samples ${s.clipped}${s.clipAt.length ? ' at ' + s.clipAt.map((x) => r(x) + ' s').join(', ') : ''}, integrated loudness ${r(s.lufs)} LUFS, RMS ${r(s.rmsDb)} dBFS,
tempo estimate ${s.bpm ? r(s.bpm) + ' BPM (could be half or double)' : 'unclear'}, length ${s.bars ? r(s.bars) + ' bars at that tempo' : 'n/a'},
stereo width ${r(s.width * 100, 0)} %, L/R correlation ${r(s.correlation, 2)}, silence at start ${r(s.startSilence)} s and end ${r(s.endSilence)} s,
energy share sub<60 Hz ${s.balance.sub} %, low 60-250 ${s.balance.low} %, mid 250-2k ${s.balance.mid} %, high-mid 2-6k ${s.balance.highMid} %, air >6k ${s.balance.air} %.
Judge only what the numbers and picture show (levels, clipping, tempo, length, structure from the spectrogram, balance). Say plainly that you read the sound from measurements, not by ear.`;
}

function prompt(app, e, video, checks) {
  const sk = getLang() === 'sk';
  if (video.audio) {
    return `You are a friendly ${appName(app)} mentor for a complete beginner. Short, encouraging, honest. No grades. Write in ${sk ? 'Slovak' : 'English'}.

Exercise "${e.title.en}": ${e.brief.en}
Techniques: ${e.techniques.map((x) => (x.en || x)).join(', ')}.
Checklist: ${e.checklist.map((c, i) => (checks[i] ? '[x] ' : '[ ] ') + c.en).join('; ')}.
${audioWhat(video)}

Return only JSON:
{"good":["what works", ...max 3],
 "fix":[{"at":time in seconds or null,"text":"what to fix and why"}, ...max 4],
 "how":["concrete step in ${appName(app)} with the shortcut", ...max 4],
 "verdict":"done"|"almost"|"redo"}`;
  }
  const what = video.image ? `One screenshot, ${video.width}×${video.height}.` : `Video: ${video.duration.toFixed(1)} s, ${video.width}×${video.height}. ${video.frames.length} frames at: ${video.frames.map((f, i) => i + ': ' + f.t.toFixed(1) + ' s').join(', ')}.`;
  return `You are a friendly ${appName(app)} mentor for a complete beginner. Short, encouraging, honest. No grades. Write in ${sk ? 'Slovak' : 'English'}.

Exercise "${e.title.en}": ${e.brief.en}
Techniques: ${e.techniques.map((x) => (x.en || x)).join(', ')}.
Checklist: ${e.checklist.map((c, i) => (checks[i] ? '[x] ' : '[ ] ') + c.en).join('; ')}.
${what}

Judge whether it meets the brief. Return only JSON:
{"good":["what works", ...max 3],
 "fix":[{"frame":frame number 0-${video.frames.length - 1} or null,"text":"what to fix and why"}, ...max 4],
 "how":["concrete step in ${appName(app)} with the shortcut", ...max 4],
 "verdict":"done"|"almost"|"redo"}
${video.image ? '' : 'You only see still frames, so say motion is estimated.'}`;
}

export default function Exercise({ id }) {
  const { item: e, app } = findExercise(id);
  const { p, change } = useProgress();
  const [cur, setApp] = useApp();
  const [video, setVideoRaw] = useState(null);
  // Every upload is kept in the learner's library.
  const setVideo = (v) => { setVideoRaw(v); if (v && v.file) addFile(v.file, { source: 'exercise', app }).catch(() => {}); };
  const [sel, setSel] = useState(0);
  const [seek, setSeek] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { if (app && app !== cur) setApp(app); }, [app]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!e) return <NotFound href="#exercises" label={t('exercises')} />;
  const st = p.exercises[id] || {};
  const checks = st.checks || [];
  const fb = st.feedback;
  const lesson = findLesson(e.lesson).item;
  const isAudio = e.upload === 'audio';
  const flagged = fb && video ? fb.fix.map((f) => f.frame).filter((n) => Number.isInteger(n)) : [];
  const marks = fb && video && video.audio ? fb.fix.map((f) => f.at).filter((n) => typeof n === 'number') : [];

  const toggle = (i) => change((d) => {
    const x = d.exercises[id] || (d.exercises[id] = { status: 'todo' });
    x.checks = x.checks || []; x.checks[i] = !x.checks[i];
  });
  const send = async () => {
    setBusy(true); setErr('');
    try {
      const r = await askClaudeJSON(prompt(app, e, video, checks), { images: video.frames.map((f) => f.blob) });
      const clean = {
        good: (r.good || []).map(String).slice(0, 3),
        fix: (r.fix || []).slice(0, 4).map((f) => ({
          frame: !video.audio && Number.isInteger(f.frame) && f.frame >= 0 && f.frame < video.frames.length ? f.frame : null,
          at: video.audio && typeof f.at === 'number' && f.at >= 0 && f.at <= video.duration ? f.at : null,
          text: String(f.text || '')
        })),
        how: (r.how || []).map(String).slice(0, 4),
        verdict: VERDICT[r.verdict] ? r.verdict : 'almost'
      };
      change((d) => {
        const x = d.exercises[id] || (d.exercises[id] = {});
        x.feedback = clean; x.at = Date.now();
        x.status = clean.verdict === 'done' ? 'done' : (x.status === 'done' ? 'done' : 'sent');
      });
      const first = clean.fix.find((f) => f.frame !== null); if (first) setSel(first.frame);
    } catch (x) { setErr(claudeErrorText(x)); }
    setBusy(false);
  };
  const markDone = () => change((d) => { const x = d.exercises[id] || (d.exercises[id] = {}); x.status = x.status === 'done' ? 'sent' : 'done'; });

  return (
    <div className="page">
      <header className="phead">
        <a href="#exercises" className="m mute" style={{ textDecoration: 'none' }}>← {t('exercises')} · {e.mins} min</a>
        <h1 className="h-xl"><Rise text={L(e.title)} /></h1>
        <p className="sub bi" style={{ animationDelay: '300ms' }}>{L(e.brief)}</p>
      </header>

      <section className="split even bi" style={{ animationDelay: '400ms' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div>
            <div className="label">{t('tips')}</div>
            <ul className="tips" style={{ marginTop: 0 }}>{e.hints.map((h, i) => <li key={i}>{L(h)}</li>)}</ul>
          </div>
          <div>
            <div className="label">{t('checklist')} · {checks.filter(Boolean).length}/{e.checklist.length}</div>
            {e.checklist.map((c, i) => (
              <button key={i} className="crow" aria-pressed={!!checks[i]} onClick={() => toggle(i)} style={{ width: '100%' }}>
                <span className={'chk' + (checks[i] ? ' on' : '')}>{checks[i] && <Check />}</span><span>{L(c)}</span>
              </button>
            ))}
          </div>
          {lesson && <a href={'#lesson-' + lesson.id} className="btn ghost sm" style={{ alignSelf: 'flex-start' }}>{t('repeatLesson')}: {L(lesson.title)} <Arrow /></a>}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          {isAudio
            ? <AudioStrip track={video} onTrack={setVideo} target={e.target} marks={marks} seekTo={seek} />
            : <FrameStrip video={video} onVideo={setVideo} flagged={flagged} sel={sel} onSel={setSel} kind={e.upload || 'video'} />}
          <button className="btn vi" disabled={!video || busy} onClick={send}>
            {busy ? <><span className="loader" /> {isAudio ? t('listening') : t('looking')}</> : <><Spark /> {t('sendClaude')}</>}
          </button>
          {err && <span className="coral" role="alert">{err}</span>}
          {fb && (
            <div className="card msg" style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">{t('feedback')}</span><span className={'m ' + VERDICT[fb.verdict][1]}>{t(VERDICT[fb.verdict][0])}</span></div>
              {fb.good.length > 0 && <><div className="m lime">{t('good')}</div><ul className="fbl">{fb.good.map((g, i) => <li key={i}>{g}</li>)}</ul></>}
              {fb.fix.length > 0 && <><div className="m coral">{t('fix')}</div><ul className="fbl">{fb.fix.map((f, i) => (
                <li key={i}>{f.at != null && video && video.audio ? <button className="tag" onClick={() => setSeek({ at: f.at })}>▶ {Math.floor(f.at / 60)}:{String(Math.floor(f.at % 60)).padStart(2, '0')}</button> : null}{f.frame != null && video && video.frames.length > 1 ? <button className="tag" onClick={() => setSel(f.frame)}>{pad(f.frame + 1)} · {fmtT(video.frames[f.frame].t)}</button> : null} {f.text}</li>
              ))}</ul></>}
              {fb.how.length > 0 && <><div className="m vi">{t('how')}</div><ol className="fbl">{fb.how.map((h, i) => <li key={i}>{h}</li>)}</ol></>}
            </div>
          )}
          <button className="btn ghost" onClick={markDone}>{st.status === 'done' ? '✓ ' + t('unmark') : t('markDone')}</button>
        </div>
      </section>
    </div>
  );
}

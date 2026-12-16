import { useState } from 'react';
import { exerciseById } from '../data/exercises.js';
import { lessonById } from '../data/lessons.js';
import { useProgress } from '../lib/store.jsx';
import { askClaudeJSON, claudeErrorText } from '../lib/platform.js';
import { fmtT } from '../lib/frames.js';
import FrameStrip from '../components/FrameStrip.jsx';
import { Rise, Arrow, Spark, Check, pad } from '../components/ui.jsx';

const VERDICT = { done: ['Splnené', 'lime'], almost: ['Skoro hotové', 'amber'], redo: ['Ešte raz', 'coral'] };

function prompt(e, video, checks) {
  return `Si priateľský mentor After Effects a Premiere Pro pre úplného začiatočníka. Odpovedaj po slovensky, stručne, povzbudivo, ale úprimne. Žiadne známky.

Zadanie cvičenia „${e.title}“: ${e.brief}
Techniky: ${e.techniques.join(', ')}.
Kontrolný zoznam: ${e.checklist.map((c, i) => (checks[i] ? '[x] ' : '[ ] ') + c).join('; ')}.
Video: ${video.duration.toFixed(1)} s, ${video.width}×${video.height}. Posielam ${video.frames.length} snímok v časoch: ${video.frames.map((f, i) => i + ': ' + f.t.toFixed(1) + ' s').join(', ')}.

Pozri sa na snímky a zhodnoť, či zadanie spĺňa. Vráť iba JSON:
{"good":["čo sa podarilo", ...max 3],
 "fix":[{"frame":číslo snímky 0-${video.frames.length - 1} alebo null,"text":"čo opraviť a prečo"}, ...max 4],
 "how":["konkrétny krok v AE/Premiere aj so skratkou", ...max 4],
 "verdict":"done"|"almost"|"redo"}
Pohyb zo statických snímok len odhaduj a povedz to.`;
}

export default function Exercise({ id }) {
  const e = exerciseById(id);
  const { p, change } = useProgress();
  const [video, setVideo] = useState(null);
  const [sel, setSel] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  if (!e || e.locked) return <div className="page"><h1 className="h-l">Toto cvičenie ešte nie je pripravené.</h1><a className="btn" href="#cvicenia">Späť na cvičenia <Arrow /></a></div>;
  const st = p.exercises[id] || {};
  const checks = st.checks || [];
  const fb = st.feedback;
  const lesson = lessonById(e.lesson);
  const flagged = fb && video ? fb.fix.map((f) => f.frame).filter((n) => Number.isInteger(n)) : [];

  const toggle = (i) => change((d) => {
    const x = d.exercises[id] || (d.exercises[id] = { status: 'todo' });
    x.checks = x.checks || []; x.checks[i] = !x.checks[i];
  });
  const send = async () => {
    setBusy(true); setErr('');
    try {
      const r = await askClaudeJSON(prompt(e, video, checks), { images: video.frames.map((f) => f.blob) });
      const clean = {
        good: (r.good || []).map(String).slice(0, 3),
        fix: (r.fix || []).slice(0, 4).map((f) => ({ frame: Number.isInteger(f.frame) && f.frame >= 0 && f.frame < video.frames.length ? f.frame : null, text: String(f.text || '') })),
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
      <div className="phi end">
        <div>
          <a href="#cvicenia" className="m mute">← Cvičenia · Úroveň {e.level}</a>
          <h1 className="h-xl" style={{ marginTop: 13 }}><Rise text={e.title} /></h1>
        </div>
        <div className="bi" style={{ animationDelay: '500ms', display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{e.techniques.map((t) => <span key={t} className="tag">{t}</span>)}</div>
          <span className="m mute">{e.mins} min · {st.status === 'done' ? <span className="lime">✓ hotové</span> : 'rozpracované'}</span>
        </div>
      </div>

      <section className="phi bi" style={{ animationDelay: '600ms' }}>
        <div className="glass" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="m vi">Zadanie</div>
          <p className="h-s" style={{ fontWeight: 400, lineHeight: 1.45 }}>{e.brief}</p>
          <div className="m mute" style={{ marginTop: 8 }}>Tipy</div>
          <ol style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 21 }}>{e.hints.map((h, i) => <li key={i} className="mute">{h}</li>)}</ol>
          {lesson && <a href={'#lekcia-' + lesson.id} className="btn ghost sm" style={{ alignSelf: 'flex-start' }}>Lekcia: {lesson.title} <Arrow /></a>}
        </div>
        <div className="glass" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="m vi">Kontrola pred odoslaním</div>
          {e.checklist.map((c, i) => (
            <button key={i} className="crow" aria-pressed={!!checks[i]} onClick={() => toggle(i)}>
              <span className={'chk' + (checks[i] ? ' on' : '')}>{checks[i] && <Check />}</span><span>{c}</span>
            </button>
          ))}
          <div className="m mute" style={{ marginTop: 'auto' }}>{checks.filter(Boolean).length}/{e.checklist.length} odškrtnuté</div>
        </div>
      </section>

      <section className="phi bi" style={{ animationDelay: '700ms' }}>
        <FrameStrip video={video} onVideo={setVideo} flagged={flagged} sel={sel} onSel={setSel} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="h-m">Spätná väzba</div>
          <button className="btn vi" data-mag disabled={!video || busy} onClick={send}>
            {busy ? <><span className="loader" /> Claude pozerá snímky…</> : <><Spark /> Pošli Claudovi</>}
          </button>
          {err && <span className="coral" role="alert">{err}</span>}
          {fb && (
            <div className="glass msg" style={{ padding: 21, display: 'flex', flexDirection: 'column', gap: 13 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">Mentor Claude</span><span className={'m ' + VERDICT[fb.verdict][1]}>{VERDICT[fb.verdict][0]}</span></div>
              {fb.good.length > 0 && <><div className="m lime">Podarilo sa</div><ul className="fbl">{fb.good.map((g, i) => <li key={i}>{g}</li>)}</ul></>}
              {fb.fix.length > 0 && <><div className="m coral">Oprav</div><ul className="fbl">{fb.fix.map((f, i) => (
                <li key={i}>{f.frame !== null && video ? <button className="tag" onClick={() => setSel(f.frame)}>{pad(f.frame + 1)} · {fmtT(video.frames[f.frame].t)}</button> : null} {f.text}</li>
              ))}</ul></>}
              {fb.how.length > 0 && <><div className="m vi">Ako na to</div><ol className="fbl">{fb.how.map((h, i) => <li key={i}>{h}</li>)}</ol></>}
            </div>
          )}
          <button className="btn ghost" onClick={markDone}>{st.status === 'done' ? '✓ Hotové (zrušiť)' : 'Označiť ako hotové'}</button>
        </div>
      </section>
    </div>
  );
}

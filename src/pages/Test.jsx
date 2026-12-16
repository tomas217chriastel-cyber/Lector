import { NotFound, DitherText } from '../components/fx.jsx';
import { useState } from 'react';
import { findTest } from '../data/index.js';
import { useProgress, useOS } from '../lib/store.jsx';
import { t as tr, L, word } from '../lib/i18n.jsx';
import { comboOf, matches, matchesTyped } from '../lib/keys.js';
import KeyType, { isTouch } from '../components/KeyType.jsx';
import { PASS } from '../lib/levels.js';
import { Arrow, Caps, pad } from '../components/ui.jsx';

function shuffled(arr, seed) {
  const a = arr.map((x, i) => [x, i]);
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  // never start already solved
  if (a.every(([, i], k) => i === k) && a.length > 1) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

export default function Test({ id }) {
  const { p, change, status } = useProgress();
  const t = id === 'claude' ? p.gen : findTest(id).item;
  const [os] = useOS();
  const [run, setRun] = useState(1);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]); // { ok, given }
  if (!t && status === 'loading') return <div className="page"><h1 className="h-l">{tr('loading')}</h1></div>;
  if (!t) return <NotFound href="#tests" label={tr('tests')} />;
  const Q = t.questions, done = i >= Q.length;
  const score = answers.filter((a) => a && a.ok).length;
  const cur = Q[i];
  const answered = !!answers[i];

  const answer = (ok, given) => {
    if (answered) return;
    const next = answers.slice(); next[i] = { ok, given }; setAnswers(next);
    if (next.filter(Boolean).length === Q.length && id !== 'claude') {
      const pct = next.filter((a) => a.ok).length / Q.length;
      change((d) => { const r = d.tests[t.id] || { best: 0 }; d.tests[t.id] = { best: Math.max(r.best || 0, pct), last: pct, at: Date.now(), runs: (r.runs || 0) + 1 }; });
    }
  };
  const restart = () => { setI(0); setAnswers([]); setRun(run + 1); };

  const answeredN = answers.filter(Boolean).length;
  return (
    <div className="page" style={{ maxWidth: 960 }}>
      <div className="tprog" aria-label={answeredN + '/' + Q.length}>
        {Q.map((_, k) => { const a = answers[k]; return <i key={k} style={{ background: a ? (a.ok ? 'var(--lime)' : 'var(--coral)') : k === i ? '#fff' : 'rgba(255,255,255,.12)' }} />; })}
      </div>
      {!done ? (
        <div key={i + '-' + run} className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 44, animationDuration: '600ms' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
            <span className="m mute"><a href="#tests" style={{ textDecoration: 'none' }}>← {L(t.title)}</a> · {pad(i + 1)}/{pad(Q.length)} · {cur.type === 'keys' ? tr('pressKeys') : cur.type === 'order' ? tr('putInOrder') : tr('pickAnswer')}</span>
            <h1 className="h-l">{L(cur.q)}</h1>
          </div>
          {cur.type === 'choice' && <Choice q={cur} answered={answers[i]} onAnswer={answer} />}
          {cur.type === 'keys' && <Keys q={cur} os={os} answered={answers[i]} onAnswer={answer} />}
          {cur.type === 'order' && <Order q={cur} seed={i * 7 + run} answered={answers[i]} onAnswer={answer} />}
          {answered && (
            <div className="pop" style={{ display: 'flex', flexWrap: 'wrap', gap: '21px 34px', alignItems: 'center', justifyContent: 'space-between' }}>
              <p style={{ flex: '1 1 340px', fontSize: 17, lineHeight: 1.5, color: '#d4d4d8' }}><span className="m vi" style={{ marginRight: 8 }}>{tr('why')}</span>{L(cur.why)}</p>
              <button className="btn" onClick={() => setI(i + 1)} autoFocus>{i === Q.length - 1 ? tr('result') : tr('nextQ')} <Arrow /></button>
            </div>
          )}
        </div>
      ) : (
        <Result t={t} score={score} total={Q.length} answers={answers} restart={restart} />
      )}
    </div>
  );
}

function Choice({ q, answered, onAnswer }) {
  return (
    <div role="group" aria-label={tr('pickAnswer')} style={{ borderTop: '1px solid var(--line)' }}>
      {q.opts.map((o, k) => {
        const right = answered && k === q.a, wrong = answered && answered.given === k && k !== q.a;
        return (
          <button key={k} className={'hover-row row-line'} disabled={!!answered} onClick={() => onAnswer(k === q.a, k)}
            style={{ width: '100%', display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) auto', alignItems: 'center', gap: 13, minHeight: 72, padding: '0 21px', border: 0, textAlign: 'left', cursor: answered ? 'default' : 'pointer',
              background: right ? 'var(--lime)' : wrong ? 'var(--coral)' : 'transparent', color: right || wrong ? '#0b0b0c' : answered ? '#52525b' : '#fff', boxShadow: right ? '0 0 34px rgba(163,230,53,.35)' : 'none', transition: 'background-color 340ms, color 340ms' }}>
            <span className="m" style={{ color: right || wrong ? '#0b0b0c' : 'var(--mute)' }}>{'ABCD'[k]}</span>
            <span className="slide" style={{ fontSize: 19, fontWeight: 500 }}>{L(o)}</span>
            <span className="m">{right ? '✓' : wrong ? '✕' : ''}</span>
          </button>
        );
      })}
    </div>
  );
}

function Keys({ q, os, answered, onAnswer }) {
  const [last, setLast] = useState(null);
  const want = os === 'mac' ? q.m : q.w;
  const touch = isTouch();
  const onKey = (e) => {
    if (answered) return;
    const c = comboOf(e, os); if (!c) return;
    if (e.key !== 'Tab') e.preventDefault();
    setLast(c);
    if (matches(c, want)) onAnswer(true, c);
  };
  const onTyped = (c) => { if (answered) return; setLast(c); if (matchesTyped(c, want)) onAnswer(true, c); };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 21, alignItems: 'flex-start', width: '100%' }}>
      {!answered && <KeyType os={os} onCombo={onTyped} autoFocus={touch} />}
      <button className="keypad" autoFocus={!touch} onKeyDown={onKey} aria-label={tr('pressHere')} style={{ minHeight: 120, width: '100%', fontSize: 15, borderColor: answered ? (answered.ok ? 'var(--lime)' : 'var(--coral)') : 'var(--line2)' }}>
        {answered ? (answered.ok ? <span className="lime">✓ <Caps keys={want} /></span> : <span>{tr('answerIs')} <Caps keys={want} /></span>)
          : last ? <span className="coral">{last} · {tr('tryAgain')}</span> : <span className="mute">{tr('pressHere')}</span>}
      </button>
      {!answered && <button className="btn sm ghost" onClick={() => onAnswer(false, null)}>{tr('showAnswer')}</button>}
    </div>
  );
}

function Order({ q, seed, answered, onAnswer }) {
  const [items, setItems] = useState(() => shuffled(q.items.map(L), seed + 11));
  const move = (k, dir) => {
    const j = k + dir; if (j < 0 || j >= items.length || answered) return;
    const n = items.slice(); [n[k], n[j]] = [n[j], n[k]]; setItems(n);
  };
  const ok = items.every(([, orig], k) => orig === k);
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
      <ol style={{ listStyle: 'none', margin: 0, padding: 0, borderTop: '1px solid var(--line)' }}>
        {items.map(([text, orig], k) => {
          const st = answered ? (orig === k ? 'var(--lime)' : 'var(--coral)') : null;
          return (
            <li key={text} className="row-line pop" style={{ display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) auto', alignItems: 'center', gap: 13, minHeight: 72, padding: '0 13px', animationDuration: '340ms' }}>
              <span className="m" style={{ color: st || 'var(--mute)' }}>{pad(k + 1)}</span>
              <span style={{ fontSize: 19, fontWeight: 500, color: st || '#fff' }}>{text}{answered && orig !== k && <span className="m mute" style={{ marginLeft: 8 }}>{tr('belongsTo')} {pad(orig + 1)}</span>}</span>
              {!answered && <span style={{ display: 'flex', gap: 5 }}>
                <button className="icon-btn" style={{ width: 44, height: 44 }} aria-label={'↑ ' + text} onClick={() => move(k, -1)} disabled={k === 0}>↑</button>
                <button className="icon-btn" style={{ width: 44, height: 44 }} aria-label={'↓ ' + text} onClick={() => move(k, 1)} disabled={k === items.length - 1}>↓</button>
              </span>}
            </li>
          );
        })}
      </ol>
      {!answered && <button className="btn vi" style={{ alignSelf: 'flex-start' }} onClick={() => onAnswer(ok, items.map((x) => x[1]))}>{tr('checkOrder')}</button>}
    </div>
  );
}

function Result({ t, score, total, answers, restart }) {
  const pct = score / total;
  const wrong = t.questions.map((q, k) => [q, answers[k]]).filter(([, a]) => a && !a.ok);
  return (
    <div className="pop" style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <span className="m mute">{tr('result')} · {L(t.title)}</span>
      <DitherText parts={[[String(score), '#fff'], ['/' + total, '#3f3f46']]} height="clamp(89px, 15vw, 200px)" cell={3} label={score + ' / ' + total} />
      <p className="sub" style={{ color: '#fff' }}>{pct >= PASS ? tr('great') : pct >= 0.5 ? tr('ok') : tr('low')} <span className={pct >= PASS ? 'lime' : 'mute'}>{pct >= PASS ? '✓ ' + tr('passed') : tr('need80')}</span></p>
      {wrong.length > 0 && (
        <div>
          <div className="label">{tr('review')} · {wrong.length} {word(wrong.length, 'question')}</div>
          {wrong.map(([q], k) => (
            <div key={k} className="row-line" style={{ padding: '13px 0', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontWeight: 500 }}>{L(q.q)}</span><span style={{ color: '#a1a1aa' }}>{L(q.why)}</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap' }}>
        <button className="btn" onClick={restart}>{tr('retry')} <Arrow /></button>
        {t.lesson && <a className="btn ghost" href={'#lesson-' + t.lesson}>{tr('repeatLesson')}</a>}
        <a className="btn ghost" href="#tests">{tr('moreTests')}</a>
      </div>
    </div>
  );
}

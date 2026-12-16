import { useState } from 'react';
import { testById } from '../data/tests.js';
import { useProgress, useOS } from '../lib/store.jsx';
import { comboOf, matches } from '../lib/keys.js';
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
  const t = id === 'claude' ? p.gen : testById(id);
  const [os] = useOS();
  const [run, setRun] = useState(1);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]); // { ok, given }
  if (!t && status === 'loading') return <div className="page"><h1 className="h-l">Načítavam…</h1></div>;
  if (!t) return <div className="page"><h1 className="h-l">Test sa nenašiel.</h1><a className="btn" href="#testy">Späť na testy <Arrow /></a></div>;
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

  return (
    <div className="page">
      <div className="phi">
        <div>
          {!done ? (
            <div key={i + '-' + run} className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 55, animationDuration: '680ms' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
                <span className="m mute"><a href="#testy" style={{ textDecoration: 'none' }}>Testy</a> · {t.title} · {cur.type === 'keys' ? 'Stlač skratku' : cur.type === 'order' ? 'Zoraď kroky' : 'Vyber odpoveď'}</span>
                <h1 className="h-l">{cur.q}</h1>
              </div>
              {cur.type === 'choice' && <Choice q={cur} answered={answers[i]} onAnswer={answer} />}
              {cur.type === 'keys' && <Keys q={cur} os={os} answered={answers[i]} onAnswer={answer} />}
              {cur.type === 'order' && <Order q={cur} seed={i * 7 + run} answered={answers[i]} onAnswer={answer} />}
              {answered && (
                <div className="pop" style={{ display: 'flex', flexWrap: 'wrap', gap: '21px 34px', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{ flex: '1 1 377px', fontSize: 18, lineHeight: 1.5, color: '#d4d4d8' }}><span className="m vi" style={{ marginRight: 8 }}>Prečo</span>{cur.why}</p>
                  <button className="btn" data-mag onClick={() => setI(i + 1)} autoFocus>{i === Q.length - 1 ? 'Výsledok' : 'Ďalšia otázka'} <Arrow /></button>
                </div>
              )}
            </div>
          ) : (
            <Result t={t} score={score} total={Q.length} answers={answers} restart={restart} />
          )}
        </div>
        <aside className="glass bi" aria-label="Postup testu" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 34, animationDelay: '550ms' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">Postup</span><span className="m lime">● {score} správne</span></div>
          <Ring value={done ? score / Q.length : answers.filter(Boolean).length / Q.length} label={done ? pad(score) : pad(Math.min(i + 1, Q.length))} sub={'z ' + pad(Q.length)} />
          <div>
            {Q.map((q, k) => {
              const a = answers[k];
              const c = a ? (a.ok ? 'var(--lime)' : 'var(--coral)') : k === i ? '#fff' : 'rgba(255,255,255,.12)';
              return (
                <div key={k} className="row-line" style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) 13px', alignItems: 'center', gap: 8, minHeight: 34 }}>
                  <span className="m mute">{pad(k + 1)}</span>
                  <span className="m" style={{ color: a || k === i ? '#e4e4e7' : 'var(--dim)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{q.type === 'keys' ? 'Skratka' : q.type === 'order' ? 'Poradie' : 'Otázka'}</span>
                  <span className="dot" style={{ background: c, boxShadow: a || k === i ? '0 0 8px ' + c : 'none' }} />
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Ring({ value, label, sub }) {
  const C = 2 * Math.PI * 89;
  return (
    <div style={{ position: 'relative', width: 233, maxWidth: '100%', aspectRatio: '1', alignSelf: 'center' }}>
      <svg viewBox="0 0 233 233" width="100%" height="100%" aria-hidden="true">
        <circle className="spin" cx="116.5" cy="116.5" r="110" fill="none" stroke="rgba(167,139,250,.25)" strokeDasharray="2 8" />
        <circle cx="116.5" cy="116.5" r="89" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="5" />
        <circle cx="116.5" cy="116.5" r="89" fill="none" stroke="var(--vi)" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - value)} transform="rotate(-90 116.5 116.5)" style={{ filter: 'drop-shadow(0 0 8px #a78bfa)', transition: 'stroke-dashoffset 890ms var(--ease)' }} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ fontSize: 89, fontWeight: 700, letterSpacing: '-0.05em', lineHeight: 0.9 }}>{label}</span><span className="m mute">{sub}</span>
      </div>
    </div>
  );
}

function Choice({ q, answered, onAnswer }) {
  return (
    <div role="group" aria-label="Odpovede" style={{ borderTop: '1px solid var(--line)' }}>
      {q.opts.map((o, k) => {
        const right = answered && k === q.a, wrong = answered && answered.given === k && k !== q.a;
        return (
          <button key={k} className={'hover-row row-line'} disabled={!!answered} onClick={() => onAnswer(k === q.a, k)}
            style={{ width: '100%', display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) auto', alignItems: 'center', gap: 13, minHeight: 89, padding: '0 21px', border: 0, textAlign: 'left', cursor: answered ? 'default' : 'pointer',
              background: right ? 'var(--lime)' : wrong ? 'var(--coral)' : 'transparent', color: right || wrong ? '#0b0b0c' : answered ? '#52525b' : '#fff', boxShadow: right ? '0 0 34px rgba(163,230,53,.35)' : 'none', transition: 'background-color 340ms, color 340ms' }}>
            <span className="m" style={{ color: right || wrong ? '#0b0b0c' : 'var(--mute)' }}>{'ABCD'[k]}</span>
            <span className="slide" style={{ fontSize: 21, fontWeight: 500 }}>{o}</span>
            <span className="m">{right ? '✓ Správne' : wrong ? '✕ Tvoja' : ''}</span>
          </button>
        );
      })}
    </div>
  );
}

function Keys({ q, os, answered, onAnswer }) {
  const [last, setLast] = useState(null);
  const want = os === 'mac' ? q.m : q.w;
  const onKey = (e) => {
    if (answered) return;
    const c = comboOf(e, os); if (!c) return;
    if (e.key !== 'Tab') e.preventDefault();
    setLast(c);
    if (matches(c, want)) onAnswer(true, c);
  };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 21, alignItems: 'flex-start' }}>
      <button className="keypad" autoFocus onKeyDown={onKey} aria-label="Pole na stlačenie skratky" style={{ minHeight: 144, width: '100%', fontSize: 15, borderColor: answered ? (answered.ok ? 'var(--lime)' : 'var(--coral)') : 'var(--line2)' }}>
        {answered ? (answered.ok ? <span className="lime">✓ Správne: {answered.given}</span> : <span>Správne je <Caps keys={want} /></span>)
          : last ? <span className="coral">Stlačil si {last}. Skús znova.</span> : <span className="mute"><svg width="34" height="22" viewBox="0 0 34 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="1" y="1" width="32" height="20" rx="4" /><path d="M6 7h2M11 7h2M16 7h2M21 7h2M26 7h2M6 12h2M11 12h2M16 12h2M21 12h2M26 12h2M10 16h14" /></svg></span>}
      </button>
      {!answered && <button className="btn sm ghost" onClick={() => onAnswer(false, null)}>Neviem, ukáž odpoveď</button>}
    </div>
  );
}

function Order({ q, seed, answered, onAnswer }) {
  const [items, setItems] = useState(() => shuffled(q.items, seed + 11));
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
              <span style={{ fontSize: 19, fontWeight: 500, color: st || '#fff' }}>{text}{answered && orig !== k && <span className="m mute" style={{ marginLeft: 8 }}>patrí na {pad(orig + 1)}</span>}</span>
              {!answered && <span style={{ display: 'flex', gap: 5 }}>
                <button className="icon-btn" style={{ width: 44, height: 44 }} aria-label={'Posunúť vyššie: ' + text} onClick={() => move(k, -1)} disabled={k === 0}>↑</button>
                <button className="icon-btn" style={{ width: 44, height: 44 }} aria-label={'Posunúť nižšie: ' + text} onClick={() => move(k, 1)} disabled={k === items.length - 1}>↓</button>
              </span>}
            </li>
          );
        })}
      </ol>
      {!answered && <button className="btn vi" data-mag style={{ alignSelf: 'flex-start' }} onClick={() => onAnswer(ok, items.map((x) => x[1]))}>Skontrolovať poradie</button>}
    </div>
  );
}

function Result({ t, score, total, answers, restart }) {
  const pct = score / total;
  const wrong = t.questions.map((q, k) => [q, answers[k]]).filter(([, a]) => a && !a.ok);
  return (
    <div className="pop" style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
      <span className="m mute">Výsledok · {t.title}</span>
      <div style={{ fontSize: 'clamp(89px, 15vw, 233px)', fontWeight: 700, letterSpacing: '-0.06em', lineHeight: 0.82 }}>{score}<span style={{ color: '#3f3f46' }}>/{total}</span></div>
      <p className="lead" style={{ color: '#fff' }}>{pct >= PASS ? 'Výborne, test máš za sebou. Základy sedia.' : pct >= 0.5 ? 'Dobrý začiatok. Pozri si otázky nižšie a skús to znova.' : 'Nevadí, na to sú testy. Prejdi si lekciu a skús znova.'} {pct >= PASS ? <span className="lime">✓ Splnené (80 % a viac)</span> : <span className="mute">Na splnenie treba 80 %.</span>}</p>
      {wrong.length > 0 && (
        <div>
          <div className="m mute" style={{ marginBottom: 13 }}>Na zopakovanie</div>
          {wrong.map(([q], k) => (
            <div key={k} className="row-line" style={{ padding: '13px 0', display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span style={{ fontWeight: 500 }}>{q.q}</span><span style={{ color: '#a1a1aa' }}>{q.why}</span>
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap' }}>
        <button className="btn" data-mag onClick={restart}>Skúsiť znova <Arrow /></button>
        {t.lesson && <a className="btn ghost" data-mag href={'#lekcia-' + t.lesson}>Zopakovať lekciu</a>}
        <a className="btn ghost" data-mag href="#testy">Ďalšie testy</a>
      </div>
    </div>
  );
}

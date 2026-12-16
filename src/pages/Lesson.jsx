import { content, findLesson, ytUrl } from '../data/index.js';
import { useProgress, useOS, useApp } from '../lib/store.jsx';
import { DEMOS } from '../components/Demos.jsx';
import { t, L, word } from '../lib/i18n.jsx';
import { Rise, Arrow, Check, Caps, Roll, pad } from '../components/ui.jsx';
import { useEffect } from 'react';

export default function Lesson({ id }) {
  const { p, change } = useProgress();
  const [os] = useOS();
  const [cur, setApp] = useApp();
  const { item: l, app } = findLesson(id);
  useEffect(() => { if (app && app !== cur) setApp(app); }, [app]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!l) return <div className="page"><h1 className="h-l">{t('notFound')}</h1><a className="btn" href="#lessons">{t('lessons')} <Arrow /></a></div>;
  const c = content(app);
  const st = p.lessons[l.id] || { steps: [], done: false };
  const steps = l.steps.map((_, i) => !!(st.steps && st.steps[i]));
  const n = steps.filter(Boolean).length;
  const Demo = DEMOS[l.demo];
  const idx = c.lessons.findIndex((x) => x.id === l.id);
  const nextL = c.lessons[idx + 1];
  const test = c.tests.find((x) => x.id === l.test), ex = c.exercises.find((x) => x.id === l.exercise);

  const toggle = (i) => change((d) => {
    const prev = d.lessons[l.id] || { steps: [], done: false };
    const s = l.steps.map((_, k) => !!(prev.steps && prev.steps[k]));
    s[i] = !s[i];
    d.lessons[l.id] = { ...prev, steps: s, done: s.every(Boolean) };
  });
  const finish = () => change((d) => { d.lessons[l.id] = { steps: l.steps.map(() => true), done: true }; });

  return (
    <div className="page">
      <header className="phead">
        <a href="#lessons" className="m mute bi" style={{ textDecoration: 'none' }}>← {t('lessons')} · {pad(idx + 1)}/{pad(c.lessons.length)}</a>
        <h1 className="h-xl"><Rise text={L(l.title)} /></h1>
        <p className="sub bi" style={{ animationDelay: '300ms' }}>{L(l.intro)}</p>
        <div className="stats bi" style={{ animationDelay: '400ms' }}>
          <div className="stat"><b><Roll value={l.mins} /></b><span>min</span></div>
          <div className="stat"><b><Roll value={l.steps.length} /></b><span>{word(l.steps.length, 'step')}</span></div>
          <div className="stat"><b style={{ color: st.done ? 'var(--lime)' : 'var(--vi)' }}><Roll value={Math.round((n / l.steps.length) * 100)} />%</b><span>{t('done').toLowerCase()}</span></div>
        </div>
      </header>

      <div className="split bi" style={{ animationDelay: '500ms' }}>
        <section aria-label={word(2, 'step')}>
          <div className="bar"><i style={{ width: (n / l.steps.length) * 100 + '%' }} /></div>
          {l.steps.map((s, i) => {
            const keys = s.k ? (s.k.includes('|') ? s.k.split('|')[os === 'mac' ? 1 : 0] : s.k) : null;
            return (
              <button key={i} className="row hover-row" aria-pressed={steps[i]} onClick={() => toggle(i)}
                style={{ width: '100%', minHeight: 72, border: 0, borderBottom: '1px solid rgba(255,255,255,.06)', background: 'transparent', textAlign: 'left', cursor: 'pointer', flexWrap: 'wrap', padding: '10px 13px' }}>
                <span className={'chk' + (steps[i] ? ' on' : '')}><Check /></span>
                <span className="grow slide" style={{ fontSize: 17, lineHeight: 1.35, color: steps[i] ? '#71717a' : '#fff' }}>{L(s.t)}</span>
                {keys && <Caps keys={keys} />}
              </button>
            );
          })}
          <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', marginTop: 34 }}>
            {!st.done && <button className="btn vi" onClick={finish}>{t('lessonDone')}</button>}
            {st.done && nextL && <a className="btn" href={'#lesson-' + nextL.id}>{L(nextL.title)} <Arrow /></a>}
            {test && <a className="btn ghost" href={'#test-' + test.id}>{t('test')} <Arrow /></a>}
            {ex && <a className="btn ghost" href={'#exercise-' + ex.id}>{t('exercise')} <Arrow /></a>}
          </div>
          <ul className="tips">{l.tips.map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          {Demo && <div className="card"><div className="label">{t('tryIt')}</div><Demo lesson={l} /></div>}
          <div>
            <div className="label">{t('videos')}</div>
            {l.videos.map((v) => (
              <a key={v.id} className="row hover-row" href={ytUrl(v)} target="_blank" rel="noopener noreferrer" style={{ minHeight: 60 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}><rect x="1" y="4" width="22" height="16" rx="5" fill="var(--vi)" /><path d="M10 8.5v7l6-3.5z" fill="#0b0b0c" /></svg>
                <span className="grow"><span className="slide" style={{ display: 'block', fontWeight: 500 }}>{v.t}</span><span className="m mute">{v.by} ↗</span></span>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

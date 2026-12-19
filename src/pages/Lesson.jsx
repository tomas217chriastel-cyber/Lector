import { NotFound } from '../components/fx.jsx';
import { content, findLesson, ytUrl, keysOf } from '../data/index.js';
import { useProgress, useOS } from '../lib/store.jsx';
import { DEMOS } from '../components/Demos.jsx';
import { t, L, word } from '../lib/i18n.jsx';
import { useAccent, Rise, Arrow, Check, Caps, Roll, pad } from '../components/ui.jsx';

export default function Lesson({ id }) {
  const { p, change } = useProgress();
  const [os] = useOS();
  const { item: l, app } = findLesson(id);
  useAccent(app);
  if (!l) return <NotFound href="#learn" label={t('lessons')} />;
  const c = content(app);
  const st = p.lessons[l.id] || { steps: [], done: false };
  const steps = l.steps.map((_, i) => !!(st.steps && st.steps[i]));
  const n = steps.filter(Boolean).length;
  const Demo = DEMOS[l.demo];
  const idx = c.lessons.findIndex((x) => x.id === l.id);
  const nextL = c.lessons[idx + 1];
  const test = c.tests.find((x) => x.id === l.test), ex = c.exercises.find((x) => x.id === l.exercise);
  // shortcuts used in this lesson, named from the program's shortcut list where possible
  const pickKeys = (k) => (k.includes('|') ? k.split('|')[os === 'mac' ? 1 : 0] : k);
  const used = [...new Map(l.steps.filter((s) => s.k).map((s) => {
    const k = pickKeys(s.k);
    const sc = c.shortcuts.find((x) => keysOf(x, os) === k);
    return [k, { k, name: sc ? L(sc.a) : L(s.t) }];
  })).values()];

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
        <div className="g1" aria-hidden="true"><i /></div><div className="aurora" aria-hidden="true" />
        <a href="#learn" className="m mute back-link">← {t('lessons')} · {pad(idx + 1)}/{pad(c.lessons.length)}</a>
        <h1 className="h-xl"><Rise text={L(l.title)} /></h1>
        <p className="sub bi" style={{ animationDelay: '300ms' }}>{L(l.intro)}</p>
        <div className="stats bi" style={{ animationDelay: '400ms' }}>
          <div className="stat"><b><Roll value={l.mins} /></b><span>min</span></div>
          <div className="stat"><b><Roll value={l.steps.length} /></b><span>{word(l.steps.length, 'step')}</span></div>
          <div className="stat"><b className={st.done ? 'lime' : 'vi'}><Roll value={Math.round((n / l.steps.length) * 100)} />%</b><span>{t('done').toLowerCase()}</span></div>
        </div>
      </header>

      <div className="fib bi" style={{ animationDelay: '460ms' }}>
        <section aria-label={word(2, 'step')}>
          <div className="bar"><i style={{ width: (n / l.steps.length) * 100 + '%' }} /></div>
          {l.steps.map((s, i) => {
            const keys = s.k ? (s.k.includes('|') ? s.k.split('|')[os === 'mac' ? 1 : 0] : s.k) : null;
            return (
              <button key={i} className="row hover-row" aria-pressed={steps[i]} onClick={() => toggle(i)}
                style={{ minHeight: 72, flexWrap: 'wrap', padding: '10px 13px' }}>
                <span className={'chk' + (steps[i] ? ' on' : '')}><Check /></span>
                <span className={'grow slide' + (steps[i] ? ' mute' : '')} style={{ fontSize: 17, lineHeight: 1.35 }}>{L(s.t)}</span>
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
          <ul className="tips">{(l.tips || []).map((x, i) => <li key={i}>{L(x)}</li>)}</ul>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          {Demo && <div className="card"><div className="label">{t('tryIt')}</div><Demo lesson={l} /></div>}
          {used.length > 0 && (
            <div className="card lesson-keys">
              <div className="label">{t('lessonKeys')}</div>
              {used.map((u) => <div key={u.k} className="lk-row"><span className="grow">{u.name}</span><Caps keys={u.k} /></div>)}
              <a className="m vi" href="#shortcuts">{t('cheatSheet')} →</a>
            </div>
          )}
          <div>
            <div className="label">{t('videos')}</div>
            {(l.videos || []).map((v) => (
              <a key={v.id || v.q} className="row hover-row" href={ytUrl(v)} target="_blank" rel="noopener noreferrer" style={{ minHeight: 60 }}>
                <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" style={{ flex: 'none' }}><rect x="1" y="4" width="22" height="16" rx="5" fill="var(--ac)" /><path d="M10 8.5v7l6-3.5z" fill="var(--on-ac)" /></svg>
                <span className="grow"><span className="slide" style={{ display: 'block', fontWeight: 500 }}>{v.t}</span><span className="m mute">{v.by || t('ytSearch')} ↗</span></span>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

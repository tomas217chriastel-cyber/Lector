import { LESSONS, lessonById, ytUrl } from '../data/lessons.js';
import { testById } from '../data/tests.js';
import { exerciseById } from '../data/exercises.js';
import { useProgress, useOS } from '../lib/store.jsx';
import { DEMOS } from '../components/Demos.jsx';
import { Rise, Arrow, Check, Caps, pad } from '../components/ui.jsx';

export default function Lesson({ id }) {
  const { p, change } = useProgress();
  const [os] = useOS();
  const l = lessonById(id);
  if (!l || l.locked) return (
    <div className="page"><h1 className="h-l">Táto lekcia ešte nie je hotová.</h1><a className="btn" href="#lekcie">Späť na lekcie <Arrow /></a></div>
  );
  const st = p.lessons[l.id] || { steps: [], done: false };
  const steps = l.steps.map((_, i) => !!(st.steps && st.steps[i]));
  const n = steps.filter(Boolean).length;
  const Demo = DEMOS[l.demo];
  const L1 = LESSONS.filter((x) => x.level === 1 && !x.locked);
  const idx = L1.findIndex((x) => x.id === l.id);
  const nextL = L1[idx + 1];
  const test = testById(l.test), ex = exerciseById(l.exercise);

  const toggle = (i) => change((d) => {
    const cur = d.lessons[l.id] || { steps: [], done: false };
    const s = l.steps.map((_, k) => !!(cur.steps && cur.steps[k]));
    s[i] = !s[i];
    d.lessons[l.id] = { ...cur, steps: s, done: s.every(Boolean) ? true : cur.done && s.every(Boolean) };
  });
  const finish = () => change((d) => { d.lessons[l.id] = { steps: l.steps.map(() => true), done: true }; });

  return (
    <div className="page">
      <div className="phi end">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div className="bi m mute" style={{ animationDelay: '300ms' }}><a href="#lekcie" style={{ textDecoration: 'none' }}>Lekcie</a> · Úroveň {l.level} · Lekcia {pad(idx + 1)}/{pad(L1.length)}</div>
          <h1 className="h-xl"><Rise text={l.title} delay={340} /></h1>
        </div>
        <div className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 34, animationDelay: '650ms' }}>
          <p className="lead">{l.intro}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 13, borderTop: '1px solid var(--line)', paddingTop: 21 }}>
            <div><div className="h-m">{l.mins}</div><div className="m mute">minút</div></div>
            <div><div className="h-m">{pad(l.steps.length)}</div><div className="m mute">krokov</div></div>
            <div><div className="h-m" style={{ color: st.done ? 'var(--lime)' : 'var(--vi)' }}>{st.done ? '✓' : 'Ú' + l.level}</div><div className="m mute">{st.done ? 'hotovo' : 'úroveň'}</div></div>
          </div>
        </div>
      </div>

      <div className="phi bi" style={{ animationDelay: '890ms' }}>
        <section aria-label="Kroky">
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 13 }}>
            <span className="m mute">Krok za krokom</span><span className="m">{pad(n)} / {pad(l.steps.length)}</span>
          </div>
          <div className="bar"><i style={{ width: (n / l.steps.length) * 100 + '%' }} /></div>
          {l.steps.map((s, i) => {
            const keys = s.k ? (s.k.includes('|') ? s.k.split('|')[os === 'mac' ? 1 : 0] : s.k) : null;
            return (
              <button key={i} className="hover-row row-line" aria-pressed={steps[i]} onClick={() => toggle(i)}
                style={{ width: '100%', display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) auto 34px', alignItems: 'center', gap: 13, minHeight: 89, padding: '8px 13px', border: 0, background: 'transparent', textAlign: 'left', cursor: 'pointer' }}>
                <span className="m mute">{pad(i + 1)}</span>
                <span className="slide" style={{ fontSize: 19, lineHeight: 1.35, color: steps[i] ? '#71717a' : '#fff' }}>{s.t}</span>
                <span>{keys && <Caps keys={keys} />}</span>
                <span className={'chk' + (steps[i] ? ' on' : '')}><Check /></span>
              </button>
            );
          })}
          <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', marginTop: 34 }}>
            {!st.done && <button className="btn vi" data-mag onClick={finish}>Lekcia je hotová</button>}
            {st.done && nextL && <a className="btn" data-mag href={'#lekcia-' + nextL.id}>Ďalšia: {nextL.title} <Arrow /></a>}
            {test && <a className="btn ghost" data-mag href={'#test-' + test.id}>Test: {test.title}</a>}
          </div>
          <div style={{ marginTop: 55 }}>
            <div className="m mute" style={{ marginBottom: 13 }}>Tipy</div>
            {l.tips.map((t, i) => (
              <div key={i} className="row-line" style={{ display: 'grid', gridTemplateColumns: '55px minmax(0,1fr)', gap: 13, padding: '13px' }}>
                <span className="m vi">→</span><span style={{ color: '#d4d4d8' }}>{t}</span>
              </div>
            ))}
          </div>
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 34 }}>
          <div className="glass" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 21 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">Živá ukážka</span><span className="m lime">● Live</span></div>
            {Demo && <Demo />}
          </div>
          <div>
            <div className="m mute" style={{ marginBottom: 13 }}>Vybrané videá na YouTube</div>
            {l.videos.map((v) => (
              <a key={v.id || v.q} className="hover-row row-line" href={ytUrl(v)} target="_blank" rel="noopener noreferrer" style={{ display: 'grid', gridTemplateColumns: '89px minmax(0,1fr)', alignItems: 'center', gap: 13, padding: 13, textDecoration: 'none' }}>
                <span style={{ aspectRatio: 1.618, borderRadius: 5, background: 'var(--amber)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#0b0b0c" /><path d="M10 8v8l6-4z" fill="#fff" /></svg></span>
                <span><span className="slide" style={{ display: 'block', fontWeight: 500 }}>{v.t}</span><span className="m mute">{v.by ? v.by + ' · YouTube ↗' : 'Vyhľadať na YouTube ↗'}</span></span>
              </a>
            ))}
          </div>
          {ex && (
            <a className="glass hover-row" href={'#cvicenie-' + ex.id} style={{ padding: 21, textDecoration: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="m vi">Cvičenie k lekcii</span>
              <span className="h-s slide">{ex.title}</span>
              <span className="m mute">{ex.mins} min · Claude skontroluje tvoje video</span>
            </a>
          )}
        </aside>
      </div>
    </div>
  );
}

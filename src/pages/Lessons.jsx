import { content } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { lessonDone } from '../lib/levels.js';
import { t, L, word } from '../lib/i18n.jsx';
import { PageHead, Arrow, Roll, pad } from '../components/ui.jsx';

export default function Lessons() {
  const { p } = useProgress();
  const [app] = useApp();
  const list = content(app).lessons;
  const done = list.filter((l) => lessonDone(p, l)).length;
  const next = list.find((l) => !lessonDone(p, l)) || list[0];
  return (
    <div className="page">
      <PageHead title={t('lessons')} app={true} />
      <div className="split bi" style={{ animationDelay: '350ms' }}>
        <section style={{ borderTop: '1px solid var(--line)' }}>
          {list.map((l, i) => {
            const d = lessonDone(p, l);
            const st = p.lessons[l.id];
            const part = st && st.steps ? st.steps.filter(Boolean).length : 0;
            return (
              <a key={l.id} href={'#lesson-' + l.id} className="row hover-row">
                <span className="m mute" style={{ width: 28 }}>{pad(i + 1)}</span>
                <span className="grow ttl slide">{L(l.title)}</span>
                <span className="m mute">{l.mins} min</span>
                <span className={'m ' + (d ? 'lime' : 'mute')} style={{ width: 64, textAlign: 'right' }}>{d ? '✓' : part ? part + '/' + l.steps.length : ''}</span>
              </a>
            );
          })}
        </section>
        <aside className="card" style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="stats">
            <div className="stat"><b><Roll value={done} /><span className="mute" style={{ fontSize: 21 }}>/{list.length}</span></b><span>{word(done, 'lesson')} · {t('done').toLowerCase()}</span></div>
            <div className="stat"><b><Roll value={list.reduce((a, l) => a + l.mins, 0)} /></b><span>min</span></div>
          </div>
          <a className="btn vi" href={'#lesson-' + next.id}>{done ? t('continue') : t('start')} <Arrow /></a>
        </aside>
      </div>
    </div>
  );
}

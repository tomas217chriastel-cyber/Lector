import { pick } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { lessonDone } from '../lib/levels.js';
import { learnTabs } from '../lib/sections.js';
import { t, L, word } from '../lib/i18n.jsx';
import { PageHead, Arrow, Roll, AppTag, pad } from '../components/ui.jsx';

export default function Lessons({ page }) {
  const { p } = useProgress();
  const [app] = useApp();
  const list = pick(app, 'lessons');
  const done = list.filter((l) => lessonDone(p, l)).length;
  const next = list.find((l) => !lessonDone(p, l)) || list[0];
  const mins = list.reduce((a, l) => a + l.mins, 0);
  return (
    <div className="page">
      <PageHead title={t('learn')} sub={t('learnSub')} tabs={learnTabs(page === 'learn' || page === 'programs' ? 'lessons' : page)} picker />
      <div className="fib">
        <section className="list stag" key={app}>
          {list.map((l, i) => {
            const d = lessonDone(p, l);
            const st = p.lessons[l.id];
            const part = st && st.steps ? st.steps.filter(Boolean).length : 0;
            return (
              <a key={l.id} href={'#lesson-' + l.id} className="row hover-row" style={{ '--i': i }}>
                <span className="m mute num">{pad(i + 1)}</span>
                {app === 'all' && <AppTag app={l._app} />}
                <span className="grow ttl slide">{L(l.title)}</span>
                <span className="m mute">{l.mins} min</span>
                <span className={'m state ' + (d ? 'ok' : 'mute')}>{d ? '✓' : part ? part + '/' + l.steps.length : ''}</span>
              </a>
            );
          })}
        </section>
        <aside className="card side">
          <Ring value={list.length ? done / list.length : 0} />
          <div className="stats">
            <div className="stat"><b><Roll value={done} /><span className="mute small">/{list.length}</span></b><span>{word(done, 'lesson')} · {t('done').toLowerCase()}</span></div>
            <div className="stat"><b><Roll value={mins} /></b><span>min</span></div>
          </div>
          {next && <a className="btn vi" href={'#lesson-' + next.id}>{done ? t('continue') : t('start')} <Arrow /></a>}
        </aside>
      </div>
    </div>
  );
}

// Progress ring that draws itself in (L11).
export function Ring({ value, size = 89 }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={Math.round(value * 100) + ' %'}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" style={{ strokeDasharray: c, '--off': c * (1 - value), '--c': c }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle">{Math.round(value * 100)}%</text>
    </svg>
  );
}

import { pick } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { exerciseDone } from '../lib/levels.js';
import { practiseTabs } from '../lib/sections.js';
import { t, L } from '../lib/i18n.jsx';
import { PageHead, Roll, AppTag, pad } from '../components/ui.jsx';

export default function Exercises({ page }) {
  const { p } = useProgress();
  const [app] = useApp();
  const list = pick(app, 'exercises');
  const done = list.filter((e) => exerciseDone(p, e)).length;
  return (
    <div className="page">
      <PageHead title={t('practise')} sub={t('practiseSub')} tabs={practiseTabs(page)} picker />
      <div className="stats bi" style={{ animationDelay: '360ms' }}><div className="stat"><b><Roll value={done} /><span className="mute small">/{list.length}</span></b><span>{t('done')}</span></div></div>
      <div className="cards stag" key={app}>
        {list.map((e, i) => {
          const st = (p.exercises[e.id] && p.exercises[e.id].status) || 'todo';
          return (
            <a key={e.id} href={'#exercise-' + e.id} className="card ex-card" style={{ '--i': i }}>
              <div className="ex-top">
                <span className="m mute">{app === 'all' ? <AppTag app={e._app} /> : null} {pad(i + 1)} · {e.mins} min</span>
                <span className={'m ' + (st === 'done' ? 'ok' : st === 'sent' ? 'vi' : 'mute')}>{st === 'done' ? '✓' : st === 'sent' ? t('sent') : ''}</span>
              </div>
              <div className="h-s">{L(e.title)}</div>
              <div className="m mute">{e.techniques.map(L).join(' · ')}</div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

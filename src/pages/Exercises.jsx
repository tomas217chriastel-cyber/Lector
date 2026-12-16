import { content } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { exerciseDone } from '../lib/levels.js';
import { t, L } from '../lib/i18n.jsx';
import { PageHead, Roll, pad } from '../components/ui.jsx';

export default function Exercises() {
  const { p } = useProgress();
  const [app] = useApp();
  const list = content(app).exercises;
  const done = list.filter((e) => exerciseDone(p, e)).length;
  return (
    <div className="page">
      <PageHead title={t('exercises')} app={true} />
      <div className="stats bi" style={{ animationDelay: '300ms' }}><div className="stat"><b><Roll value={done} /><span className="mute" style={{ fontSize: 21 }}>/{list.length}</span></b><span>{t('done')}</span></div></div>
      <div className="bi" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 13, animationDelay: '350ms' }}>
        {list.map((e, i) => {
          const st = (p.exercises[e.id] && p.exercises[e.id].status) || 'todo';
          return (
            <a key={e.id} href={'#exercise-' + e.id} className="card hover-row tiltcard" style={{ minHeight: 170, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 13, textDecoration: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">{pad(i + 1)} · {e.mins} min</span><span className={'m ' + (st === 'done' ? 'lime' : st === 'sent' ? 'vi' : 'mute')}>{st === 'done' ? '✓' : st === 'sent' ? t('sent') : ''}</span></div>
              <div className="h-s slide">{L(e.title)}</div>
              <div className="m mute">{e.techniques.map(L).join(' · ')}</div>
            </a>
          );
        })}
      </div>
    </div>
  );
}

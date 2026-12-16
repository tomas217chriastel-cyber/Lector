import { EXERCISES } from '../data/exercises.js';
import { LEVEL_NAMES } from '../data/shortcuts.js';
import { useProgress } from '../lib/store.jsx';
import { Rise, Lock, pad } from '../components/ui.jsx';

const STATUS = { done: ['✓ Hotovo', 'lime'], sent: ['Skontrolované', 'vi'], todo: ['Nové', 'mute'] };

export default function Exercises() {
  const { p } = useProgress();
  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Cvičenia" /></h1>
        <p className="lead bi" style={{ animationDelay: '550ms' }}>Prakticky v After Effects a Premiere. Hotové video nahraj a Claude ti ako mentor povie, čo je dobré a čo opraviť.</p>
      </div>
      {[1, 2, 3, 4].map((lv) => (
        <section key={lv} className="phi rev bi" style={{ animationDelay: 650 + lv * 80 + 'ms' }}>
          <div><div className="h-m">Úroveň {lv}</div><div className="m mute" style={{ marginTop: 5 }}>{LEVEL_NAMES[lv - 1]}{lv > 1 ? ' · pripravujem' : ''}</div></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 13 }}>
            {EXERCISES.filter((e) => e.level === lv).map((e, i) => {
              const st = (p.exercises[e.id] && p.exercises[e.id].status) || 'todo';
              const body = (<>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m mute">{pad(i + 1)} · {e.mins} min</span><span className={'m ' + STATUS[st][1]}>{e.locked ? <><Lock /> Čoskoro</> : STATUS[st][0]}</span></div>
                <div className="h-s slide">{e.title}</div>
                <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>{e.techniques.map((t) => <span key={t} className="tag">{t}</span>)}</div>
              </>);
              const s = { padding: 21, minHeight: 178, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 13, textDecoration: 'none' };
              return e.locked ? <div key={e.id} className="glass" style={{ ...s, opacity: 0.45 }}>{body}</div>
                : <a key={e.id} href={'#cvicenie-' + e.id} className="glass hover-row tiltcard" style={s}>{body}</a>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

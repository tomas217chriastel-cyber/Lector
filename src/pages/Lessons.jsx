import { LESSONS } from '../data/lessons.js';
import { LEVEL_NAMES } from '../data/shortcuts.js';
import { useProgress } from '../lib/store.jsx';
import { lessonDone } from '../lib/levels.js';
import { Rise, Lock, pad, Arrow } from '../components/ui.jsx';

export default function Lessons() {
  const { p } = useProgress();
  const l1 = LESSONS.filter((l) => l.level === 1);
  const done = l1.filter((l) => lessonDone(p, l)).length;
  const next = l1.find((l) => !lessonDone(p, l)) || l1[0];
  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Lekcie" /></h1>
        <div className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 21, animationDelay: '550ms' }}>
          <p className="lead">Krok za krokom od rozhrania po prvý strih s animáciou. Každá lekcia má živú ukážku, videá, test a cvičenie.</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 21, flexWrap: 'wrap' }}>
            <a className="btn" data-mag href={'#lekcia-' + next.id}>{done ? 'Pokračovať' : 'Začať'}: {next.title} <Arrow /></a>
            <span className="m mute">{done} / {l1.length} hotové</span>
          </div>
        </div>
      </div>
      {[1, 2, 3, 4].map((lv) => (
        <section key={lv} className="phi rev bi" style={{ animationDelay: 650 + lv * 80 + 'ms' }}>
          <div>
            <div className="h-m">Úroveň {lv}</div>
            <div className="m mute" style={{ marginTop: 5 }}>{LEVEL_NAMES[lv - 1]}{lv > 1 ? ' · pripravujem' : ''}</div>
          </div>
          <div style={{ borderTop: '1px solid var(--line)' }}>
            {LESSONS.filter((l) => l.level === lv).map((l, i) => {
              const d = lessonDone(p, l);
              const st = p.lessons[l.id];
              const part = st && st.steps ? st.steps.filter(Boolean).length : 0;
              const body = (<>
                <span className="m mute">{pad(i + 1)}</span>
                <span className="slide h-s" style={{ fontWeight: 500 }}>{l.title}</span>
                <span className="m mute">{l.mins} min</span>
                <span className={'m ' + (d ? 'lime' : 'mute')} style={{ textAlign: 'right', display: 'inline-flex', gap: 5, justifyContent: 'flex-end', alignItems: 'center' }}>{l.locked ? <><Lock /> Čoskoro</> : d ? '✓ Hotovo' : part ? part + ' / ' + l.steps.length : 'Nové'}</span>
              </>);
              const s = { display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) 55px 89px', alignItems: 'center', gap: 13, minHeight: 89, padding: '0 13px', textDecoration: 'none' };
              return l.locked
                ? <div key={l.id} className="row-line lrow" style={{ ...s, opacity: 0.45 }}>{body}</div>
                : <a key={l.id} href={'#lekcia-' + l.id} className="hover-row row-line lrow" style={s}>{body}</a>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

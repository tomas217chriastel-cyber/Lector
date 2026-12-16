import { CHALLENGES, challengeOf, EXERCISES } from '../data/exercises.js';
import { LESSONS } from '../data/lessons.js';
import { TESTS } from '../data/tests.js';
import { SHORTCUTS } from '../data/shortcuts.js';
import { useProgress, today, streak } from '../lib/store.jsx';
import { lessonDone, testPassed, exerciseDone } from '../lib/levels.js';
import { Rise, Arrow, Check, Lock } from '../components/ui.jsx';

function dayStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const DN = ['Ne', 'Po', 'Ut', 'St', 'Št', 'Pi', 'So'];

function badges(p) {
  const L1 = (a) => a.filter((x) => x.level === 1);
  const st = streak(p.days);
  const known = Object.keys(p.known).filter((k) => p.known[k]).length;
  const ch = Object.keys(p.challenges).filter((k) => p.challenges[k]).length;
  return [
    ['Prvý krok', 'Dokonči prvú lekciu', L1(LESSONS).some((l) => lessonDone(p, l))],
    ['Študent', 'Všetky lekcie úrovne 1', L1(LESSONS).every((l) => lessonDone(p, l))],
    ['Prsty ninja', '20 známych skratiek', known >= 20],
    ['Klávesový majster', 'Všetkých 40 skratiek úrovne 1', SHORTCUTS[0].every((s) => p.known[s.id])],
    ['Testovač', 'Prejdi prvý test na 80 %', TESTS.some((t) => testPassed(p, t))],
    ['Bez chyby', 'Niektorý test na 100 %', Object.values(p.tests).some((t) => t.best >= 1)],
    ['Animátor', 'Prvé hotové cvičenie', EXERCISES.some((e) => exerciseDone(p, e))],
    ['Režisér', 'Všetky cvičenia úrovne 1', L1(EXERCISES).filter((e) => !e.locked).every((e) => exerciseDone(p, e))],
    ['Séria 3', '3 dni po sebe', st >= 3],
    ['Séria 7', 'Týždeň v kuse', st >= 7],
    ['Výzvar', '5 splnených výziev', ch >= 5],
    ['Zvedavec', 'Opýtaj sa mentora', p.chat.some((m) => m.role === 'user')]
  ];
}

export default function Challenges() {
  const { p, change } = useProgress();
  const t = today();
  const c = challengeOf(t);
  const done = !!p.challenges[t];
  const st = streak(p.days);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const toggle = () => change((d) => { d.challenges[t] = !d.challenges[t]; });
  const b = badges(p);
  const link = c.test ? '#test-' + c.test : c.lesson ? '#lekcia-' + c.lesson : null;
  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Výzvy" /></h1>
        <p className="lead bi" style={{ animationDelay: '550ms' }}>Každý deň jedna malá úloha na 5 až 15 minút. Nech sa nenudíš, aj keď máš všetko hotové.</p>
      </div>
      <section className="phi bi" style={{ animationDelay: '650ms' }}>
        <div className="glass tiltcard" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 21, minHeight: 340, background: done ? 'rgba(163,230,53,.06)' : undefined }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}><span className="m vi">Dnešná výzva · {c.mins} min</span><span className="m mute">{t.split('-').reverse().join('. ')}</span></div>
          <div className="h-l">{c.t}</div>
          <p className="lead" style={{ maxWidth: 610 }}>{c.d}</p>
          <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', marginTop: 'auto' }}>
            <button className={'btn ' + (done ? 'ghost' : 'vi')} data-mag onClick={toggle}>{done ? '✓ Splnené (zrušiť)' : 'Mám hotovo'}</button>
            {link && <a className="btn ghost" href={link}>{c.test ? 'Otvoriť test' : 'Pripomenúť lekciu'} <Arrow /></a>}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="glass" style={{ padding: 21 }}>
            <div className="m mute">Séria</div>
            <div className="h-xl" style={{ fontSize: 89, lineHeight: 1 }}>{st}<span className="h-s mute"> {st === 1 ? 'deň' : st >= 2 && st <= 4 ? 'dni' : 'dní'}</span></div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {week.map((d) => { const s = dayStr(d); const act = p.days.includes(s); const ch = p.challenges[s];
              return <div key={s} className="glass" style={{ padding: '13px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 5, alignItems: 'center', outline: s === t ? '1px solid var(--vi)' : 'none' }}>
                <span className="m mute">{DN[d.getDay()]}</span>
                <span className="dot" style={{ width: 13, height: 13, borderRadius: '50%', background: ch ? 'var(--lime)' : act ? 'var(--vi)' : 'rgba(255,255,255,.1)' }} />
              </div>; })}
          </div>
        </div>
      </section>
      <section className="phi rev bi" style={{ animationDelay: '750ms' }}>
        <div><div className="h-m">Odznaky</div><div className="m mute" style={{ marginTop: 5 }}>{b.filter((x) => x[2]).length}/{b.length} získaných</div></div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(178px, 1fr))', gap: 13 }}>
          {b.map(([n, d, ok]) => (
            <div key={n} className="glass tiltcard" style={{ padding: 21, display: 'flex', flexDirection: 'column', gap: 8, opacity: ok ? 1 : 0.5 }}>
              <span className={'chk' + (ok ? ' on' : '')}>{ok ? <Check /> : <Lock />}</span>
              <span className="h-s" style={{ fontSize: 18 }}>{n}</span><span className="m mute">{d}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="phi rev bi" style={{ animationDelay: '850ms' }}>
        <div><div className="h-m">Všetky výzvy</div></div>
        <div>{CHALLENGES.map((x) => <div key={x.t} style={{ display: 'flex', gap: 21, padding: '13px 0', borderBottom: '1px solid rgba(255,255,255,.06)' }}><span style={{ flex: 1 }}>{x.t}<span className="m mute" style={{ display: 'block' }}>{x.d}</span></span><span className="m mute">{x.mins} min</span></div>)}</div>
      </section>
    </div>
  );
}

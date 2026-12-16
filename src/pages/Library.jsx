import { useMemo, useState } from 'react';
import { LESSONS, ytUrl } from '../data/lessons.js';
import { TESTS } from '../data/tests.js';
import { EXERCISES } from '../data/exercises.js';
import { ALL_SHORTCUTS, keysOf } from '../data/shortcuts.js';
import { useOS } from '../lib/store.jsx';
import { Rise, Arrow } from '../components/ui.jsx';

const KINDS = [['all', 'Všetko'], ['lekcia', 'Lekcie'], ['video', 'Videá'], ['test', 'Testy'], ['cvicenie', 'Cvičenia'], ['skratka', 'Skratky']];
const LABEL = { lekcia: 'Lekcia', video: 'Video', test: 'Test', cvicenie: 'Cvičenie', skratka: 'Skratka' };
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export default function Library() {
  const [os] = useOS();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const items = useMemo(() => {
    const out = [];
    LESSONS.forEach((l) => {
      out.push({ k: 'lekcia', t: l.title, d: l.intro || '', href: l.locked ? null : '#lekcia-' + l.id, lv: l.level });
      (l.videos || []).forEach((v) => out.push({ k: 'video', t: v.t, d: (v.by ? v.by + ' · ' : '') + l.title, href: ytUrl(v), ext: true, lv: l.level }));
    });
    TESTS.forEach((t) => out.push({ k: 'test', t: t.title, d: t.questions.length + ' otázok', href: '#test-' + t.id, lv: t.level || 1 }));
    EXERCISES.forEach((e) => out.push({ k: 'cvicenie', t: e.title, d: e.techniques.join(' · '), href: e.locked ? null : '#cvicenie-' + e.id, lv: e.level }));
    ALL_SHORTCUTS.forEach((s) => out.push({ k: 'skratka', t: s.a, d: keysOf(s, os) + ' · ' + (s.app === 'PR' ? 'Premiere' : 'After Effects'), href: '#skratky', lv: s.level }));
    return out;
  }, [os]);
  const nq = norm(q.trim());
  const list = items.filter((i) => (kind === 'all' || i.k === kind) && (!nq || norm(i.t + ' ' + i.d).includes(nq)));
  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Knižnica" /></h1>
        <p className="lead bi" style={{ animationDelay: '550ms' }}>Všetky lekcie, videá, testy, cvičenia a skratky na jednom mieste. {items.length} položiek.</p>
      </div>
      <section className="phi rev bi" style={{ animationDelay: '650ms' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hľadať" aria-label="Hľadať v knižnici" autoFocus />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
            {KINDS.map(([k, n]) => <button key={k} className={'btn sm ' + (kind === k ? 'vi' : 'ghost')} onClick={() => setKind(k)}>{n}</button>)}
          </div>
          <span className="m mute">{list.length} výsledkov</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {list.slice(0, 89).map((i, n) => {
            const inner = (<>
              <span className="m mute" style={{ width: 89, flex: 'none' }}>{LABEL[i.k]}</span>
              <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block' }}>{i.t}</span><span className="m mute">{i.d}</span></span>
              <span className="m mute">Ú{i.lv}</span>
              {i.href ? <Arrow /> : <span className="m mute">čoskoro</span>}
            </>);
            const s = { display: 'flex', alignItems: 'center', gap: 21, padding: '13px 8px', borderBottom: '1px solid rgba(255,255,255,.06)', opacity: i.href ? 1 : 0.45, textDecoration: 'none', color: 'inherit' };
            return i.href ? <a key={n} href={i.href} target={i.ext ? '_blank' : undefined} rel={i.ext ? 'noopener noreferrer' : undefined} className="hover-row" style={s}>{inner}</a> : <div key={n} style={s}>{inner}</div>;
          })}
          {list.length > 89 && <span className="m mute" style={{ padding: 13 }}>…a ďalších {list.length - 89}.</span>}
        </div>
      </section>
    </div>
  );
}

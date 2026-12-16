import { useEffect, useRef, useState } from 'react';
import { SHORTCUTS, LEVEL_NAMES, keysOf } from '../data/shortcuts.js';
import { useProgress, useOS } from '../lib/store.jsx';
import { comboOf, matches } from '../lib/keys.js';
import { review, pickNext, dueCount } from '../lib/srs.js';
import { Caps, Chevron, Arrow, Rise, pad } from '../components/ui.jsx';

export default function Shortcuts() {
  const { p, change } = useProgress();
  const [os, setOS] = useOS();
  const [lvl, setLvl] = useState(0);
  const [group, setGroup] = useState('Všetko');
  const [sel, setSel] = useState(0);
  const [pressed, setPressed] = useState(null);
  const pad2 = useRef(null);

  const all = SHORTCUTS[lvl];
  const groups = ['Všetko', ...new Set(all.map((s) => s.group))];
  const list = all.filter((s) => group === 'Všetko' || s.group === group);
  const cur = list[Math.min(sel, list.length - 1)] || list[0];
  const known = all.filter((s) => p.known[s.id]).length;
  const curKeys = keysOf(cur, os);
  const hit = pressed && matches(pressed, curKeys);

  const curId = cur && cur.id;
  useEffect(() => { setPressed(null); }, [curId, os]);
  const srs = p.srs || {};
  const grade = (s, ok) => change((d) => {
    d.srs = d.srs || {};
    d.srs[s.id] = review(d.srs[s.id], ok);
    if (ok) d.known[s.id] = true; else delete d.known[s.id];
  });
  const toggleKnown = (s) => grade(s, !p.known[s.id]);
  const onKey = (e) => {
    const c = comboOf(e, os);
    if (!c) return;
    if (e.key !== 'Tab') e.preventDefault();
    setPressed(c);
    if (matches(c, curKeys) && (!srs[cur.id] || srs[cur.id].due <= Date.now())) grade(cur, true);
  };
  const nextKey = () => { const n = pickNext(list, srs, cur.id); setSel(Math.max(0, list.indexOf(n))); };
  const dontKnow = () => { grade(cur, false); nextKey(); };
  const due = dueCount(list, srs);

  return (
    <div className="page">
      <div className="phi end">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '8px 34px' }}>
          <h1 className="h-xl" style={{ textTransform: 'none' }}><Rise text="Skratky" /></h1>
          <span className="bi h-m" style={{ color: 'var(--dim)', animationDelay: '550ms' }}>Úroveň {lvl + 1} · {LEVEL_NAMES[lvl]}</span>
        </div>
        <div className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 21, animationDelay: '650ms' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 13, flexWrap: 'wrap' }}>
            <div className="seg" role="group" aria-label="Systém">
              <span className="ind" style={{ left: os === 'mac' ? 103 : 3, width: os === 'mac' ? 68 : 100 }} />
              <button aria-pressed={os !== 'mac'} onClick={() => setOS('win')} style={{ width: 100 }}>Windows</button>
              <button aria-pressed={os === 'mac'} onClick={() => setOS('mac')} style={{ width: 68 }}>Mac</button>
            </div>
            <span style={{ flex: 1 }} />
            <button className="icon-btn" data-mag aria-label="Predošlá úroveň" onClick={() => { setLvl((lvl + 3) % 4); setSel(0); setGroup('Všetko'); }}><Chevron dir="left" /></button>
            <button className="icon-btn" data-mag aria-label="Ďalšia úroveň" onClick={() => { setLvl((lvl + 1) % 4); setSel(0); setGroup('Všetko'); }}><Chevron /></button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 5 }}>
            {LEVEL_NAMES.map((n, i) => (
              <button key={n} onClick={() => { setLvl(i); setSel(0); setGroup('Všetko'); }} aria-pressed={i === lvl} style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', display: 'flex', flexDirection: 'column', gap: 8, cursor: 'pointer', color: i === lvl ? '#fff' : 'var(--dim)' }}>
                <span style={{ display: 'block', height: 2, background: i <= lvl ? 'var(--vi)' : 'rgba(255,255,255,.1)', boxShadow: i === lvl ? '0 0 13px var(--vi)' : 'none', transition: 'all 550ms' }} />
                <span className="m">{pad(i + 1)} · {SHORTCUTS[i].filter((s) => p.known[s.id]).length}/{SHORTCUTS[i].length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="phi stretch bi" style={{ animationDelay: '890ms' }}>
        <section className="glass" aria-label="Vybraná skratka" style={{ position: 'relative', overflow: 'hidden', minHeight: 610, padding: 34, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 34 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 13, flexWrap: 'wrap' }}>
            <span className="m mute">{pad(list.indexOf(cur) + 1)} / {pad(list.length)} · {cur.app === 'PR' ? 'Premiere Pro' : 'After Effects'} · {os === 'mac' ? 'Mac' : 'Windows'}</span>
            <span className={'m ' + (p.known[cur.id] ? 'lime' : 'mute')}>{p.known[cur.id] ? '✓ Viem' : 'Učím sa'}</span>
          </div>
          <div key={cur.id + os} className="bi" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 55, animationDuration: '550ms' }}>
            <div style={{ position: 'relative' }}><span className="kring" aria-hidden="true" /><Caps keys={curKeys} xl press={!pressed} /></div>
            <div className="h-l" style={{ textAlign: 'center' }}>{cur.a}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 21 }}>
            <button ref={pad2} className="keypad" onKeyDown={onKey} aria-label={'Skús stlačiť skratku pre ' + cur.a}
              style={{ borderColor: pressed ? (hit ? 'var(--lime)' : 'var(--coral)') : 'var(--line2)', boxShadow: hit ? '0 0 34px rgba(163,230,53,.35)' : 'none' }}>
              {pressed ? (hit ? <span className="lime">✓ Správne: {pressed}</span> : <span className="coral">Stlačil si {pressed}. Skús znova.</span>) : <span className="mute"><svg width="34" height="22" viewBox="0 0 34 22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="1" y="1" width="32" height="20" rx="4" /><path d="M6 7h2M11 7h2M16 7h2M21 7h2M26 7h2M6 12h2M11 12h2M16 12h2M21 12h2M26 12h2M10 16h14" /></svg></span>}
            </button>
            <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn vi" data-mag onClick={() => toggleKnown(cur)}>{p.known[cur.id] ? '✓ Viem to' : 'Označiť: viem to'}</button>
              <button className="btn ghost" data-mag onClick={dontKnow}>Neviem</button>
              <button className="btn ghost" data-mag onClick={nextKey}>Ďalšia skratka <Arrow /></button>
            </div>
          </div>
        </section>

        <section aria-label="Zoznam skratiek" style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 21 }}>
            {groups.map((g) => (
              <button key={g} className="btn sm ghost" aria-pressed={g === group} onClick={() => { setGroup(g); setSel(0); }} style={g === group ? { background: '#fff', color: '#0b0b0c' } : null}>{g}</button>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 13, borderBottom: '1px solid var(--line)' }}>
            <span /><span className="m"><span className="vi">{due} na opakovanie</span> · Vieš {known} / {all.length}</span>
          </div>
          <div style={{ maxHeight: 520, overflowY: 'auto' }}>
            {list.map((s, i) => (
              <button key={s.id} className="hover-row row-line" onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => setSel(i)} aria-pressed={s.id === cur.id}
                style={{ width: '100%', display: 'grid', gridTemplateColumns: '21px minmax(0,1fr) auto', alignItems: 'center', gap: 13, minHeight: 55, padding: '5px 8px', border: 0, textAlign: 'left', cursor: 'pointer', background: s.id === cur.id ? 'rgba(167,139,250,.08)' : 'transparent' }}>
                <span className="dot" style={{ background: p.known[s.id] ? 'var(--lime)' : s.id === cur.id ? 'var(--vi)' : '#3f3f46', boxShadow: p.known[s.id] ? '0 0 8px var(--lime)' : 'none' }} />
                <span className="slide" style={{ fontSize: 16, fontWeight: 500, lineHeight: 1.25 }}>{s.a}{s.app === 'PR' && <span className="tag" style={{ marginLeft: 8 }}>PR</span>}</span>
                <Caps keys={keysOf(s, os)} />
              </button>
            ))}
          </div>
          <a className="btn" data-mag href="#test-t-skratky" style={{ marginTop: 34, alignSelf: 'flex-start' }}>Kvíz: stlač skratku <Arrow /></a>
        </section>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { content, keysOf } from '../data/index.js';
import { useProgress, useOS, useApp } from '../lib/store.jsx';
import { comboOf, matches, matchesTyped } from '../lib/keys.js';
import KeyType from '../components/KeyType.jsx';
import { review, pickNext, dueCount } from '../lib/srs.js';
import { t, L, word, keyName } from '../lib/i18n.jsx';
import { Caps, Arrow, PageHead, Roll } from '../components/ui.jsx';

export default function Shortcuts() {
  const { p, change } = useProgress();
  const [os, setOS] = useOS();
  const [app] = useApp();
  const [group, setGroup] = useState(null);
  const [sel, setSel] = useState(0);
  const [pressed, setPressed] = useState(null);

  const all = content(app).shortcuts;
  const groups = [...new Map(all.map((s) => [s.group.en, s.group])).values()];
  const list = all.filter((s) => !group || s.group.en === group);
  const cur = list[Math.min(sel, list.length - 1)] || list[0];
  const known = all.filter((s) => p.known[s.id]).length;
  const curKeys = keysOf(cur, os);
  const hit = pressed && matchesTyped(pressed, curKeys);
  const srs = p.srs || {};
  const due = dueCount(list, srs);

  const curId = cur && cur.id;
  useEffect(() => { setPressed(null); }, [curId, os]);
  useEffect(() => { setGroup(null); setSel(0); }, [app]);
  const grade = (s, ok) => change((d) => {
    d.srs = d.srs || {};
    d.srs[s.id] = review(d.srs[s.id], ok);
    if (ok) d.known[s.id] = true; else delete d.known[s.id];
  });
  const onKey = (e) => {
    const c = comboOf(e, os);
    if (!c) return;
    if (e.key !== 'Tab') e.preventDefault();
    setPressed(c);
    if (matches(c, curKeys) && (!srs[cur.id] || srs[cur.id].due <= Date.now())) grade(cur, true);
  };
  const onTyped = (c) => {
    setPressed(c);
    if (matchesTyped(c, curKeys) && (!srs[cur.id] || srs[cur.id].due <= Date.now())) grade(cur, true);
  };
  const nextKey = () => { const n = pickNext(list, srs, cur.id); setSel(Math.max(0, list.indexOf(n))); };
  const pretty = (c) => c.split(' + ').map(keyName).join(' + ');

  return (
    <div className="page">
      <PageHead title={t('shortcuts')} app={true} />
      <div className="split even bi" style={{ animationDelay: '350ms' }}>
        <section className="card" aria-label={L(cur.a)} style={{ minHeight: 500, padding: 34, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 34 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 13, flexWrap: 'wrap', alignItems: 'center' }}>
            <div className="seg2" role="group" aria-label={t('system')} style={{ border: 0, padding: 0, margin: 0, width: 160 }}>
              <button aria-pressed={os !== 'mac'} onClick={() => setOS('win')}>Win</button>
              <button aria-pressed={os === 'mac'} onClick={() => setOS('mac')}>Mac</button>
            </div>
            <span className={'m ' + (p.known[cur.id] ? 'lime' : 'mute')}>{p.known[cur.id] ? '✓ ' + t('known') : t('learning')}</span>
          </div>
          <div key={cur.id + os} className="bi" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44, animationDuration: '500ms' }}>
            <Caps keys={curKeys} xl press={!pressed} />
            <div className="h-l" style={{ textAlign: 'center' }}>{L(cur.a)}</div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 21 }}>
            <button className="keypad" onKeyDown={onKey} aria-label={t('pressHere')}
              style={{ borderColor: pressed ? (hit ? 'var(--lime)' : 'var(--coral)') : 'var(--line2)', boxShadow: hit ? '0 0 34px rgba(163,230,53,.35)' : 'none' }}>
              {pressed ? (hit ? <span className="lime">✓ {pretty(pressed)}</span> : <span className="coral">{pretty(pressed)} · {t('tryAgain')}</span>) : <span className="mute">{t('pressHere')}</span>}
            </button>
            <KeyType os={os} onCombo={onTyped} />
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <button className="btn vi sm" onClick={() => grade(cur, !p.known[cur.id])}>{p.known[cur.id] ? '✓ ' : ''}{t('iKnow')}</button>
              <button className="btn ghost sm" onClick={() => { grade(cur, false); nextKey(); }}>{t('dontKnow')}</button>
              <button className="btn ghost sm" onClick={nextKey}>{t('nextKey')} <Arrow /></button>
            </div>
          </div>
        </section>

        <section aria-label={t('shortcuts')} style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="stats">
            <div className="stat"><b><Roll value={known} /><span className="mute" style={{ fontSize: 21 }}>/{all.length}</span></b><span>{t('known')}</span></div>
            <div className="stat"><b style={{ color: 'var(--vi)' }}><Roll value={due} /></b><span>{word(due, 'due')}</span></div>
          </div>
          <div className="chips">
            <button className="chip" aria-pressed={!group} onClick={() => { setGroup(null); setSel(0); }}>{t('all')}</button>
            {groups.map((g) => <button key={g.en} className="chip" aria-pressed={group === g.en} onClick={() => { setGroup(g.en); setSel(0); }}>{L(g)}</button>)}
          </div>
          <div style={{ maxHeight: 460, overflowY: 'auto', borderTop: '1px solid var(--line)' }}>
            {list.map((s, i) => (
              <button key={s.id} className="row hover-row" onClick={() => setSel(i)} aria-pressed={s.id === cur.id}
                style={{ width: '100%', minHeight: 52, border: 0, borderBottom: '1px solid rgba(255,255,255,.06)', textAlign: 'left', cursor: 'pointer', background: s.id === cur.id ? 'rgba(var(--acr),.12)' : 'transparent' }}>
                <span className="grow" style={{ fontSize: 15, fontWeight: 500, color: p.known[s.id] ? 'var(--lime)' : '#fff' }}>{L(s.a)}</span>
                <Caps keys={keysOf(s, os)} />
              </button>
            ))}
          </div>
          <a className="btn" href={'#test-keys-' + app} style={{ alignSelf: 'flex-start' }}>{t('quiz')} <Arrow /></a>
        </section>
      </div>
    </div>
  );
}

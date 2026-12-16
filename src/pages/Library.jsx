import { useMemo, useState } from 'react';
import { content, ytUrl, keysOf } from '../data/index.js';
import { useOS, useApp } from '../lib/store.jsx';
import { t, L, word, getLang } from '../lib/i18n.jsx';
import { PageHead, Arrow, Roll } from '../components/ui.jsx';

const KINDS = ['all', 'lessons', 'videos', 'tests', 'exercises', 'shortcuts'];
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Library() {
  const [os] = useOS();
  const [app] = useApp();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('all');
  const lang = getLang();
  const items = useMemo(() => {
    const c = content(app), out = [];
    c.lessons.forEach((l) => {
      out.push({ k: 'lessons', t: L(l.title), d: l.mins + ' min', href: '#lesson-' + l.id });
      l.videos.forEach((v) => out.push({ k: 'videos', t: v.t, d: v.by, href: ytUrl(v), ext: true }));
    });
    c.tests.forEach((x) => out.push({ k: 'tests', t: L(x.title), d: x.questions.length + ' ' + word(x.questions.length, 'question'), href: '#test-' + x.id }));
    c.exercises.forEach((e) => out.push({ k: 'exercises', t: L(e.title), d: e.techniques.map(L).join(' · '), href: '#exercise-' + e.id }));
    c.shortcuts.forEach((s) => out.push({ k: 'shortcuts', t: L(s.a), d: keysOf(s, os), href: '#shortcuts' }));
    return out;
  }, [os, app, lang]); // eslint-disable-line react-hooks/exhaustive-deps
  const nq = norm(q.trim());
  const list = items.filter((i) => (kind === 'all' || i.k === kind) && (!nq || norm(i.t + ' ' + i.d).includes(nq)));
  return (
    <div className="page">
      <PageHead title={t('library')} app={true} />
      <section className="bi" style={{ display: 'flex', flexDirection: 'column', gap: 13, animationDelay: '350ms' }}>
        <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search')} aria-label={t('search')} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 13, flexWrap: 'wrap' }}>
          <div className="chips">{KINDS.map((k) => <button key={k} className="chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{t(k)}</button>)}</div>
          <span className="m mute"><Roll value={list.length} /> {word(list.length, 'result')}</span>
        </div>
        <div style={{ borderTop: '1px solid var(--line)' }}>
          {list.slice(0, 80).map((i, n) => (
            <a key={n} href={i.href} target={i.ext ? '_blank' : undefined} rel={i.ext ? 'noopener noreferrer' : undefined} className="row hover-row" style={{ minHeight: 56 }}>
              <span className="m mute" style={{ width: 90, flex: 'none' }}>{t(i.k)}</span>
              <span className="grow"><span className="slide" style={{ display: 'block' }}>{i.t}</span></span>
              <span className="m mute" style={{ textAlign: 'right' }}>{i.d}</span>
              {i.ext ? <span className="m mute">↗</span> : <Arrow />}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

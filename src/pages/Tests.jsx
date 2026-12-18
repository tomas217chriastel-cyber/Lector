import { useEffect, useState } from 'react';
import { pick, appName } from '../data/index.js';
import { practiseTabs } from '../lib/sections.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { PASS } from '../lib/levels.js';
import { askClaudeJSON, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import { t, L, word, getLang } from '../lib/i18n.jsx';
import { PageHead, Arrow, Spark, Roll, AppTag } from '../components/ui.jsx';

export default function Tests({ page }) {
  const { p, change } = useProgress();
  const [app] = useApp();
  const c = { tests: pick(app, 'tests'), lessons: pick(app, 'lessons') };
  const [canAsk, setCanAsk] = useState(false);
  const [topic, setTopic] = useState(c.lessons[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { claudeAvailable().then(setCanAsk); }, []);
  useEffect(() => { setTopic(pick(app, 'lessons')[0].id); }, [app]);
  const passed = c.tests.filter((x) => p.tests[x.id] && p.tests[x.id].best >= PASS).length;

  const generate = async () => {
    setBusy(true); setErr('');
    const l = c.lessons.find((x) => x.id === topic) || c.lessons[0];
    const la = l._app;
    const sk = getLang() === 'sk';
    const prompt = `You are a ${appName(la)} tutor for a complete beginner. Write 8 new multiple-choice questions about "${l.title.en}".
Lesson: ${l.intro.en} Steps: ${l.steps.map((s) => s.t.en).join(' ')}
Rules: facts must be correct for the current ${appName(la)}; give shortcuts for Windows and Mac; 4 options, exactly one correct; explanation 1–2 short sentences.
Write everything in ${sk ? 'Slovak' : 'English'}.
Return JSON: {"questions":[{"q":"question","opts":["A","B","C","D"],"a":index_0_to_3,"why":"explanation"}]}`;
    try {
      const res = await askClaudeJSON(prompt);
      const qs = (res && res.questions || []).filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length === 4 && q.a >= 0 && q.a < 4)
        .map((q) => ({ type: 'choice', q: String(q.q), opts: q.opts.map(String), a: Number(q.a), why: String(q.why || '') }));
      if (!qs.length) throw { message: t('errNoQ') };
      change((d) => { d.gen = { id: 'claude', app: la, title: 'Claude · ' + L(l.title), lesson: l.id, questions: qs, at: Date.now() }; });
      location.hash = 'test-claude';
    } catch (e) { setErr(claudeErrorText(e)); }
    setBusy(false);
  };

  return (
    <div className="page">
      <PageHead title={t('practise')} sub={t('practiseSub')} tabs={practiseTabs(page === 'practise' ? 'tests' : page)} picker />
      <div className="fib">
        <section className="list stag" key={app}>
          {c.tests.map((x, i) => {
            const r = p.tests[x.id];
            const ok = r && r.best >= PASS;
            return (
              <a key={x.id} href={'#test-' + x.id} className="row hover-row" style={{ '--i': i }}>
                {app === 'all' && <AppTag app={x._app} />}
                <span className="grow ttl slide">{L(x.title)}</span>
                <span className="m mute">{x.questions.length} {word(x.questions.length, 'question')}</span>
                <span className={'m state ' + (ok ? 'ok' : 'mute')}>{r ? (ok ? '✓ ' : '') + Math.round(r.best * 100) + ' %' : ''}</span>
              </a>
            );
          })}
        </section>
        <aside className="side-col">
          <div className="card side"><div className="stats"><div className="stat"><b><Roll value={passed} /><span className="mute small">/{c.tests.length}</span></b><span>{t('passed')}</span></div></div></div>
          {canAsk && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <span className="m vi"><Spark size={14} /> {t('genTitle')}</span>
              <select className="input" aria-label={t('lessons')} value={topic} onChange={(e) => setTopic(e.target.value)}>
                {c.lessons.map((l) => <option key={l.id} value={l.id} style={{ background: '#111' }}>{app === 'all' ? l._app.toUpperCase() + ' · ' : ''}{L(l.title)}</option>)}
              </select>
              <button className="btn vi" disabled={busy} onClick={generate}>{busy ? t('generating') : t('generate')}</button>
              {err && <span className="coral" role="alert">{err}</span>}
              {p.gen && (app === 'all' || p.gen.app === app) && <a className="btn ghost sm" href="#test-claude">{t('lastGen')} <Arrow /></a>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

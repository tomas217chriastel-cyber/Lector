import { useEffect, useState } from 'react';
import { content, appName } from '../data/index.js';
import { useProgress, useApp } from '../lib/store.jsx';
import { PASS } from '../lib/levels.js';
import { askClaudeJSON, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import { t, L, word, getLang } from '../lib/i18n.jsx';
import { PageHead, Arrow, Spark, Roll } from '../components/ui.jsx';

export default function Tests() {
  const { p, change } = useProgress();
  const [app] = useApp();
  const c = content(app);
  const [canAsk, setCanAsk] = useState(false);
  const [topic, setTopic] = useState(c.lessons[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { claudeAvailable().then(setCanAsk); }, []);
  useEffect(() => { setTopic(content(app).lessons[0].id); }, [app]);
  const passed = c.tests.filter((x) => p.tests[x.id] && p.tests[x.id].best >= PASS).length;

  const generate = async () => {
    setBusy(true); setErr('');
    const l = c.lessons.find((x) => x.id === topic) || c.lessons[0];
    const sk = getLang() === 'sk';
    const prompt = `You are a ${appName(app)} tutor for a complete beginner. Write 8 new multiple-choice questions about "${l.title.en}".
Lesson: ${l.intro.en} Steps: ${l.steps.map((s) => s.t.en).join(' ')}
Rules: facts must be correct for the current ${appName(app)}; give shortcuts for Windows and Mac; 4 options, exactly one correct; explanation 1–2 short sentences.
Write everything in ${sk ? 'Slovak' : 'English'}.
Return JSON: {"questions":[{"q":"question","opts":["A","B","C","D"],"a":index_0_to_3,"why":"explanation"}]}`;
    try {
      const res = await askClaudeJSON(prompt);
      const qs = (res && res.questions || []).filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length === 4 && q.a >= 0 && q.a < 4)
        .map((q) => ({ type: 'choice', q: String(q.q), opts: q.opts.map(String), a: Number(q.a), why: String(q.why || '') }));
      if (!qs.length) throw { message: t('errNoQ') };
      change((d) => { d.gen = { id: 'claude', app, title: 'Claude · ' + L(l.title), lesson: l.id, questions: qs, at: Date.now() }; });
      location.hash = 'test-claude';
    } catch (e) { setErr(claudeErrorText(e)); }
    setBusy(false);
  };

  return (
    <div className="page">
      <PageHead title={t('tests')} app={true} mode="pool" />
      <div className="split bi" style={{ animationDelay: '350ms' }}>
        <section style={{ borderTop: '1px solid var(--line)' }}>
          {c.tests.map((x) => {
            const r = p.tests[x.id];
            const ok = r && r.best >= PASS;
            return (
              <a key={x.id} href={'#test-' + x.id} className="row hover-row" style={{ minHeight: 72 }}>
                <span className="grow ttl slide">{L(x.title)}</span>
                <span className="m mute">{x.questions.length} {word(x.questions.length, 'question')}</span>
                <span className={'m ' + (ok ? 'lime' : 'mute')} style={{ width: 64, textAlign: 'right' }}>{r ? (ok ? '✓ ' : '') + Math.round(r.best * 100) + ' %' : ''}</span>
              </a>
            );
          })}
        </section>
        <aside style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="stats"><div className="stat"><b><Roll value={passed} /><span className="mute" style={{ fontSize: 21 }}>/{c.tests.length}</span></b><span>{t('passed')}</span></div></div>
          {canAsk && (
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
              <span className="m vi"><Spark size={14} /> {t('genTitle')}</span>
              <select className="input" aria-label={t('lessons')} value={topic} onChange={(e) => setTopic(e.target.value)} style={{ appearance: 'none' }}>
                {c.lessons.map((l) => <option key={l.id} value={l.id} style={{ background: '#111' }}>{L(l.title)}</option>)}
              </select>
              <button className="btn vi" disabled={busy} onClick={generate}>{busy ? t('generating') : t('generate')}</button>
              {err && <span className="coral" role="alert">{err}</span>}
              {p.gen && p.gen.app === app && <a className="btn ghost sm" href="#test-claude">{t('lastGen')} <Arrow /></a>}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

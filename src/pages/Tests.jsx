import { useEffect, useState } from 'react';
import { TESTS } from '../data/tests.js';
import { LEVEL_NAMES } from '../data/shortcuts.js';
import { LESSONS } from '../data/lessons.js';
import { useProgress } from '../lib/store.jsx';
import { PASS } from '../lib/levels.js';
import { askClaudeJSON, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import { Rise, Arrow, Spark, pad } from '../components/ui.jsx';

export default function Tests() {
  const { p, change } = useProgress();
  const [canAsk, setCanAsk] = useState(false);
  const [topic, setTopic] = useState('keyframy');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { claudeAvailable().then(setCanAsk); }, []);

  const generate = async () => {
    setBusy(true); setErr('');
    const l = LESSONS.find((x) => x.id === topic);
    const prompt = `Si lektor After Effects a Premiere Pro pre úplného začiatočníka. Vytvor 8 nových testových otázok v slovenčine na tému „${l.title}“.
Obsah lekcie: ${l.intro} Kroky: ${l.steps.map((s) => s.t).join(' ')}
Pravidlá: fakty musia byť presné pre aktuálne After Effects a Premiere Pro; skratky uvádzaj pre Windows aj Mac; každá otázka má 4 možnosti a práve jednu správnu; vysvetlenie má 1–2 krátke vety.
Vráť JSON: {"questions":[{"q":"otázka","opts":["A","B","C","D"],"a":index_spravnej_0_az_3,"why":"vysvetlenie"}]}`;
    try {
      const res = await askClaudeJSON(prompt);
      const qs = (res && res.questions || []).filter((q) => q && q.q && Array.isArray(q.opts) && q.opts.length === 4 && q.a >= 0 && q.a < 4)
        .map((q) => ({ type: 'choice', q: String(q.q), opts: q.opts.map(String), a: Number(q.a), why: String(q.why || '') }));
      if (!qs.length) throw { message: 'Claude nevrátil otázky. Skús znova.' };
      const test = { id: 'claude', title: 'Claude: ' + l.title, lesson: l.id, questions: qs, at: Date.now() };
      change((d) => { d.gen = test; });
      location.hash = 'test-claude';
    } catch (e) { setErr(claudeErrorText(e)); }
    setBusy(false);
  };

  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Testy" /></h1>
        <div className="bi" style={{ animationDelay: '550ms' }}>
          <p className="lead">Tri typy otázok: vyber odpoveď, stlač skratku a zoraď kroky. Test je splnený od 80 %.</p>
        </div>
      </div>
      <div className="phi bi" style={{ animationDelay: '750ms' }}>
        <section style={{ borderTop: '1px solid var(--line)' }}>
          {TESTS.map((t, i) => {
            const r = p.tests[t.id];
            const passed = r && r.best >= PASS;
            return (
              <a key={t.id} href={'#test-' + t.id} className="hover-row row-line lrow"
                style={{ display: 'grid', gridTemplateColumns: '55px minmax(0,1fr) auto 110px', alignItems: 'center', gap: 13, minHeight: 89, padding: '0 13px', textDecoration: 'none' }}>
                <span className="m mute">{pad(i + 1)}</span>
                <span><span className="slide h-s" style={{ display: 'block', fontWeight: 500 }}>{t.title}</span><span className="m mute">Úroveň {t.level} · {LEVEL_NAMES[t.level - 1]}</span></span>
                <span className="m mute">{t.questions.length} otázok</span>
                <span className={'m ' + (passed ? 'lime' : 'mute')} style={{ textAlign: 'right' }}>{r ? (passed ? '✓ ' : '') + Math.round(r.best * 100) + ' %' : 'Nový'}</span>
              </a>
            );
          })}
        </section>
        <aside className="glass" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 21 }}>
          <span className="m vi"><Spark size={14} /> Nekonečný režim</span>
          <div className="h-m">Došli ti otázky?</div>
          <p style={{ color: '#c9c9d1' }}>Claude vymyslí 8 nových otázok k vybranej lekcii. Zakaždým iné.</p>
          <label className="m mute" htmlFor="topic">Téma</label>
          <select id="topic" className="input" value={topic} onChange={(e) => setTopic(e.target.value)} style={{ appearance: 'none' }}>
            {LESSONS.filter((l) => !l.locked).map((l) => <option key={l.id} value={l.id} style={{ background: '#111' }}>{l.title}</option>)}
          </select>
          <button className="btn vi" data-mag disabled={!canAsk || busy} onClick={generate}>{busy ? 'Claude píše otázky…' : 'Vygenerovať test'}</button>
          {err && <span className="coral" role="alert">{err}</span>}
          {p.gen && <a className="btn ghost" href="#test-claude">Posledný test: {p.gen.title.replace('Claude: ', '')} <Arrow /></a>}
        </aside>
      </div>
    </div>
  );
}

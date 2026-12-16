import { content, challengeOf, APPS } from '../data/index.js';
import { useProgress, useApp, today, streak } from '../lib/store.jsx';
import { lessonDone, testPassed, exerciseDone } from '../lib/levels.js';
import { t, L, word, getLang } from '../lib/i18n.jsx';
import { PageHead, Arrow, Check, Roll } from '../components/ui.jsx';

function dayStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

function badges(p) {
  const all = (k) => APPS.flatMap((a) => content(a.id)[k]);
  const st = streak(p.days);
  const known = Object.keys(p.known).filter((k) => p.known[k]).length;
  const ch = Object.keys(p.challenges).filter((k) => p.challenges[k]).length;
  const T = (en, sk) => ({ en, sk });
  return [
    [T('First step', 'Prvý krok'), T('Finish a lesson', 'Dokonči lekciu'), all('lessons').some((l) => lessonDone(p, l))],
    [T('Fast fingers', 'Rýchle prsty'), T('20 known shortcuts', '20 známych skratiek'), known >= 20],
    [T('Tester', 'Testovač'), T('Pass a test', 'Prejdi test'), all('tests').some((x) => testPassed(p, x))],
    [T('Flawless', 'Bez chyby'), T('A test at 100 %', 'Test na 100 %'), Object.values(p.tests).some((x) => x.best >= 1)],
    [T('Maker', 'Tvorca'), T('Finish an exercise', 'Dokonči cvičenie'), all('exercises').some((e) => exerciseDone(p, e))],
    [T('All-rounder', 'Všestranný'), T('A lesson in every program', 'Lekcia v každom programe'), APPS.every((a) => content(a.id).lessons.some((l) => lessonDone(p, l)))],
    [T('Streak 7', 'Séria 7'), T('7 days in a row', '7 dní po sebe'), st >= 7],
    [T('Challenger', 'Výzvar'), T('5 challenges', '5 výziev'), ch >= 5]
  ];
}

export default function Challenges() {
  const { p, change } = useProgress();
  const [app] = useApp();
  const d0 = today();
  const c = challengeOf(app, d0);
  const done = !!p.challenges[d0];
  const st = streak(p.days);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const b = badges(p);
  const got = b.filter((x) => x[2]).length;
  const link = c.test ? '#test-' + c.test : c.lesson ? '#lesson-' + c.lesson : null;
  const dn = (d) => d.toLocaleDateString(getLang() === 'sk' ? 'sk-SK' : 'en-GB', { weekday: 'short' });
  return (
    <div className="page">
      <PageHead title={t('challenges')} />
      <section className="split bi" style={{ animationDelay: '350ms' }}>
        <div className="card tiltcard" style={{ padding: 34, display: 'flex', flexDirection: 'column', gap: 21, minHeight: 300, background: done ? 'rgba(163,230,53,.06)' : undefined }}>
          <span className="m vi">{t('today')} · {c.mins} min</span>
          <div className="h-l">{L(c.t)}</div>
          <p className="sub">{L(c.d)}</p>
          <div style={{ display: 'flex', gap: 13, flexWrap: 'wrap', marginTop: 'auto' }}>
            <button className={'btn ' + (done ? 'ghost' : 'vi')} onClick={() => change((d) => { d.challenges[d0] = !d.challenges[d0]; })}>{done ? '✓ ' + t('undoDone') : t('imDone')}</button>
            {link && <a className="btn ghost" href={link}>{t('open')} <Arrow /></a>}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 21 }}>
          <div className="stat"><b style={{ fontSize: 72 }}><Roll value={st} /></b><span>{t('streak')} · {word(st, 'day')}</span></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 5 }}>
            {week.map((d) => { const s = dayStr(d); const act = p.days.includes(s); const ch = p.challenges[s];
              return <div key={s} style={{ padding: '10px 0', textAlign: 'center', borderRadius: 8, background: ch ? 'var(--lime)' : act ? 'rgba(var(--acr),.35)' : 'rgba(255,255,255,.05)', color: ch ? '#0b0b0c' : '#d4d4d8', outline: s === d0 ? '1px solid #fff' : 'none' }}>
                <span className="m">{dn(d)}</span>
              </div>; })}
          </div>
        </div>
      </section>
      <section className="bi" style={{ animationDelay: '450ms' }}>
        <div className="label">{t('badges')} · <Roll value={got} />/{b.length}</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 13 }}>
          {b.map(([n, d, ok]) => (
            <div key={n.en} className="card" style={{ display: 'flex', gap: 13, alignItems: 'center', opacity: ok ? 1 : 0.45 }}>
              <span className={'chk' + (ok ? ' on' : '')}>{ok && <Check />}</span>
              <span><span style={{ display: 'block', fontWeight: 600 }}>{L(n)}</span><span className="m mute">{L(d)}</span></span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

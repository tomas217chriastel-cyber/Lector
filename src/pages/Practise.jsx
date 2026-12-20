import { useEffect, useMemo, useState } from 'react';
import { pick, appName, challengeOf } from '../data/index.js';
import { forGoals } from '../data/goals.js';
import { HOT } from '../data/hot.js';
import { ProgramArt } from '../components/Art.jsx';
import { useProgress, useApp, useGoals, today, streak } from '../lib/store.jsx';
import { PASS, exerciseDone } from '../lib/levels.js';
import { askClaudeJSON, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import { t, L, word, getLang } from '../lib/i18n.jsx';
import { PageHead, Arrow, Spark, Roll, AppTag, Check } from '../components/ui.jsx';
import { GoalChip, GoalPicker } from '../components/Goals.jsx';

const TYPES = ['all', 'test', 'exercise', 'challenge', 'quiz'];
const TYPE_KEY = { test: 'tests', exercise: 'exercises', challenge: 'challenges', quiz: 'quiz' };

// Tests, exercises, challenges and the trend quiz in one list, with a type filter.
export default function Practise() {
  const { p, change } = useProgress();
  const [app] = useApp();
  const [goals] = useGoals();
  const [type, setType] = useState(() => sessionStorage.getItem('lector-ptype') || 'all');
  const [picker, setPicker] = useState(false);
  useEffect(() => { sessionStorage.setItem('lector-ptype', type); }, [type]);

  const items = useMemo(() => {
    const tests = pick(app, 'tests').map((x) => ({ ...x, kind: 'test' }));
    const ex = pick(app, 'exercises').map((x) => ({ ...x, kind: 'exercise' }));
    const ch = pick(app, 'challenges').map((x) => ({ ...x, kind: 'challenge' }));
    const hot = HOT.filter((q) => app === 'all' || q.app === app);
    const quiz = hot.length ? [{ id: 'hot', kind: 'quiz', _app: app === 'all' ? null : app, title: { en: 'Hot right now', sk: 'Práve frčí' }, n: hot.length }] : [];
    return [...tests, ...ex, ...ch, ...quiz];
  }, [app]);
  const shown = items.filter((x) => type === 'all' || x.kind === type);
  const { top, rest } = forGoals(shown, app === 'all' ? goals : { [app]: goals[app] || [] });

  const d0 = today();
  const daily = challengeOf(app, d0);
  const dailyDone = !!p.challenges[d0];
  const st = streak(p.days);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; });
  const ds = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const dn = (d) => d.toLocaleDateString(getLang() === 'sk' ? 'sk-SK' : 'en-GB', { weekday: 'narrow' });
  const dailyLink = daily && (daily.test ? '#test-' + daily.test : daily.lesson ? '#lesson-' + daily.lesson : null);

  return (
    <div className="page">
      <PageHead title={t('practise')} sub={t('practiseSub')} picker>
        <div className="learn-bar bi" style={{ animationDelay: '380ms' }}>
          <GoalChip app={app} onEdit={() => setPicker(true)} />
        </div>
      </PageHead>
      {daily && (
        <section className="card today-card bi" style={{ animationDelay: '320ms' }}>
          <ProgramArt app={daily._app || app} seed={d0.length + (daily.mins || 5)} className="today-art" />
          <div className="today-main">
            <span className="m vi">{app === 'all' && daily._app && <AppTag app={daily._app} />} {t('today')} · {daily.mins} min</span>
            <b className="h-s">{L(daily.t)}</b>
            <span className="mute">{L(daily.d)}</span>
          </div>
          <div className="today-side">
            <div className="week" aria-label={t('streak')}>
              {week.map((d) => { const s = ds(d); const on = p.days.includes(s); const ch = p.challenges[s];
                return <span key={s} className={'wd' + (ch ? ' ch' : on ? ' on' : '') + (s === d0 ? ' now' : '')}><i>{dn(d)}</i></span>; })}
            </div>
            <span className="m mute"><Roll value={st} /> {word(st, 'day')} · {t('streak')}</span>
            <div className="trow">
              <button className={'btn sm ' + (dailyDone ? 'ghost' : 'vi')} onClick={() => change((d) => { d.challenges[d0] = !d.challenges[d0]; })}>{dailyDone ? '✓ ' + t('undoDone') : t('imDone')}</button>
              {dailyLink && <a className="btn sm ghost" href={dailyLink}>{t('open')} <Arrow /></a>}
            </div>
          </div>
        </section>
      )}
      <div className="chips ptypes bi" role="group" aria-label={t('type')} style={{ animationDelay: '400ms' }}>
        {TYPES.map((k) => <button key={k} className="chip" aria-pressed={type === k} onClick={() => setType(k)}>{k === 'all' ? t('all') : t(TYPE_KEY[k])} <span className="mute">{k === 'all' ? items.length : items.filter((x) => x.kind === k).length}</span></button>)}
      </div>
      <div className="fib">
        <section className="list stag" key={app + type}>
          {rest.length > 0 && <div className="label list-h">{t('forYou')} · {top.length}</div>}
          {top.map((x, i) => <Item key={x.kind + x.id} x={x} i={i} app={app} />)}
          {rest.length > 0 && <div className="label list-h">{t('more')} · {rest.length}</div>}
          {rest.map((x, i) => <Item key={x.kind + x.id} x={x} i={top.length + i} app={app} />)}
          {!shown.length && <p className="mute">{t('nothingHere')}</p>}
        </section>
        <aside className="side-col">
          <Generator app={app} />
        </aside>
      </div>
      {picker && app !== 'all' && <GoalPicker app={app} onClose={() => setPicker(false)} />}
    </div>
  );
}

function Item({ x, i, app }) {
  const { p, change } = useProgress();
  const tag = app === 'all' && x._app ? <AppTag app={x._app} /> : null;
  const label = <span className={'m ptype t-' + x.kind}>{t('k1_' + x.kind)}</span>;
  if (x.kind === 'test') {
    const r = p.tests[x.id]; const ok = r && r.best >= PASS;
    return (
      <a href={'#test-' + x.id} className="row hover-row" style={{ '--i': i }}>
        {label}{tag}<span className="grow ttl slide">{L(x.title)}</span>
        <span className="m mute">{x.questions.length} {word(x.questions.length, 'question')}</span>
        <span className={'m state ' + (ok ? 'ok' : 'mute')}>{r ? (ok ? '✓ ' : '') + Math.round(r.best * 100) + ' %' : ''}</span>
      </a>
    );
  }
  if (x.kind === 'exercise') {
    const done = exerciseDone(p, x); const st = p.exercises[x.id] && p.exercises[x.id].status;
    return (
      <a href={'#exercise-' + x.id} className="row hover-row" style={{ '--i': i }}>
        {label}{tag}<span className="grow ttl slide">{L(x.title)}</span>
        <span className="m mute">{x.mins} min</span>
        <span className={'m state ' + (done ? 'ok' : st === 'sent' ? 'vi' : 'mute')}>{done ? '✓' : st === 'sent' ? t('sent') : ''}</span>
      </a>
    );
  }
  if (x.kind === 'quiz') {
    return (
      <a href="#quiz" className="row hover-row" style={{ '--i': i }}>
        {label}{tag}<span className="grow ttl slide">{L(x.title)}</span>
        <span className="m mute">{x.n} {word(x.n, 'question')}</span><span className="m state mute" />
      </a>
    );
  }
  const done = !!(p.chDone || {})[x.id];
  const link = x.test ? '#test-' + x.test : x.lesson ? '#lesson-' + x.lesson : null;
  return (
    <div className="row ch-row" style={{ '--i': i }}>
      {label}{tag}
      <span className="grow ttl"><span>{L(x.t)}</span><span className="m mute ch-d">{L(x.d)}</span></span>
      <span className="m mute">{x.mins} min</span>
      {link && <a className="btn icon sm ghost" href={link} aria-label={t('open')}><Arrow /></a>}
      <button className={'chk' + (done ? ' on' : '')} aria-pressed={done} aria-label={t('imDone')} onClick={() => change((d) => { d.chDone = { ...(d.chDone || {}), [x.id]: !done }; })}>{done && <Check />}</button>
    </div>
  );
}

// A fresh test written by Claude about any lesson.
function Generator({ app }) {
  const { p, change } = useProgress();
  const lessons = pick(app, 'lessons');
  const [canAsk, setCanAsk] = useState(null);
  const [topic, setTopic] = useState(lessons[0].id);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => { claudeAvailable().then(setCanAsk); }, []);
  useEffect(() => { setTopic(pick(app, 'lessons')[0].id); }, [app]);
  const generate = async () => {
    setBusy(true); setErr('');
    const l = lessons.find((x) => x.id === topic) || lessons[0];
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
    <div className="card gen-card">
      <span className="m vi"><Spark size={14} /> {t('genTitle')}</span>
      {canAsk === false ? (
        <><p className="mute">{t('genNeedsKey')}</p><a className="btn sm ghost" href="#settings">{t('mentorOffB')} <Arrow /></a></>
      ) : (
        <>
          <select className="input" aria-label={t('lessons')} value={topic} onChange={(e) => setTopic(e.target.value)}>
            {lessons.map((l) => <option key={l.id} value={l.id}>{app === 'all' ? l._app.toUpperCase() + ' · ' : ''}{L(l.title)}</option>)}
          </select>
          <button className="btn vi" disabled={busy || !canAsk} onClick={generate}>{busy ? t('generating') : t('generate')}</button>
          {err && <span className="coral" role="alert">{err}</span>}
          {p.gen && (app === 'all' || p.gen.app === app) && <a className="btn ghost sm" href="#test-claude">{t('lastGen')} <Arrow /></a>}
        </>
      )}
    </div>
  );
}

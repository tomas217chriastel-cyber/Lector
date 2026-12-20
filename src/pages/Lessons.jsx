import { pick } from '../data/index.js';
import { forGoals } from '../data/goals.js';
import { useProgress, useApp, useGoals } from '../lib/store.jsx';
import { lessonDone } from '../lib/levels.js';
import { learnTabs } from '../lib/sections.js';
import { t, L, word } from '../lib/i18n.jsx';
import { PageHead, Arrow, Roll, AppTag, pad } from '../components/ui.jsx';
import { GoalPicker, GoalChip, useFirstGoals } from '../components/Goals.jsx';
import { ProgramArt } from '../components/Art.jsx';
import Icon from '../components/Icon.jsx';
import { dailyPlan } from '../lib/path.js';

function LessonRow({ l, i, n, app, p }) {
  const d = lessonDone(p, l);
  const st = p.lessons[l.id];
  const part = st && st.steps ? st.steps.filter(Boolean).length : 0;
  return (
    <a href={'#lesson-' + l.id} className="row hover-row" style={{ '--i': i }}>
      <span className="m mute num">{pad(n)}</span>
      {app === 'all' && <AppTag app={l._app} />}
      <span className="grow ttl slide">{L(l.title)}</span>
      <span className="m mute">{l.mins} min</span>
      <span className={'m state ' + (d ? 'ok' : 'mute')}>{d ? '✓' : part ? part + '/' + l.steps.length : ''}</span>
    </a>
  );
}

export default function Lessons({ page }) {
  const { p } = useProgress();
  const [app] = useApp();
  const [goals] = useGoals();
  const [picker, setPicker] = useFirstGoals(app);
  const all = pick(app, 'lessons');
  const { top, rest } = forGoals(all, app === 'all' ? goals : { [app]: goals[app] || [] });
  const list = [...top, ...rest];
  const done = all.filter((l) => lessonDone(p, l)).length;
  const next = list.find((l) => !lessonDone(p, l)) || list[0];
  const mins = all.reduce((a, l) => a + l.mins, 0);
  return (
    <div className="page">
      <PageHead title={t('learn')} sub={t('learnSub')} tabs={learnTabs(page)} picker>
        <div className="learn-bar bi" style={{ animationDelay: '380ms' }}>
          <GoalChip app={app} onEdit={() => setPicker(true)} />
          <a className="chip" href="#shortcuts"><Icon name="key" size={15} /> {t('cheatSheet')}</a>
        </div>
      </PageHead>
      <div className="fib">
        <section className="list stag" key={app + top.length}>
          {rest.length > 0 && <div className="label list-h">{t('forYou')} · {top.length}</div>}
          {top.map((l, i) => <LessonRow key={l.id} l={l} i={i} n={i + 1} app={app} p={p} />)}
          {rest.length > 0 && <div className="label list-h">{t('moreLessons')} · {rest.length}</div>}
          {rest.map((l, i) => <LessonRow key={l.id} l={l} i={top.length + i} n={top.length + i + 1} app={app} p={p} />)}
        </section>
        <aside className="card side">
          <ProgramArt app={(next && next._app) || app} seed={next ? next.id.length * 7 + all.length : 3} className="side-art" />
          <Ring value={all.length ? done / all.length : 0} />
          <div className="stats">
            <div className="stat"><b><Roll value={done} /><span className="mute small">/{all.length}</span></b><span>{word(done, 'lesson')} · {t('done').toLowerCase()}</span></div>
            <div className="stat"><b><Roll value={mins} /></b><span>min</span></div>
          </div>
          {next && <a className="btn vi" href={'#lesson-' + next.id}>{done ? t('continue') : t('start')} <Arrow /></a>}
          <Plan p={p} app={app} />
        </aside>
      </div>
      {picker && app !== 'all' && <GoalPicker app={app} onClose={() => setPicker(false)} />}
    </div>
  );
}

// Today's plan: next lesson for your goals, its test or exercise, due shortcut reviews.
function Plan({ p, app }) {
  const plan = dailyPlan(p, app);
  if (!plan.length) return null;
  return (
    <div className="plan">
      <div className="label">{t('todayPlan')}</div>
      {plan.map((x, i) => (
        <a key={i} className="plan-row" href={x.href}>
          <span className={'m ptype t-' + x.kind}>{t('k1_' + x.kind)}</span>
          <span className="grow">{x.kind === 'review' ? x.n + ' ' + t('reviewsDue') : L(x.title)}</span>
          <Arrow />
        </a>
      ))}
    </div>
  );
}

// Progress ring that draws itself in (L11).
export function Ring({ value, size = 89 }) {
  const r = size / 2 - 5, c = 2 * Math.PI * r;
  return (
    <svg className="ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={Math.round(value * 100) + ' %'}>
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-bg" />
      <circle cx={size / 2} cy={size / 2} r={r} className="ring-fg" style={{ strokeDasharray: c, '--off': c * (1 - value), '--c': c }} />
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle">{Math.round(value * 100)}%</text>
    </svg>
  );
}

import { useEffect, useState } from 'react';
import { GOALS } from '../data/goals.js';
import { appName } from '../data/index.js';
import { useGoals, useProgress } from '../lib/store.jsx';
import { t, L } from '../lib/i18n.jsx';
import { Check, Portal } from './ui.jsx';
import Icon from './Icon.jsx';

// "What do you want to make?" Asked once per program, changeable from the goals chip.
export function GoalPicker({ app, onClose }) {
  const [goals, setGoals] = useGoals();
  const [sel, setSel] = useState(goals[app] || []);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') { if (!goals[app]) setGoals(app, []); onClose(); } };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [app, goals, setGoals, onClose]);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const save = (list) => { setGoals(app, list); onClose(); };
  return (
    <Portal>
    <div className="dlg-wrap">
      <section className="dlg pill-glass goal-dlg" role="dialog" aria-modal="true" aria-labelledby="goal-t" data-app={app}>
        <header className="dlg-h">
          <i className="pdot" data-app={app} aria-hidden="true" />
          <div><b id="goal-t">{t('goalQ').replace('{app}', appName(app))}</b><span className="m mute">{t('goalHint')}</span></div>
          <button className="btn icon sm" onClick={() => save(goals[app] || sel)} aria-label={t('close')}><Icon name="close" size={16} /></button>
        </header>
        <div className="goal-grid stag">
          {GOALS[app].map((g, i) => {
            const on = sel.includes(g.id);
            return (
              <button key={g.id} className={'goal card' + (on ? ' on' : '')} aria-pressed={on} onClick={() => toggle(g.id)} style={{ '--i': i }}>
                <span className="goal-ic" aria-hidden="true">{g.icon}</span>
                <span className="goal-tx"><b>{L(g.t)}</b><span className="mute">{L(g.d)}</span></span>
                <span className={'chk' + (on ? ' on' : '')} aria-hidden="true">{on && <Check />}</span>
              </button>
            );
          })}
        </div>
        <footer className="trow goal-f">
          <button className="btn ghost sm" onClick={() => save([])}>{t('goalAll')}</button>
          <button className="btn vi" disabled={!sel.length} onClick={() => save(sel)}>{t('goalSave')}</button>
        </footer>
      </section>
    </div>
    </Portal>
  );
}

// Chip under the page head: "For you: Motion graphics, VFX · Change"
export function GoalChip({ app, onEdit }) {
  const [goals] = useGoals();
  if (app === 'all') return null;
  const mine = (goals[app] || []).map((id) => GOALS[app].find((g) => g.id === id)).filter(Boolean);
  return (
    <button className="chip goal-chip" onClick={onEdit}>
      <span className="m vi">{t('forYou')}</span>
      <span>{mine.length ? mine.map((g) => L(g.t)).join(', ') : t('goalEverything')}</span>
      <span className="mute">· {t('change')}</span>
    </button>
  );
}

// Open the picker the first time a program is chosen.
export function useFirstGoals(app) {
  const [goals] = useGoals();
  const { status } = useProgress();
  const [open, setOpen] = useState(false);
  useEffect(() => { if (status === 'ready' && app !== 'all' && goals[app] === undefined) { const id = setTimeout(() => setOpen(true), 450); return () => clearTimeout(id); } return undefined; }, [app, goals, status]);
  return [open, setOpen];
}

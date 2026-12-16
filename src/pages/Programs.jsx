import { content } from '../data/index.js';
import { useApp, useProgress } from '../lib/store.jsx';
import { appStats } from '../lib/levels.js';
import { t, L, word } from '../lib/i18n.jsx';
import { PageHead, AppCarousel, Roll, Arrow } from '../components/ui.jsx';

// Pick a program; entering it switches the bottom navigation to that program's sections.
export default function Programs() {
  const [app] = useApp();
  const { p } = useProgress();
  const c = content(app);
  const s = appStats(p, app).c;
  const rows = [['lessons', s.lessons, 'lesson'], ['shortcuts', s.keys, 'shortcut'], ['tests', s.tests, 'test'], ['exercises', s.exercises, 'exercise']];
  return (
    <div className="page" style={{ maxWidth: 1000 }}>
      <PageHead title={t('programs')} />
      <div className="bi big-car" style={{ animationDelay: '250ms' }}><AppCarousel enter /></div>
      <div key={app} className="stats bi" style={{ animationDelay: '350ms', justifyContent: 'center' }}>
        {rows.map(([k, [d, n], noun]) => (
          <a key={k} href={'#' + k} className="stat" style={{ textDecoration: 'none' }}>
            <b><Roll value={d} /><span className="mute" style={{ fontSize: 21 }}>/{n}</span></b><span>{word(n, noun)}</span>
          </a>
        ))}
      </div>
      <a key={'go' + app} className="btn vi bi" href="#lessons" style={{ alignSelf: 'center', animationDelay: '450ms' }}>{t('open')} · {L(c.lessons[0].title)} <Arrow /></a>
    </div>
  );
}

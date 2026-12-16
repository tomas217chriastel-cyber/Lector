import { NotFound } from './components/fx.jsx';
import { useEffect, useRef, useState } from 'react';
import { ProgressProvider, useProgress, useApp } from './lib/store.jsx';
import { LangRoot } from './lib/i18n.jsx';
import { useRoute } from './lib/router.js';
import { Header, Nav, Effects } from './components/Chrome.jsx';
import Home from './pages/Home.jsx';
import Programs from './pages/Programs.jsx';
import Lessons from './pages/Lessons.jsx';
import Lesson from './pages/Lesson.jsx';
import Shortcuts from './pages/Shortcuts.jsx';
import Tests from './pages/Tests.jsx';
import Test from './pages/Test.jsx';
import Exercises from './pages/Exercises.jsx';
import Exercise from './pages/Exercise.jsx';
import Mentor from './pages/Mentor.jsx';
import Library from './pages/Library.jsx';
import Sync from './pages/Sync.jsx';
import Challenges from './pages/Challenges.jsx';
import Settings from './pages/Settings.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { effectiveFx, onFxChange } from './lib/fx.js';
import { fire } from './lib/ditherfx.js';

const PAGES = {
  home: Home, programs: Programs, lessons: Lessons, lesson: Lesson, shortcuts: Shortcuts, tests: Tests, test: Test,
  exercises: Exercises, exercise: Exercise, mentor: Mentor, library: Library, challenges: Challenges, settings: Settings, sync: Sync
};

export default function App() {
  const r = useRoute();
  const Page = PAGES[r.page] || NotFound;
  const key = r.page + (r.id || '');
  return (
    <ProgressProvider>
      <LangRoot>
        <Root />
        <Header />
        <main key={key}><ErrorBoundary><Page id={r.id} /></ErrorBoundary></main>
        <Nav page={r.page} />
        <Effects routeKey={key} />
      </LangRoot>
    </ProgressProvider>
  );
}

// Puts the effect level and the program on <html> so CSS (accent colour) and the homepage loop can read them.
function Root() {
  const { p } = useProgress();
  const [app] = useApp();
  const [, bump] = useState(0);
  useEffect(() => onFxChange(() => bump((n) => n + 1)), []);
  const fx = effectiveFx(p.fx);
  useEffect(() => { const d = document.documentElement.dataset; d.fx = fx; d.fxset = p.fx && p.fx !== 'auto' ? '1' : ''; }, [fx, p.fx]);
  const first = useRef(true);
  useEffect(() => {
    document.documentElement.dataset.app = app;
    if (first.current) { first.current = false; return; }
    // New program: its accent floods out from the active carousel card (or the screen centre).
    const card = document.querySelector('.car-card.on');
    const r = card ? card.getBoundingClientRect() : null;
    fire('flood', { x: r ? r.left + r.width / 2 : window.innerWidth / 2, y: r ? r.top + r.height / 2 : window.innerHeight / 2, dur: 1100 });
  }, [app]);
  return null;
}

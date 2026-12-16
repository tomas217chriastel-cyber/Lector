import { ProgressProvider } from './lib/store.jsx';
import { useRoute } from './lib/router.js';
import { Header, Nav, Effects } from './components/Chrome.jsx';
import Home from './pages/Home.jsx';
import Lessons from './pages/Lessons.jsx';
import Lesson from './pages/Lesson.jsx';
import Shortcuts from './pages/Shortcuts.jsx';
import Tests from './pages/Tests.jsx';
import Test from './pages/Test.jsx';
import Exercises from './pages/Exercises.jsx';
import Exercise from './pages/Exercise.jsx';
import Mentor from './pages/Mentor.jsx';
import Library from './pages/Library.jsx';
import Challenges from './pages/Challenges.jsx';
import Settings from './pages/Settings.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import { useEffect, useState } from 'react';
import { useProgress } from './lib/store.jsx';
import { effectiveFx, onFxChange } from './lib/fx.js';

const PAGES = {
  domov: Home, lekcie: Lessons, lekcia: Lesson, skratky: Shortcuts, testy: Tests, test: Test,
  cvicenia: Exercises, cvicenie: Exercise, mentor: Mentor, kniznica: Library, vyzvy: Challenges, nastavenia: Settings
};

export default function App() {
  const r = useRoute();
  const Page = PAGES[r.page] || Home;
  const key = r.page + (r.id || '');
  return (
    <ProgressProvider>
      <Header />
      <FxRoot />
      <main key={key}><ErrorBoundary><Page id={r.id} /></ErrorBoundary></main>
      <Nav page={r.page} />
      <Effects routeKey={key} />
    </ProgressProvider>
  );
}

// Puts the effect level on <html data-fx> so CSS and the homepage loop can read it.
function FxRoot() {
  const { p } = useProgress();
  const [, bump] = useState(0);
  useEffect(() => onFxChange(() => bump((n) => n + 1)), []);
  const fx = effectiveFx(p.fx);
  useEffect(() => { document.documentElement.dataset.fx = fx; document.documentElement.dataset.fxset = p.fx && p.fx !== 'auto' ? '1' : ''; }, [fx, p.fx]);
  return null;
}

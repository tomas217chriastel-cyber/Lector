import { NotFound } from './components/fx.jsx';
import { useEffect } from 'react';
import { ProgressProvider, useApp } from './lib/store.jsx';
import { PlayerProvider } from './lib/player.jsx';
import { LangRoot } from './lib/i18n.jsx';
import { useRoute } from './lib/router.js';
import { Header, Nav, useSpotlight } from './components/Chrome.jsx';
import PlayerBar from './components/PlayerBar.jsx';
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
import Sync from './pages/Sync.jsx';
import Challenges from './pages/Challenges.jsx';
import Quiz from './pages/Quiz.jsx';
import ToolsPage from './pages/ToolsPage.jsx';
import Settings from './pages/Settings.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

const PAGES = {
  home: Home, learn: Lessons, lessons: Lessons, lesson: Lesson, shortcuts: Shortcuts, mentor: Mentor,
  practise: Tests, tests: Tests, test: Test, exercises: Exercises, exercise: Exercise, challenges: Challenges, quiz: Quiz,
  tools: ToolsPage, library: Library, settings: Settings, sync: Sync, programs: Lessons
};

export default function App() {
  const r = useRoute();
  const Page = PAGES[r.page] || NotFound;
  const key = r.page + (r.id || '');
  return (
    <ProgressProvider>
      <LangRoot>
        <PlayerProvider>
          <Root page={r.page} />
          <Header />
          <main key={key} className={'pg pg-' + r.page}><ErrorBoundary><Page id={r.id} page={r.page} /></ErrorBoundary></main>
          <PlayerBar />
          <Nav page={r.page} />
        </PlayerProvider>
      </LangRoot>
    </ProgressProvider>
  );
}

// The chosen program sets the accent colour on <html>; CSS morphs between them (L15).
function Root({ page }) {
  const [app] = useApp();
  useSpotlight();
  useEffect(() => { document.documentElement.dataset.app = app; }, [app]);
  useEffect(() => { document.documentElement.dataset.route = page; }, [page]);
  return null;
}

import '../components/Tools.jsx';
import { toolById } from '../lib/toolSlots.js';
import { t } from '../lib/i18n.jsx';
import { PageHead } from '../components/ui.jsx';

// The "hot right now" quiz as its own Practise tab.
export default function Quiz() {
  const Hot = toolById('hot').C;
  return (
    <div className="page">
      <PageHead title={t('hot')} sub={t('hotSub')} back={['#practise', t('practise')]} picker />
      <section className="card quiz-card bi" style={{ animationDelay: '360ms' }}>
        <div className="label">{t('hot')}</div>
        <Hot />
      </section>
    </div>
  );
}

import { TOOLS } from '../components/Tools.jsx';
import { practiseTabs } from '../lib/sections.js';
import { t } from '../lib/i18n.jsx';
import { PageHead } from '../components/ui.jsx';

// The "hot right now" quiz as its own Practise tab.
export default function Quiz({ page }) {
  const Hot = TOOLS.find((x) => x.id === 'hot').C;
  return (
    <div className="page">
      <PageHead title={t('practise')} sub={t('practiseSub')} tabs={practiseTabs(page)} picker />
      <section className="card quiz-card bi" style={{ animationDelay: '360ms' }}>
        <div className="label">{t('hot')}</div>
        <Hot />
      </section>
    </div>
  );
}

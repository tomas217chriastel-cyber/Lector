import { useEffect, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import Icon from '../Icon.jsx';

// Two ways out: a folder for hosting (zip) or one self-contained file.
// After the folder download it shows how to get a free link.
export default function ExportDialog({ onClose, onFolder, onFile, busy, done }) {
  const [step, setStep] = useState(done ? 'guide' : 'pick');
  useEffect(() => { if (done) setStep('guide'); }, [done]);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true); }, [onClose]);
  return (
    <div className="dlg-wrap pe-expw" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="dlg pill-glass pe-exp" role="dialog" aria-modal="true" aria-labelledby="pe-exp-t">
        <header className="dlg-h">
          <div><b id="pe-exp-t">{step === 'guide' ? t('peGuideT') : t('peExport')}</b></div>
          <button className="btn icon sm" onClick={onClose} aria-label={t('close')}><Icon name="close" size={16} /></button>
        </header>
        <div className="dlg-b">
          {step === 'pick' ? (
            <div className="pe-expo">
              <button className="pe-expc rec" onClick={onFolder} disabled={!!busy}>
                <i>{t('peRecommended')}</i>
                <b>{busy === 'zip' ? t('saving') + '…' : t('peExpFolder')}</b>
                <span>{t('peExpFolderD')}</span>
              </button>
              <button className="pe-expc" onClick={onFile} disabled={!!busy}>
                <b>{busy === 'html' ? t('saving') + '…' : t('peExpFile')}</b>
                <span>{t('peExpFileD')}</span>
              </button>
            </div>
          ) : (
            <>
              <ol className="pe-steps">
                <li><b>{t('peG1T')}</b><span>{t('peG1')}</span></li>
                <li><b>{t('peG2T')}</b><span>{t('peG2a')} <a href="https://app.netlify.com/drop" target="_blank" rel="noopener noreferrer">app.netlify.com/drop</a> {t('peG2b')}</span></li>
                <li><b>{t('peG3T')}</b><span>{t('peG3')}</span></li>
              </ol>
              <p className="pe-hint">{t('peGUpdate')}</p>
              <p className="pe-hint">{t('peGOther')}</p>
              <div className="trow"><button className="btn sm ghost" onClick={() => setStep('pick')}>{t('peExportAgain')}</button><button className="btn sm vi" onClick={onClose}>{t('peDone')}</button></div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

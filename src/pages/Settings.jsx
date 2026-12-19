import { useState } from 'react';
import { useProgress, useOS } from '../lib/store.jsx';
import { t, useLang } from '../lib/i18n.jsx';
import { PageHead, Check } from '../components/ui.jsx';

function Option({ on, title, desc, onClick }) {
  return (
    <button className="crow" aria-pressed={on} onClick={onClick} style={{ width: '100%', padding: '13px 0' }}>
      <span className={'chk' + (on ? ' on' : '')}>{on && <Check />}</span>
      <span><span style={{ display: 'block', fontWeight: 600 }}>{title}</span>{desc && <span className="m mute">{desc}</span>}</span>
    </button>
  );
}

export default function Settings() {
  const { reset, where } = useProgress();
  const [os, setOS] = useOS();
  const [lang, setLang] = useLang();
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <PageHead title={t('settings')} sub={where === 'account' ? t('savedAccount') : t('savedBrowser')} />
      <div className="fib even bi" style={{ animationDelay: '360ms' }}>
        <section><div className="label">{t('language')}</div>
          <Option on={lang === 'en'} title="English" onClick={() => setLang('en')} />
          <Option on={lang === 'sk'} title="Slovenčina" onClick={() => setLang('sk')} />
        </section>
        <section><div className="label">{t('system')}</div>
          <Option on={os !== 'mac'} title="Windows" desc="Ctrl, Alt, Shift" onClick={() => setOS('win')} />
          <Option on={os === 'mac'} title="Mac" desc="Cmd, Opt, Shift" onClick={() => setOS('mac')} />
        </section>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 13, alignItems: 'flex-start' }}><div className="label">{t('progress')}</div>
          <p className="mute">{t('resetInfo')}</p>
          {!ask && !done && <button className="btn ghost" onClick={() => setAsk(true)}>{t('reset')}</button>}
          {ask && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }} role="alert">
              <span className="coral">{t('sure')}</span>
              <button className="btn sm" style={{ background: 'var(--coral)', color: '#0b0b0c', borderColor: 'transparent' }} onClick={() => { reset(); setAsk(false); setDone(true); }}>{t('yes')}</button>
              <button className="btn sm ghost" onClick={() => setAsk(false)}>{t('cancel')}</button>
            </div>
          )}
          {done && <span className="lime" role="status">{t('resetDone')}</span>}
        </section>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useProgress, useOS } from '../lib/store.jsx';
import { effectiveFx } from '../lib/fx.js';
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
  const { p, change, reset, where } = useProgress();
  const [os, setOS] = useOS();
  const [lang, setLang] = useLang();
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  const fx = p.fx || 'auto';
  const FX = [['auto', t('fxAuto')], ['full', t('fxFull')], ['lite', t('fxLite')], ['off', t('fxOff')]];
  return (
    <div className="page" style={{ maxWidth: 880 }}>
      <PageHead title={t('settings')} sub={where === 'account' ? t('savedAccount') : t('savedBrowser')} />
      <div className="split even bi" style={{ animationDelay: '350ms' }}>
        <section><div className="label">{t('language')}</div>
          <Option on={lang === 'en'} title="English" onClick={() => setLang('en')} />
          <Option on={lang === 'sk'} title="Slovenčina" onClick={() => setLang('sk')} />
        </section>
        <section><div className="label">{t('system')}</div>
          <Option on={os !== 'mac'} title="Windows" desc="Ctrl, Alt, Shift" onClick={() => setOS('win')} />
          <Option on={os === 'mac'} title="Mac" desc="Cmd, Opt, Shift" onClick={() => setOS('mac')} />
        </section>
        <section><div className="label">{t('effects')} · {t('now')}: {FX.find((f) => f[0] === effectiveFx(fx))[1]}</div>
          {FX.map(([id, name]) => <Option key={id} on={fx === id} title={name} onClick={() => change((x) => { x.fx = id; })} />)}
        </section>
        <section style={{ display: 'flex', flexDirection: 'column', gap: 13, alignItems: 'flex-start' }}><div className="label">{t('progress')}</div>
          <p className="mute">{t('resetInfo')}</p>
          {!ask && !done && <button className="btn ghost" onClick={() => setAsk(true)}>{t('reset')}</button>}
          {ask && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }} role="alert">
              <span className="coral">{t('sure')}</span>
              <button className="btn sm" style={{ background: 'var(--coral)', color: '#0b0b0c' }} onClick={() => { reset(); setAsk(false); setDone(true); }}>{t('yes')}</button>
              <button className="btn sm ghost" onClick={() => setAsk(false)}>{t('cancel')}</button>
            </div>
          )}
          {done && <span className="lime" role="status">{t('resetDone')}</span>}
        </section>
      </div>
    </div>
  );
}

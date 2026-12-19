import { useEffect, useRef, useState } from 'react';
import { useProgress, useOS } from '../lib/store.jsx';
import { t, useLang } from '../lib/i18n.jsx';
import { useTheme } from '../lib/theme.js';
import { ownKey, setOwnKey, testOwnKey, claudeErrorText } from '../lib/platform.js';
import { PageHead } from '../components/ui.jsx';
import { SyncPanel } from './Sync.jsx';

// One segmented control in the nav glass.
function Seg({ value, onChange, items, label }) {
  return (
    <div className="seg2" role="group" aria-label={label}>
      {items.map(([v, name]) => <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{name}</button>)}
    </div>
  );
}

function Row({ title, desc, children }) {
  return (
    <div className="set-row">
      <div><b>{title}</b>{desc && <span className="mute">{desc}</span>}</div>
      <div className="set-ctl">{children}</div>
    </div>
  );
}

// The mentor uses the person's own Anthropic API key, kept only in this browser.
function MentorKey() {
  const [has, setHas] = useState(() => !!ownKey());
  const [v, setV] = useState('');
  const [state, setState] = useState(''); // '' | checking | ok | error text
  const save = async () => {
    const k = v.trim(); if (!k) return;
    setOwnKey(k); setHas(true); setV(''); setState('checking');
    try { await testOwnKey(); setState('ok'); } catch (e) { setState(claudeErrorText(e)); }
  };
  return (
    <div className="set-key">
      <p className="mute">{t('keyInfo')}</p>
      {has ? (
        <div className="trow">
          <span className={'m ' + (state === 'ok' ? 'ok' : state && state !== 'checking' ? 'coral' : 'mute')} role="status">
            {state === 'checking' ? t('keyChecking') : state === 'ok' ? '✓ ' + t('keyOk') : state || '✓ ' + t('keySaved')}
          </span>
          <button className="btn sm ghost" onClick={async () => { setState('checking'); try { await testOwnKey(); setState('ok'); } catch (e) { setState(claudeErrorText(e)); } }}>{t('keyTest')}</button>
          <button className="btn sm ghost" onClick={() => { setOwnKey(''); setHas(false); setState(''); }}>{t('keyRemove')}</button>
        </div>
      ) : (
        <form className="ktype" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <input className="input" type="password" value={v} onChange={(e) => setV(e.target.value)} placeholder="sk-ant-…" aria-label={t('keyLabel')} autoComplete="off" spellCheck="false" />
          <button className="btn sm vi" disabled={!v.trim()}>{t('save')}</button>
        </form>
      )}
      <a className="m vi" href="https://platform.claude.com/settings/keys" target="_blank" rel="noreferrer">{t('keyGet')} ↗</a>
    </div>
  );
}

export default function Settings({ id, page }) {
  const { reset, where } = useProgress();
  const [os, setOS] = useOS();
  const [lang, setLang] = useLang();
  const [theme, setTheme] = useTheme();
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  const syncRef = useRef(null);
  useEffect(() => { if (page === 'sync' && syncRef.current) syncRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, [page]);
  return (
    <div className="page settings" style={{ maxWidth: 960 }}>
      <PageHead title={t('settings')} sub={where === 'multiflow' ? t('savedMultiflow') : where === 'account' ? t('savedAccount') : t('savedBrowser')} />
      <section className="card set-card bi" style={{ animationDelay: '300ms' }}>
        <div className="label">{t('appearance')}</div>
        <Row title={t('theme')} desc={t('themeInfo')}>
          <Seg value={theme} onChange={setTheme} label={t('theme')} items={[['system', t('themeSystem')], ['light', t('themeLight')], ['dark', t('themeDark')]]} />
        </Row>
        <Row title={t('language')}>
          <Seg value={lang} onChange={setLang} label={t('language')} items={[['en', 'English'], ['sk', 'Slovenčina']]} />
        </Row>
        <Row title={t('system')} desc={t('systemInfo')}>
          <Seg value={os === 'mac' ? 'mac' : 'win'} onChange={setOS} label={t('system')} items={[['win', 'Windows'], ['mac', 'Mac']]} />
        </Row>
      </section>
      <section className="card set-card bi" style={{ animationDelay: '380ms' }}>
        <div className="label">{t('mentor')}</div>
        <MentorKey />
      </section>
      <section className="set-sync bi" ref={syncRef} style={{ animationDelay: '460ms' }}>
        <div className="label">{t('syncTitle')}</div>
        <p className="mute" style={{ marginBottom: 13 }}>{t('syncSub')}</p>
        <SyncPanel id={page === 'sync' ? id : null} />
      </section>
      <section className="card set-card bi" style={{ animationDelay: '540ms' }}>
        <div className="label">{t('progress')}</div>
        <Row title={t('reset')} desc={t('resetInfo')}>
          {!ask && !done && <button className="btn sm ghost" onClick={() => setAsk(true)}>{t('reset')}</button>}
          {ask && (
            <div className="trow" role="alert">
              <span className="coral">{t('sure')}</span>
              <button className="btn sm" style={{ background: 'var(--coral)', color: '#fff', borderColor: 'transparent' }} onClick={() => { reset(); setAsk(false); setDone(true); }}>{t('yes')}</button>
              <button className="btn sm ghost" onClick={() => setAsk(false)}>{t('cancel')}</button>
            </div>
          )}
          {done && <span className="lime" role="status">{t('resetDone')}</span>}
        </Row>
      </section>
    </div>
  );
}

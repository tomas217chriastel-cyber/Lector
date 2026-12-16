import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { t } from '../lib/i18n.jsx';
import { useProgress } from '../lib/store.jsx';
import { packProgress, unpackProgress, syncLink, mergeProgress, makeBackup, readBackup } from '../lib/sync.js';
import { PageHead, Upload } from '../components/ui.jsx';

const QR_MAX = 2200; // a link longer than this makes a QR code too dense to scan

// Move progress between PC and phone without an account.
export default function Sync({ id }) {
  const { p, change, status } = useProgress();
  const [link, setLink] = useState('');
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [paste, setPaste] = useState('');
  const [incoming, setIncoming] = useState(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Our own link for the other device
  useEffect(() => {
    if (status !== 'ready') return;
    let alive = true;
    packProgress(p).then(async (code) => {
      const l = syncLink(code);
      if (!alive) return;
      setLink(l);
      setQr(l.length <= QR_MAX ? await QRCode.toString(l, { type: 'svg', margin: 1, errorCorrectionLevel: 'L', color: { dark: '#0b0b0c', light: '#f4f4f5' } }) : '');
    });
    return () => { alive = false; };
  }, [p, status]);

  // Opened from a sync link
  useEffect(() => {
    if (!id) return;
    unpackProgress(id).then(setIncoming).catch(() => setMsg(t('syncBad')));
  }, [id]);

  const apply = (mode) => {
    const inc = incoming;
    change((d) => {
      const next = mode === 'replace' ? { ...d, ...inc } : mergeProgress(d, inc);
      Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, next);
    });
    setIncoming(null); setMsg(mode === 'replace' ? t('syncReplaced') : t('syncMerged'));
    history.replaceState(null, '', '#sync');
  };
  const tryPaste = async () => {
    try { setIncoming(await unpackProgress(paste)); setMsg(''); } catch { setMsg(t('syncBad')); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* blocked */ } };
  const share = () => navigator.share && navigator.share({ title: 'Lector', text: t('syncShareText'), url: link }).catch(() => {});
  const mail = 'mailto:?subject=' + encodeURIComponent(t('syncMailSubj')) + '&body=' + encodeURIComponent(t('syncShareText') + '\n\n' + link);

  const backup = async () => {
    setBusy(true);
    try {
      const b = await makeBackup(p), a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'lector-backup-' + new Date().toISOString().slice(0, 10) + '.lector.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } finally { setBusy(false); }
  };
  const restore = async (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    setBusy(true);
    try {
      const r = await readBackup(f);
      change((d) => { const next = mergeProgress(d, r.progress); Object.keys(d).forEach((k) => delete d[k]); Object.assign(d, next); });
      setMsg(t('syncRestored').replace('{n}', r.added));
    } catch { setMsg(t('syncBad')); } finally { setBusy(false); }
  };

  const n = (o) => Object.keys(o || {}).length;
  return (
    <div className="page">
      <PageHead title={t('syncTitle')} sub={t('syncSub')} />
      {msg && <p className="sync-msg bi" role="status">{msg}</p>}
      {incoming && (
        <section className="card sync-in bi" role="dialog" aria-label={t('syncFound')}>
          <b>{t('syncFound')}</b>
          <span className="m mute">{n(incoming.lessons)} {t('lessons').toLowerCase()} · {n(incoming.tests)} {t('tests').toLowerCase()} · {n(incoming.known)} {t('shortcuts').toLowerCase()} · {(incoming.days || []).length} {t('syncDays')}</span>
          <div className="trow">
            <button className="btn sm vi" onClick={() => apply('merge')}>{t('syncMerge')}</button>
            <button className="btn sm ghost" onClick={() => apply('replace')}>{t('syncReplace')}</button>
            <button className="btn sm ghost" onClick={() => { setIncoming(null); history.replaceState(null, '', '#sync'); }}>{t('cancel')}</button>
          </div>
          <small className="mute">{t('syncMergeInfo')}</small>
        </section>
      )}
      <div className="sync-grid">
        <section className="card sync-card bi" style={{ animationDelay: '200ms' }}>
          <div className="label">1 · {t('syncSend')}</div>
          <p className="mute">{t('syncSendInfo')}</p>
          {qr ? <div className="sync-qr" dangerouslySetInnerHTML={{ __html: qr }} aria-label={t('syncQr')} role="img" /> : link && <p className="m mute">{t('syncTooBig')}</p>}
          <div className="trow">
            <button className="btn sm vi" onClick={copy} disabled={!link}>{copied ? '✓ ' + t('copied') : t('syncCopy')}</button>
            <a className="btn sm ghost" href={mail}>{t('syncMail')}</a>
            {typeof navigator !== 'undefined' && navigator.share && <button className="btn sm ghost" onClick={share}>{t('share')}</button>}
          </div>
        </section>
        <section className="card sync-card bi" style={{ animationDelay: '300ms' }}>
          <div className="label">2 · {t('syncGet')}</div>
          <p className="mute">{t('syncGetInfo')}</p>
          <form className="ktype" onSubmit={(e) => { e.preventDefault(); tryPaste(); }}>
            <input className="input m" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={t('syncPaste')} aria-label={t('syncPaste')} autoCapitalize="off" autoCorrect="off" spellCheck="false" />
            <button className="btn sm vi" disabled={!paste.trim()}>{t('syncLoad')}</button>
          </form>
        </section>
        <section className="card sync-card bi" style={{ animationDelay: '400ms' }}>
          <div className="label">3 · {t('syncBackup')}</div>
          <p className="mute">{t('syncBackupInfo')}</p>
          <div className="trow">
            <button className="btn sm vi" onClick={backup} disabled={busy}>{busy ? t('saving') + '…' : t('syncDownload')}</button>
            <label className="btn sm ghost"><input type="file" accept=".json,application/json" className="sr" onChange={restore} /><Upload /> {t('syncRestore')}</label>
          </div>
        </section>
      </div>
    </div>
  );
}

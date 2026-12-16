import { useState } from 'react';
import { parseTyped } from '../lib/keys.js';
import { t } from '../lib/i18n.jsx';

export const isTouch = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

// Type a shortcut instead of pressing it: "ctrl shift s". Works with the phone keyboard.
export default function KeyType({ os, onCombo, disabled, autoFocus }) {
  const [v, setV] = useState('');
  const submit = (e) => {
    e.preventDefault();
    const c = parseTyped(v, os);
    if (c) { onCombo(c); setV(''); }
  };
  return (
    <form className="ktype" onSubmit={submit}>
      <input className="input" value={v} onChange={(e) => setV(e.target.value)} disabled={disabled} autoFocus={autoFocus}
        placeholder={os === 'mac' ? t('typeKeysMac') : t('typeKeys')} aria-label={t('typeAnswer')}
        autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="done" />
      <button className="btn sm vi" type="submit" disabled={disabled || !v.trim()}>{t('check')}</button>
    </form>
  );
}

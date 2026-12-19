import { useEffect, useMemo, useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { FONTS } from '../../lib/site.js';
import { addFontFiles, addLocalFamily, canUseLocalFonts, localFamilies, removeFont, FONT_EXT } from '../../lib/fonts.js';
import Icon from '../Icon.jsx';

// Loads the Google fonts once into the editor itself so the list can show each font.
let listCss = false;
function useListFonts() {
  useEffect(() => {
    if (listCss) return;
    listCss = true;
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + FONTS.filter((f) => f.g).map((f) => 'family=' + f.g.split(':')[0]).join('&') + '&display=swap&text=' + encodeURIComponent('AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz0123456789 ()');
    document.head.appendChild(l);
  }, []);
}
// @font-face rules for the custom fonts so they preview in the list too
function CustomFaces({ custom }) {
  const css = custom.flatMap((f) => f.faces.map((x) => `@font-face{font-family:'Lu-${f.id}';src:url("${x.url}");font-weight:${x.weight || '100 900'};font-style:${x.style}}`)).join('');
  return <style>{css}</style>;
}

// Favourite fonts, kept on this device for every design.
const FAV_KEY = 'lector-fav-fonts';
const readFav = () => { try { return JSON.parse(localStorage.getItem(FAV_KEY) || '[]'); } catch { return []; } };
function useFavFonts() {
  const [fav, setFav] = useState(readFav);
  const toggle = (id) => setFav((cur) => { const n = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]; try { localStorage.setItem(FAV_KEY, JSON.stringify(n)); } catch { /* storage blocked */ } return n; });
  return [fav, toggle];
}

// A font dropdown that previews every font, plus adding your own.
export default function FontPicker({ value, onChange, custom }) {
  useListFonts();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [local, setLocal] = useState(null);
  const [busy, setBusy] = useState('');
  const [fav, toggleFav] = useFavFonts();
  const [onlyFav, setOnlyFav] = useState(() => readFav().length > 0);
  const box = useRef(null), file = useRef(null);
  const all = useMemo(() => [
    ...custom.map((f) => ({ id: 'u-' + f.id, name: f.name, css: `'Lu-${f.id}', system-ui`, mine: true, src: f.source })),
    ...FONTS.map((f) => ({ id: f.id, name: f.name, css: f.css }))
  ], [custom]);
  const cur = all.find((f) => f.id === value) || all.find((f) => f.id === 'inter');
  useEffect(() => {
    if (!open) return undefined;
    const off = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    window.addEventListener('pointerdown', off);
    return () => window.removeEventListener('pointerdown', off);
  }, [open]);
  const favOn = onlyFav && fav.length > 0;
  const shown = all.filter((f) => (!q || f.name.toLowerCase().includes(q.toLowerCase())) && (!favOn || fav.includes(f.id) || f.id === value))
    .sort((a, b) => (fav.includes(b.id) ? 1 : 0) - (fav.includes(a.id) ? 1 : 0));
  const upload = async (list) => {
    setBusy('up');
    try { const out = await addFontFiles([...list]); if (out[0]) onChange('u-' + out[0].id); } finally { setBusy(''); }
  };
  const loadLocal = async () => {
    setBusy('local');
    try { setLocal(await localFamilies()); } catch { setLocal([]); } finally { setBusy(''); }
  };
  const pickLocal = async (fam) => {
    setBusy(fam.family);
    try { const rec = await addLocalFamily(fam); onChange('u-' + rec.id); setLocal(null); } finally { setBusy(''); }
  };
  return (
    <div className="pe-font" ref={box}>
      <CustomFaces custom={custom} />
      <button type="button" className="pe-fsel" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span style={{ fontFamily: cur && cur.css }}>{cur ? cur.name : value}</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .2s" }}><path d="m6 9 6 6 6-6" /></svg>
      </button>
      {open && (
        <div className="pe-flist">
          <div className="pe-fq">
            <input className="input" placeholder={t('peFindFont')} value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
            <button type="button" className={'pe-favf' + (favOn ? ' on' : '')} aria-pressed={favOn} disabled={!fav.length} onClick={() => setOnlyFav(!onlyFav)} title={fav.length ? t('peFavOnly') : t('peFavNone')}>★ {fav.length || ''}</button>
          </div>
          <ul role="listbox" aria-label={t('peFont')}>
            {shown.map((f, i) => (
              <li key={f.id} role="option" aria-selected={f.id === value} className={(f.id === value ? 'on' : '') + (f.mine && !(shown[i + 1] || {}).mine && !favOn ? ' last' : '')}>
                <button type="button" onClick={() => { onChange(f.id); setOpen(false); }} style={{ fontFamily: f.css }}>{f.name}</button>
                <button type="button" className={'pe-star' + (fav.includes(f.id) ? ' on' : '')} aria-pressed={fav.includes(f.id)} aria-label={t('peFav') + ' ' + f.name} title={t('peFav')} onClick={() => toggleFav(f.id)}>{fav.includes(f.id) ? '★' : '☆'}</button>
                {f.mine && <button type="button" className="pe-fx" aria-label={t('delete') + ' ' + f.name} onClick={() => removeFont(f.id.slice(2))}><Icon name="close" size={12} /></button>}
              </li>
            ))}
          </ul>
          <div className="pe-fadd">
            <button type="button" className="btn sm" onClick={() => file.current.click()} disabled={!!busy}><Icon name="upload" size={14} /> {busy === 'up' ? t('saving') + '…' : t('peUploadFont')}</button>
            {canUseLocalFonts() && <button type="button" className="btn sm ghost" onClick={loadLocal} disabled={!!busy}>{busy === 'local' ? '…' : t('peLocalFonts')}</button>}
            <input ref={file} type="file" hidden multiple accept={FONT_EXT.map((x) => '.' + x).join(',')} onChange={(e) => { if (e.target.files.length) upload(e.target.files); e.target.value = ''; }} />
          </div>
          {local && (
            <ul className="pe-local" aria-label={t('peLocalFonts')}>
              {!local.length && <li className="mute">{t('peNoLocal')}</li>}
              {local.filter((f) => !q || f.family.toLowerCase().includes(q.toLowerCase())).slice(0, 300).map((f) => (
                <li key={f.family}><button type="button" onClick={() => pickLocal(f)} disabled={!!busy}>{busy === f.family ? '…' : f.family}<i>{f.faces.length}</i></button></li>
              ))}
            </ul>
          )}
          <p className="pe-fnote">{t(canUseLocalFonts() ? 'peFontNote' : 'peFontNoteNoLocal')}</p>
        </div>
      )}
    </div>
  );
}

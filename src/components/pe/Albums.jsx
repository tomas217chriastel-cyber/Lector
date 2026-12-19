import { useRef, useState } from 'react';
import { t } from '../../lib/i18n.jsx';
import { newAlbum, embedUrl } from '../../lib/site.js';
import { addFile } from '../../lib/files.js';
import Icon from '../Icon.jsx';
import { Field, TextField } from './controls.jsx';

// Albums: one card that holds several audio files (and/or a SoundCloud / Spotify link)
// behind a cover. They show up in galleries and free sections like any other piece.
function Album({ a, media, set, remove }) {
  const [busy, setBusy] = useState(false);
  const file = useRef(null);
  const images = media.filter((f) => f.kind === 'image');
  const audio = media.filter((f) => f.kind === 'audio');
  const tracks = (a.tracks || []).filter((id) => audio.some((f) => f.id === id));
  const toggle = (id) => set({ tracks: tracks.includes(id) ? tracks.filter((x) => x !== id) : [...tracks, id] });
  const move = (id, dir) => { const c = [...tracks]; const i = c.indexOf(id), j = i + dir; if (j < 0 || j >= c.length) return; [c[i], c[j]] = [c[j], c[i]]; set({ tracks: c }); };
  const upload = async (f) => { setBusy(true); try { const rec = await addFile(f, { source: 'library', tags: ['cover'] }); set({ cover: rec.id }); } finally { setBusy(false); } };
  const emb = embedUrl(a.embed);
  return (
    <div className="pe-alb">
      <div className="pe-alh">
        <TextField label={t('peAlbumName')} value={a.name} onChange={(v) => set({ name: v })} />
        <button className="btn icon sm ghost" aria-label={t('delete')} onClick={remove}><Icon name="trash" size={14} /></button>
      </div>
      <Field label={t('peCover')}>
        <div className="pe-bgpick">
          {images.map((f) => <button key={f.id} className={a.cover === f.id ? 'on' : ''} aria-pressed={a.cover === f.id} title={f.name} onClick={() => set({ cover: a.cover === f.id ? null : f.id })}>{f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} /> : f.name}</button>)}
          <button className="pe-up" onClick={() => file.current.click()} disabled={busy} title={t('peUploadCover')}><Icon name="upload" size={16} /><span>{busy ? '…' : t('peUploadCover')}</span></button>
        </div>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) upload(f); }} />
      </Field>
      <Field label={t('peTracks') + ' · ' + tracks.length}>
        <ul className="pe-files pe-tracks">
          {[...tracks.map((id) => audio.find((f) => f.id === id)), ...audio.filter((f) => !tracks.includes(f.id))].map((f) => {
            const on = tracks.includes(f.id);
            return (
              <li key={f.id} className={on ? 'on' : ''}>
                <div className="pe-frow">
                  <label><input type="checkbox" checked={on} onChange={() => toggle(f.id)} /><span className="pe-fn">{on ? tracks.indexOf(f.id) + 1 + '. ' : ''}{f.name}</span></label>
                  {on && <span className="pe-mv"><button aria-label={t('peUp')} onClick={() => move(f.id, -1)}>↑</button><button aria-label={t('peDown')} onClick={() => move(f.id, 1)}>↓</button></span>}
                </div>
              </li>
            );
          })}
          {!audio.length && <li className="pe-hint">{t('peNoAudio')}</li>}
        </ul>
      </Field>
      <Field label={t('peEmbed')}>
        <input className="input" value={a.embed || ''} placeholder="https://soundcloud.com/… · https://open.spotify.com/album/…" onChange={(e) => set({ embed: e.target.value.trim() })} />
      </Field>
      <p className="pe-hint">{a.embed && !emb ? t('peEmbedBad') : t('peEmbedHint')}</p>
    </div>
  );
}

export default function Albums({ albums, onChange, media }) {
  const upd = (id, patch) => onChange(albums.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  return (
    <>
      <p className="pe-hint">{t('peAlbumsHint')}</p>
      {albums.map((a) => <Album key={a.id} a={a} media={media} set={(p) => upd(a.id, p)} remove={() => onChange(albums.filter((x) => x.id !== a.id))} />)}
      <button className="btn sm ghost" onClick={() => onChange([...albums, newAlbum(t('peAlbum') + ' ' + (albums.length + 1))])}>+ {t('peAddAlbum')}</button>
    </>
  );
}

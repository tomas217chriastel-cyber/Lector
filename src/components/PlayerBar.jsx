import { usePlayer, fmtTime } from '../lib/player.jsx';
import { bpmLabel } from '../lib/files.js';
import { t } from '../lib/i18n.jsx';
import { Waveform } from './fx.jsx';
import Icon from './Icon.jsx';

// C1 glass player: cover, title, live waveform, transport, progress and volume. Shown while a track is loaded.
export default function PlayerBar() {
  const pl = usePlayer();
  if (!pl || !pl.cur) return null;
  const { cur, playing, time, vol } = pl;
  const pct = time.d ? (time.t / time.d) * 100 : 0;
  return (
    <section className="player pill-glass" aria-label={t('nowPlaying')}>
      <div className="pl-cover">{cur.thumbUrl ? <img src={cur.thumbUrl} alt="" /> : <Icon name="play" size={18} />}</div>
      <div className="pl-meta">
        <b>{cur.name}</b>
        <span className="m mute">{bpmLabel(cur) || t('nowPlaying')}</span>
      </div>
      <Waveform analyser={playing ? pl.an : null} bars className="pl-wave" />
      <div className="pl-ctl">
        <button className="btn icon sm" onClick={pl.prev} aria-label={t('prev')} disabled={pl.queue.length < 2}><Icon name="prev" size={16} /></button>
        <button className="btn icon vi" onClick={pl.toggle} aria-label={playing ? t('pause') : t('play')}><Icon name={playing ? 'pause' : 'play'} size={18} /></button>
        <button className="btn icon sm" onClick={pl.next} aria-label={t('next')} disabled={pl.queue.length < 2}><Icon name="next" size={16} /></button>
      </div>
      <div className="pl-seek">
        <span className="m">{fmtTime(time.t)}</span>
        <input type="range" className="rng" min="0" max={time.d || 1} step="0.01" value={time.t} style={{ '--p': pct + '%' }}
          onChange={(e) => pl.seek(+e.target.value)} aria-label={t('seek')} />
        <span className="m">{fmtTime(time.d)}</span>
      </div>
      <label className="pl-vol">
        <Icon name="volLo" size={16} />
        <input type="range" className="rng" min="0" max="1" step="0.01" value={vol} style={{ '--p': vol * 100 + '%' }} onChange={(e) => pl.setVol(+e.target.value)} aria-label={t('volume')} />
      </label>
      <button className="btn icon sm pl-x" onClick={pl.stop} aria-label={t('close')}><Icon name="close" size={15} /></button>
    </section>
  );
}

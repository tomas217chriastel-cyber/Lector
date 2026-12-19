import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

// One audio player for the whole app: a track keeps playing while you move between pages.
// Tracks are file records from the library ({ id, name, blob, thumbUrl, bpm, key }).
const Ctx = createContext(null);

export function PlayerProvider({ children }) {
  const au = useRef(null);
  const graph = useRef(null);
  const url = useRef(null);
  const cover = useRef(null);
  const [queue, setQueue] = useState([]);
  const [cur, setCur] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState({ t: 0, d: 0 });
  const [vol, setVolState] = useState(0.8);
  const [an, setAn] = useState(null);

  if (!au.current && typeof Audio !== 'undefined') { au.current = new Audio(); au.current.preload = 'auto'; }

  useEffect(() => {
    const a = au.current; if (!a) return undefined;
    const on = () => setPlaying(!a.paused);
    const tick = () => setTime({ t: a.currentTime || 0, d: isFinite(a.duration) ? a.duration : 0 });
    a.addEventListener('play', on); a.addEventListener('pause', on); a.addEventListener('timeupdate', tick); a.addEventListener('loadedmetadata', tick);
    return () => { a.removeEventListener('play', on); a.removeEventListener('pause', on); a.removeEventListener('timeupdate', tick); a.removeEventListener('loadedmetadata', tick); a.pause(); };
  }, []);

  // The analyser feeds the live waveform (L12); made on the first play, after a user gesture.
  const ensureGraph = () => {
    if (graph.current) { if (graph.current.ctx.state === 'suspended') graph.current.ctx.resume(); return; }
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      const ctx = new A(), src = ctx.createMediaElementSource(au.current), node = ctx.createAnalyser();
      node.fftSize = 256; src.connect(node); node.connect(ctx.destination);
      graph.current = { ctx, node }; setAn(node);
    } catch { /* plays without the waveform */ }
  };

  const load = useCallback((track) => {
    const a = au.current; if (!a || !track || !track.blob) return;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = URL.createObjectURL(track.blob);
    a.src = url.current; a.currentTime = 0;
    // its own cover URL: the file list frees its preview URLs whenever it changes
    if (cover.current) URL.revokeObjectURL(cover.current);
    cover.current = track.thumb ? URL.createObjectURL(track.thumb) : null;
    setCur({ ...track, thumbUrl: cover.current }); setTime({ t: 0, d: track.duration || 0 });
    ensureGraph();
    a.play().catch(() => {});
  }, []);

  const play = useCallback((track, list) => {
    if (list) setQueue(list.filter((x) => x.kind === 'audio' && x.blob));
    if (cur && track && cur.id === track.id) { const a = au.current; if (a.paused) { ensureGraph(); a.play().catch(() => {}); } else a.pause(); return; }
    load(track);
  }, [cur, load]);

  const toggle = useCallback(() => { const a = au.current; if (!a || !cur) return; if (a.paused) { ensureGraph(); a.play().catch(() => {}); } else a.pause(); }, [cur]);
  const step = useCallback((d) => {
    if (!cur || !queue.length) return;
    const i = queue.findIndex((x) => x.id === cur.id);
    load(queue[(i + d + queue.length) % queue.length]);
  }, [cur, queue, load]);
  const seek = useCallback((s) => { const a = au.current; if (a && isFinite(s)) a.currentTime = s; }, []);
  const setVol = useCallback((v) => { setVolState(v); if (au.current) au.current.volume = v; }, []);
  const stop = useCallback(() => { const a = au.current; if (a) a.pause(); setCur(null); }, []);

  useEffect(() => {
    const a = au.current; if (!a) return undefined;
    const end = () => { if (queue.length > 1) step(1); };
    a.addEventListener('ended', end);
    return () => a.removeEventListener('ended', end);
  }, [queue, step]);

  const value = useMemo(() => ({ cur, playing, time, vol, an, queue, play, toggle, next: () => step(1), prev: () => step(-1), seek, setVol, stop }),
    [cur, playing, time, vol, an, queue, play, toggle, step, seek, setVol, stop]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePlayer = () => useContext(Ctx);
export const fmtTime = (s) => (!isFinite(s) || s < 0 ? '0:00' : Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0'));

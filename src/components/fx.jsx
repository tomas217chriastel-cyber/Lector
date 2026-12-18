import { useEffect, useRef } from 'react';
import { t } from '../lib/i18n.jsx';

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// The current accent as an rgb() string, read from the CSS variable (it morphs between programs).
export const accentCss = () => getComputedStyle(document.documentElement).getPropertyValue('--ac').trim() || '#c4b5fd';

// Live waveform (L12): a thin line driven by an AnalyserNode; it settles flat when nothing plays.
export function Waveform({ analyser, className, bars = false }) {
  const ref = useRef(null);
  const an = useRef(analyser); an.current = analyser;
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    const g = c.getContext('2d'); if (!g) return undefined;
    const fft = new Uint8Array(128);
    let raf = 0, vis = true, dpr = 1, col = accentCss(), n = 0;
    const size = () => { const r = c.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1); c.width = Math.max(1, r.width * dpr); c.height = Math.max(1, r.height * dpr); };
    const draw = (tm) => {
      if (++n % 20 === 1) col = accentCss();
      const a = an.current;
      if (a) a.getByteFrequencyData(fft); else for (let i = 0; i < fft.length; i++) fft[i] *= 0.9;
      const W = c.width, H = c.height, mid = H / 2, s = tm / 1000;
      g.clearRect(0, 0, W, H);
      if (bars) {
        const N = 28, bw = W / N;
        g.fillStyle = col;
        for (let i = 0; i < N; i++) {
          const v = fft[Math.floor((i / N) * 80)] / 255, h = Math.max(2 * dpr, v * H * 0.9);
          g.globalAlpha = 0.35 + v * 0.65;
          g.fillRect(i * bw + bw * 0.2, mid - h / 2, bw * 0.6, h);
        }
        g.globalAlpha = 1;
        return;
      }
      g.strokeStyle = 'rgba(255,255,255,.08)'; g.lineWidth = dpr; g.beginPath(); g.moveTo(0, mid); g.lineTo(W, mid); g.stroke();
      g.strokeStyle = col; g.lineWidth = 2 * dpr; g.beginPath();
      for (let x = 0; x <= W; x += 3 * dpr) {
        const v = fft[Math.floor((x / W) * 90)] / 255;
        const y = mid + Math.sin((x * 0.03) / dpr + s * 8) * v * H * 0.42;
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    };
    const loop = (tm) => { raf = requestAnimationFrame(loop); if (vis) draw(tm); };
    const ro = new ResizeObserver(size); ro.observe(c);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(c);
    size();
    if (reduced()) draw(0); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [bars]);
  return <canvas ref={ref} className={'wave' + (className ? ' ' + className : '')} aria-hidden="true" />;
}

// Missing page, lesson, test or exercise.
export function NotFound({ href = '#home', label }) {
  return (
    <div className="page nf">
      <span className="nf-code" aria-hidden="true">404</span>
      <h1 className="h-l">{t('notFound')}</h1>
      <a className="btn" href={href}>{label || t('portfolio')} <svg className="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>
    </div>
  );
}

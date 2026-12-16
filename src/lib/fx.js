// Effect level: 'full' | 'lite' | 'off'. The user picks 'auto' or a fixed level in Settings.
// In auto, touch devices start on lite and a slow homepage drops to lite while the app is open.
let autoLite = false;
const subs = new Set();

export function effectiveFx(setting) {
  if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'off';
  if (setting && setting !== 'auto') return setting;
  if (autoLite) return 'lite';
  if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) return 'lite';
  return 'full';
}

export function reportSlow() {
  if (autoLite) return;
  autoLite = true;
  subs.forEach((f) => f());
}

export function onFxChange(f) { subs.add(f); return () => subs.delete(f); }

export const fxNow = () => (typeof document !== 'undefined' && document.documentElement.dataset.fx) || 'full';

// Average frame rate over a window of frames; calls back once when it stays low.
export function fpsWatch(min = 40, frames = 90) {
  let last = 0, n = 0, sum = 0, fired = false;
  return (t) => {
    if (fired) return;
    if (last) { const dt = t - last; if (dt < 250) { sum += dt; n++; } }
    last = t;
    if (n >= frames) {
      if (1000 / (sum / n) < min) { fired = true; reportSlow(); }
      n = 0; sum = 0;
    }
  };
}

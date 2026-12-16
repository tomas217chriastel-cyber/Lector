import { useMemo, useRef, useState } from 'react';

// Small live demos shown beside each lesson.

function Track({ label, easing, color = 'var(--vi)', glow, dur = 2.1, playKey }) {
  return (
    <div>
      <div className="m" style={{ color: '#c9c9d1', marginBottom: 8 }}>{label}</div>
      <div style={{ position: 'relative', height: 34, borderRadius: 34, background: 'rgba(255,255,255,.06)' }}>
        <span key={playKey} className="dtrack" style={{ animationTimingFunction: easing, animationDuration: dur + 's', background: color, boxShadow: glow ? '0 0 21px ' + color + ', 0 0 5px #fff' : 'none' }} />
      </div>
    </div>
  );
}

export function EaseDemo() {
  return (
    <div className="demo-col">
      <Track label="Lineárne" easing="linear" color="#71717a" />
      <Track label="Easy Ease · F9" easing="cubic-bezier(.33,0,.67,1)" glow />
      <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Graf rýchlosti: lineárne je rovná čiara, Easy Ease je oblúk">
        <path d="M0 110 H300" stroke="rgba(255,255,255,.1)" />
        <path d="M10 60 H290" stroke="#71717a" strokeWidth="2" strokeDasharray="5 5" fill="none" />
        <path className="draw" d="M10 108 C 90 108, 110 13, 150 13 S 210 108, 290 108" stroke="var(--vi)" strokeWidth="3" fill="none" />
      </svg>
      <div className="m mute">Rýchlosť v Graph Editore · Shift + F3</div>
    </div>
  );
}

// Influence slider = how far the speed-graph handles are pulled
export function GraphDemo() {
  const [inf, setInf] = useState(33);
  const x = inf / 100;
  const easing = `cubic-bezier(${x.toFixed(2)},0,${(1 - x).toFixed(2)},1)`;
  // speed curve = derivative of the bezier, sampled
  const path = useMemo(() => {
    const bx = (t) => 3 * (1 - t) * (1 - t) * t * x + 3 * (1 - t) * t * t * (1 - x) + t * t * t;
    const by = (t) => 3 * (1 - t) * t * t + t * t * t;
    const pts = []; let prev = [0, 0];
    for (let i = 1; i <= 60; i++) { const t = i / 60, cur = [bx(t), by(t)]; const v = (cur[1] - prev[1]) / Math.max(1e-4, cur[0] - prev[0]); pts.push([(cur[0] + prev[0]) / 2, v]); prev = cur; }
    const max = Math.max(...pts.map((q) => q[1]), 1.5);
    return 'M10 108 ' + pts.map(([px, v]) => `L${(10 + px * 280).toFixed(1)} ${(108 - (v / max) * 95).toFixed(1)}`).join(' ') + ' L290 108';
  }, [x]);
  return (
    <div className="demo-col">
      <Track label={'Pohyb · influence ' + inf + ' %'} easing={easing} glow playKey={inf} />
      <svg viewBox="0 0 300 120" width="100%" role="img" aria-label="Krivka rýchlosti podľa influence">
        <path d="M0 110 H300" stroke="rgba(255,255,255,.1)" />
        <path d={path} stroke="var(--vi)" strokeWidth="3" fill="rgba(167,139,250,.12)" />
      </svg>
      <label className="m" htmlFor="inf" style={{ color: '#c9c9d1' }}>Influence</label>
      <input id="inf" type="range" min="0" max="95" value={inf} onChange={(e) => setInf(Number(e.target.value))} className="range" />
      <div className="m mute">33 % je Easy Ease. Viac = prudší švih v strede.</div>
    </div>
  );
}

export function LayersDemo() {
  const [v, setV] = useState({ p: 0, s: 100, r: 0, t: 100 });
  const props = [['p', 'Position X', 'P', -80, 80, 'px'], ['s', 'Scale', 'S', 40, 160, '%'], ['r', 'Rotation', 'R', -180, 180, '°'], ['t', 'Opacity', 'T', 0, 100, '%']];
  return (
    <div className="demo-col">
      <div style={{ position: 'relative', height: 178, borderRadius: 8, background: 'rgba(255,255,255,.04)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', width: 72, height: 72, marginLeft: -36, marginTop: -36, borderRadius: 8, background: 'var(--vi)', boxShadow: '0 0 34px rgba(167,139,250,.5)', opacity: v.t / 100, transform: `translateX(${v.p}px) rotate(${v.r}deg) scale(${v.s / 100})`, transition: 'transform 210ms var(--ease)' }}>
          <span style={{ position: 'absolute', left: '50%', top: '50%', width: 10, height: 10, margin: -5, borderRadius: '50%', border: '2px solid #fff' }} />
        </div>
      </div>
      {props.map(([k, label, key, min, max, u]) => (
        <div key={k} style={{ display: 'grid', gridTemplateColumns: '34px minmax(0,1fr) 55px', gap: 13, alignItems: 'center' }}>
          <span className="cap">{key}</span>
          <label className="sr" htmlFor={'ly' + k}>{label}</label>
          <input id={'ly' + k} className="range" type="range" min={min} max={max} value={v[k]} onChange={(e) => setV({ ...v, [k]: Number(e.target.value) })} />
          <span className="m" style={{ textAlign: 'right' }}>{v[k]} {u}</span>
        </div>
      ))}
      <div className="m mute">Biely krúžok je anchor point: okolo neho sa otáča a zväčšuje.</div>
    </div>
  );
}

export function InterfaceDemo() {
  const P = [
    ['Project', 'Sklad súborov: videá, obrázky, kompozície.', '1 / 1 / 2 / 3'],
    ['Composition', 'Plátno: tu vidíš výsledok.', '1 / 2 / 2 / 4'],
    ['Effects & Presets', 'Efekty a hotové animácie.', '1 / 4 / 2 / 5'],
    ['Timeline', 'Vrstvy a čas, tu vznikajú keyframy.', '2 / 1 / 3 / 5']
  ];
  const [on, setOn] = useState(1);
  return (
    <div className="demo-col">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.618fr 1.618fr 1fr', gridTemplateRows: '110px 68px', gap: 5 }}>
        {P.map(([n, , area], i) => (
          <button key={n} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)} aria-pressed={on === i}
            style={{ gridArea: area, border: '1px solid ' + (on === i ? 'var(--vi)' : 'rgba(255,255,255,.1)'), borderRadius: 5, background: on === i ? 'rgba(167,139,250,.15)' : 'rgba(255,255,255,.03)', color: '#fff', padding: 8, textAlign: 'left', cursor: 'pointer', boxShadow: on === i ? '0 0 21px rgba(167,139,250,.3)' : 'none', transition: 'all 340ms var(--ease)' }}>
            <span className="m">{n}</span>
          </button>
        ))}
      </div>
      <div className="h-s">{P[on][0]}</div>
      <p style={{ color: '#c9c9d1' }}>{P[on][1]}</p>
    </div>
  );
}

export function TextDemo() {
  const word = 'Učím sa After Effects';
  const [start, setStart] = useState(40);
  const n = Math.round((start / 100) * word.length);
  return (
    <div className="demo-col">
      <div style={{ minHeight: 89, display: 'flex', alignItems: 'center', fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em' }}>
        {word.split('').map((c, i) => <span key={i} style={{ opacity: i < n ? 1 : 0.08, transition: 'opacity 210ms', whiteSpace: 'pre' }}>{c}</span>)}
        <span className="blink" style={{ color: 'var(--vi)' }}>|</span>
      </div>
      <label className="m" htmlFor="rs" style={{ color: '#c9c9d1' }}>Range Selector · Start {start} %</label>
      <input id="rs" className="range" type="range" min="0" max="100" value={start} onChange={(e) => setStart(Number(e.target.value))} />
      <div className="m mute">Keď Start animuješ z 0 na 100 %, písmená sa objavia postupne.</div>
    </div>
  );
}

export function PremiereDemo() {
  const [cuts, setCuts] = useState([38, 70]);
  const ref = useRef(null);
  const add = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 100);
    if (x > 3 && x < 97 && !cuts.some((c) => Math.abs(c - x) < 4)) setCuts([...cuts, x].sort((a, b) => a - b));
  };
  const segs = [0, ...cuts, 100];
  const colors = ['#7c3aed', '#93c5fd', '#fbbf24', '#ff7a59', '#a3e635', '#f472b6'];
  return (
    <div className="demo-col">
      <div ref={ref} onClick={add} role="button" tabIndex={0} aria-label="Časová os, klikni pre strih" onKeyDown={(e) => { if (e.key === 'Enter') setCuts([...cuts, 50].sort((a, b) => a - b)); }}
        style={{ position: 'relative', height: 55, borderRadius: 5, background: 'rgba(255,255,255,.04)', cursor: 'crosshair' }}>
        {segs.slice(0, -1).map((s, i) => (
          <div key={i} className="pop" style={{ position: 'absolute', top: 5, bottom: 5, left: `calc(${s}% + 2px)`, width: `calc(${segs[i + 1] - s}% - 4px)`, borderRadius: 3, background: colors[i % colors.length], opacity: 0.85 }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span className="m">{segs.length - 1} klipy</span>
        <button className="btn sm ghost" onClick={() => setCuts([])}>Vrátiť</button>
      </div>
      <div className="m mute">Hotový strih pošleš do After Effects cez Replace With After Effects Composition.</div>
    </div>
  );
}

export const DEMOS = { ease: EaseDemo, graph: GraphDemo, layers: LayersDemo, interface: InterfaceDemo, text: TextDemo, premiere: PremiereDemo };

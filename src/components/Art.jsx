// Program drawings: each program is drawn with its own material instead of an icon.
// After Effects = ease curves, Premiere Pro = clips on tracks, FL Studio = a step grid, all = a waveform.
// Seeded, so the same seed always draws the same picture.

const rng = (seed) => {
  let a = (seed * 2654435761) >>> 0 || 1;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
};

const W = 360, H = 120;

function Ease({ r }) {
  const n = 7;
  return Array.from({ length: n }, (_, i) => {
    const k = i / (n - 1);
    const y0 = H - 8 - k * 34, y1 = 8 + (1 - k) * 44 + r() * 6;
    const c1 = 80 + k * 70 + r() * 20, c2 = W - 120 - k * 50;
    return <path key={i} className="draw" style={{ animationDelay: 300 + i * 70 + 'ms' }} d={`M8 ${y0} C${c1} ${y0} ${c2} ${y1} ${W - 8} ${y1}`} fill="none" stroke="var(--ac)" strokeOpacity={0.25 + k * 0.75} strokeWidth={i === n - 1 ? 2.5 : 1.5} />;
  });
}

function Clips({ r }) {
  const out = [];
  for (let row = 0; row < 4; row++) {
    let x = 4 + r() * 30;
    while (x < W - 30) {
      const w = 34 + r() * 90;
      out.push(<rect key={row + '-' + x} x={x} y={12 + row * 26} width={Math.min(w, W - 6 - x)} height={20} rx={4} fill="var(--ac)" fillOpacity={row < 2 ? 0.55 + r() * 0.3 : 0.25 + r() * 0.2} />);
      x += w + 4 + r() * 14;
    }
  }
  out.push(<rect key="ph" x={W * 0.58} y={4} width={2} height={H - 8} fill="var(--wh)" />);
  return out;
}

function Steps({ r }) {
  const out = [];
  const cols = 16, rows = 4, gap = 4, cw = (W - gap * (cols - 1)) / cols, ch = (H - gap * (rows - 1)) / rows;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const on = y === 0 ? x % 4 === 0 : y === 1 ? x % 8 === 4 : r() > 0.62;
    out.push(<rect key={x + '-' + y} x={x * (cw + gap)} y={y * (ch + gap)} width={cw} height={ch} rx={3} fill={on ? 'var(--ac)' : 'var(--wh)'} fillOpacity={on ? 0.9 : 0.06} />);
  }
  return out;
}

function Wave({ r }) {
  const n = 64, bw = W / n;
  return Array.from({ length: n }, (_, i) => {
    const env = Math.sin((i / n) * Math.PI) * 0.75 + 0.25;
    const h = Math.max(4, (0.25 + r() * 0.75) * env * (H - 10));
    return <rect key={i} x={i * bw + 1} y={(H - h) / 2} width={Math.max(1.5, bw - 2.5)} height={h} rx={1.5} fill="var(--ac)" fillOpacity={0.35 + env * 0.55} />;
  });
}

export function ProgramArt({ app = 'all', seed = 1, className = '', style }) {
  const r = rng(seed + app.length * 31);
  const D = app === 'ae' ? Ease : app === 'pr' ? Clips : app === 'fl' ? Steps : Wave;
  return (
    <svg className={'part a-' + app + ' ' + className} style={style} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <D r={r} />
    </svg>
  );
}

// Each tool shows what it measures.
export function ToolArt({ id }) {
  const s = { fill: 'none', stroke: 'var(--ac)', strokeWidth: 2, strokeLinecap: 'round' };
  let body;
  switch (id) {
    case 'tempo': body = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <line key={i} x1={14 + i * 13} x2={14 + i * 13} y1={i % 4 === 0 ? 14 : 24} y2={50} {...s} strokeOpacity={i % 4 === 0 ? 1 : 0.45} />); break;
    case 'key': body = [...Array.from({ length: 7 }, (_, i) => <rect key={'w' + i} x={8 + i * 15} y={10} width={13} height={44} rx={2} fill={i === 2 || i === 4 ? 'var(--ac)' : 'var(--wh)'} fillOpacity={i === 2 || i === 4 ? 1 : 0.85} />),
      ...[0, 1, 3, 4, 5].map((i) => <rect key={'b' + i} x={17 + i * 15} y={10} width={9} height={26} rx={1.5} fill="#121110" />)]; break;
    case 'sampler': body = [...Array.from({ length: 28 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6)) * 36; return <line key={i} x1={8 + i * 4} x2={8 + i * 4} y1={32 - h / 2} y2={32 + h / 2} {...s} strokeWidth={2} strokeOpacity={0.7} />; }),
      ...[38, 74].map((x) => <line key={'c' + x} x1={x} x2={x} y1={6} y2={58} stroke="var(--wh)" strokeWidth={1.5} />)]; break;
    case 'note': body = [<path key="a" d="M20 52 A40 40 0 0 1 100 52" {...s} strokeOpacity={0.35} strokeWidth={5} />, <path key="g" d="M52 14 A40 40 0 0 1 68 14" {...s} strokeWidth={5} stroke="var(--lime)" />, <line key="n" x1={60} y1={52} x2={66} y2={18} stroke="var(--wh)" strokeWidth={2.5} strokeLinecap="round" />]; break;
    case 'loud': body = [<rect key="t" x={10} y={26} width={100} height={12} rx={6} fill="var(--wh)" fillOpacity={0.1} />, <rect key="v" x={10} y={26} width={72} height={12} rx={6} fill="var(--ac)" />, <line key="m" x1={88} x2={88} y1={18} y2={46} stroke="var(--wh)" strokeWidth={2} />]; break;
    case 'tap': body = [<circle key="c" cx={60} cy={32} r={22} fill="var(--sf3)" stroke="var(--line2)" />, <circle key="d" cx={60} cy={32} r={6} fill="var(--ac)" />, ...[0, 1, 2, 3].map((i) => <circle key={'b' + i} cx={96 + (i % 2) * 10} cy={20 + Math.floor(i / 2) * 24} r={3} fill="var(--ac)" fillOpacity={i === 0 ? 1 : 0.35} />)]; break;
    case 'calc': body = [1, 2, 4, 8].map((d, i) => <rect key={d} x={10} y={8 + i * 13} width={100 / d} height={9} rx={2} fill="var(--ac)" fillOpacity={1 - i * 0.2} />); break;
    case 'tc': body = [...Array.from({ length: 21 }, (_, i) => <line key={i} x1={10 + i * 5} x2={10 + i * 5} y1={i % 5 === 0 ? 18 : 26} y2={34} stroke="var(--wh)" strokeOpacity={i % 5 === 0 ? 0.8 : 0.35} strokeWidth={1.5} />), <rect key="p" x={69} y={10} width={2} height={44} fill="var(--ac)" />]; break;
    case 'export': body = [0, 1, 2].map((i) => <rect key={i} x={14 + i * 8} y={40 - i * 12} width={92 - i * 16} height={14} rx={3} fill="var(--ac)" fillOpacity={1 - i * 0.3} />); break;
    default: body = [0, 1, 2].map((i) => <path key={i} d={`M10 ${46 - i * 12} C40 ${46 - i * 12} 60 ${20 - i * 4} 110 ${14 + i * 6}`} {...s} strokeOpacity={1 - i * 0.3} />);
  }
  return <svg className="toolart" viewBox="0 0 120 64" aria-hidden="true" focusable="false">{body}</svg>;
}

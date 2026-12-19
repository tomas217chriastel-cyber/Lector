import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../lib/store.jsx';
import { t, getLang } from '../lib/i18n.jsx';
import {
  PRESETS, LAYOUTS, ENTERS, HOVERS, CLICKS, BGS, BSTYLES, SHADOWS, RATIOS, CASES, SPANS, ROLES,
  normalize, presetCfg, applyPreset, fontInfo, bgOf, siteHtml, siteCss, siteBody, fontsHrefs, runtimeCfg, usedCustom,
  previewItems, exportItems, exportSrc, download
} from '../lib/site.js';
import { useCustomFonts, embedFonts } from '../lib/fonts.js';
import Icon from './Icon.jsx';
import { Portal } from './ui.jsx';
import { Sec, Seg, Field, Range, Toggle, ColorField, TextField } from './pe/controls.jsx';
import FontPicker from './pe/FontPicker.jsx';

const MEDIA = ['image', 'video', 'audio'];
const SIZE = { title: [32, 220], tagline: [12, 56], body: [12, 26], caption: [11, 30], button: [11, 26] };
const SPAN_NAME = { 11: '1×1', 21: '2×1', 12: '1×2', 22: '2×2' };
const ratioName = (v) => (v === 'auto' ? t('peAuto') : v.replace('/', ':'));
// mini drawings of each layout: [x, y, w, h] in a 40 × 30 box
const LAY_ICON = {
  grid: [[2, 2, 11, 12], [15, 2, 11, 12], [28, 2, 10, 12], [2, 16, 11, 12], [15, 16, 11, 12], [28, 16, 10, 12]],
  masonry: [[2, 2, 11, 16], [15, 2, 11, 9], [28, 2, 10, 13], [2, 20, 11, 8], [15, 13, 11, 15], [28, 17, 10, 11]],
  bento: [[2, 2, 17, 26], [21, 2, 8, 12], [31, 2, 7, 12], [21, 16, 17, 12]],
  golden: [[2, 2, 22, 26], [26, 2, 12, 15], [31, 19, 7, 9], [26, 22, 4, 6], [26, 19, 4, 2]],
  editorial: [[2, 2, 22, 15], [27, 8, 11, 9], [6, 20, 12, 8], [21, 19, 17, 9]],
  column: [[10, 2, 20, 12], [10, 16, 20, 12]],
  slideshow: [[-6, 6, 10, 18], [6, 4, 28, 22], [36, 6, 10, 18]],
  free: [[3, 4, 14, 10], [20, 2, 16, 12], [9, 17, 13, 11], [26, 18, 11, 9]]
};
function LayIcon({ v }) {
  return <svg viewBox="0 0 40 30" aria-hidden="true">{LAY_ICON[v].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} rx="2" />)}</svg>;
}

// Full-screen portfolio page editor: settings on the left, a live miniature on the right.
export default function PortfolioEditor({ files, onClose }) {
  const { p, change } = useProgress();
  const [c, setC] = useState(() => normalize(p.site));
  const [device, setDevice] = useState('desktop');
  const [open, setOpen] = useState('theme');
  const [role, setRole] = useState('title');
  const [grid, setGrid] = useState({ on: false, cols: 12 });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [over, setOver] = useState(null);
  const custom = useCustomFonts();
  const frame = useRef(null);
  const box = useRef(null);
  const [boxW, setBoxW] = useState(800);
  const media = useMemo(() => (files || []).filter((f) => MEDIA.includes(f.kind)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.created - a.created), [files]);
  const order = c.files ? c.files.filter((id) => media.some((f) => f.id === id)) : media.map((f) => f.id);
  const chosen = order.map((id) => media.find((f) => f.id === id)).filter(Boolean);
  const visual = media.filter((f) => f.kind === 'image' || f.kind === 'video');

  // full-size object URLs for images, videos and audio in the preview
  const urls = useMemo(() => new Map(media.filter((f) => f.blob).map((f) => [f.id, URL.createObjectURL(f.blob)])), [media]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  const set = useCallback((patch) => setC((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) })), []);
  const setBg = (patch) => set((x) => ({ bg: { ...x.bg, ...patch } }));
  const setType = (patch) => set((x) => ({ type: { ...x.type, [role]: { ...x.type[role], ...patch } } }));
  const setCard = useCallback((id, patch) => set((x) => {
    const cards = { ...(x.cards || {}) };
    const next = { ...(cards[id] || {}), ...patch };
    Object.keys(next).forEach((k) => { if (next[k] == null || next[k] === '') delete next[k]; });
    if (Object.keys(next).length) cards[id] = next; else delete cards[id];
    return { cards };
  }), [set]);
  useEffect(() => { const id = setTimeout(() => change((d) => { d.site = c; }), 400); return () => clearTimeout(id); }, [c, change]);

  // ---- live preview: new CSS on every change, new markup only when content changes ----
  const chosenKey = chosen.map((f) => f.id).join();
  const items = useMemo(() => previewItems(chosen, urls), [chosenKey, urls]); // eslint-disable-line react-hooks/exhaustive-deps
  const bgSrc = (c.bg.type === 'image' || c.bg.type === 'video') && c.bg.media ? urls.get(c.bg.media) || '' : '';
  const first = useRef(null);
  if (first.current === null) first.current = siteHtml(c, items, { lang: getLang(), custom, bgSrc });
  const sent = useRef({ body: null, enter: c.enter });
  const [loads, setLoads] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const w = frame.current && frame.current.contentWindow;
      if (!w) return;
      const body = siteBody(c, items, bgSrc);
      const msg = { lectorSite: 1, cfg: runtimeCfg(c), css: siteCss(c, custom), fonts: fontsHrefs(c), ui: { edit: true, grid: grid.on, cols: grid.cols } };
      if (body !== sent.current.body) { msg.body = body; sent.current.body = body; }
      if (c.enter !== sent.current.enter) { msg.replay = true; sent.current.enter = c.enter; }
      w.postMessage(msg, '*');
    });
    return () => cancelAnimationFrame(id);
  }, [c, items, bgSrc, custom, grid, loads]);

  // actions from inside the preview: remove, resize, move
  const orderRef = useRef(order); orderRef.current = order;
  useEffect(() => {
    const on = (e) => {
      if (!frame.current || e.source !== frame.current.contentWindow) return;
      const m = e.data; if (!m || !m.lectorSiteEd) return;
      if (m.lectorSiteEd === 'rm') set((x) => ({ files: (x.files || orderRef.current).filter((y) => y !== m.id) }));
      if (m.lectorSiteEd === 'size') set((x) => {
        const i = orderRef.current.indexOf(m.id), auto = x.layout === 'bento' ? ['22', '11', '11', '21', '12', '11'][i % 6] : '11';
        const old = (x.cards || {})[m.id] || {};
        const cur = old.span || auto;
        return { cards: { ...(x.cards || {}), [m.id]: { ...old, span: SPANS[(SPANS.indexOf(cur) + 1) % SPANS.length] } } };
      });
      if (m.lectorSiteEd === 'move') setCard(m.id, { x: m.x, y: m.y, w: m.w });
    };
    window.addEventListener('message', on);
    return () => window.removeEventListener('message', on);
  }, [set, setCard]);

  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth)); ro.observe(el); setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !e.target.closest('input,textarea,select')) onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);

  const W = device === 'phone' ? 390 : 1280, H = device === 'phone' ? 780 : 800;
  const k = Math.min(1, (boxW - 26) / W);
  const save = async () => {
    setBusy(true);
    try {
      const bgFile = media.find((f) => f.id === c.bg.media);
      const html = siteHtml(c, await exportItems(chosen), {
        lang: getLang(), custom: await embedFonts(custom, usedCustom(c)),
        bgSrc: (c.bg.type === 'image' || c.bg.type === 'video') ? await exportSrc(bgFile) : ''
      });
      download(html, c.title);
    } finally { setBusy(false); }
  };
  const toggleFile = (id) => set((x) => { const cur = x.files || media.map((f) => f.id); return { files: cur.includes(id) ? cur.filter((y) => y !== id) : [...cur, id] }; });
  const moveFile = (id, dir) => set((x) => {
    const cur = [...(x.files || media.map((f) => f.id))]; const i = cur.indexOf(id); const j = i + dir;
    if (i < 0 || j < 0 || j >= cur.length) return {};
    [cur[i], cur[j]] = [cur[j], cur[i]]; return { files: cur };
  });
  const dragId = useRef(null);
  const dropOn = (id) => {
    const from = dragId.current; dragId.current = null; setOver(null);
    if (!from || from === id) return;
    set((x) => { const cur = (x.files || media.map((f) => f.id)).filter((y) => y !== from); cur.splice(cur.indexOf(id), 0, from); return { files: cur }; });
  };

  const ty = c.type[role];
  const fi = fontInfo(ty.font, custom);
  const palette = [c.text, c.muted, c.accent, c.card, c.bg.c1, c.bg.c2, '#ffffff', '#000000', '#ef4444', '#22d3ee'];
  const sized = c.layout === 'grid' || c.layout === 'bento';
  const sample = { title: plainOf(c.title) || 'Portfolio', tagline: plainOf(c.tagline) || 'Tagline', body: 'The quick brown fox jumps over the lazy dog.', caption: 'Night drive — final cut', button: 'Instagram' }[role];

  return (
    <Portal>
    <div className="pe" role="dialog" aria-modal="true" aria-label={t('peTitle')}>
      <header className="pe-top">
        <button className="btn icon sm" onClick={onClose} aria-label={t('close')}><Icon name="close" size={16} /></button>
        <b className="pe-title">{t('peTitle')}</b>
        <button className={'btn sm ghost pe-gridbtn' + (grid.on ? ' on' : '')} onClick={() => setGrid((g) => ({ ...g, on: !g.on }))} aria-pressed={grid.on} title={t('peGridShow')}><Icon name="grid" size={15} /><span>{t('peGrid')}</span></button>
        <div className="seg2" role="group" aria-label={t('pePreview')}>
          <button aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')} aria-label={t('peDesktop')}><Icon name="monitor" size={16} /></button>
          <button aria-pressed={device === 'phone'} onClick={() => setDevice('phone')} aria-label={t('pePhone')}><Icon name="phone" size={16} /></button>
        </div>
        <button className="btn vi sm" onClick={save} disabled={busy || !chosen.length}><Icon name="down" size={16} /> {busy ? t('saving') + '…' : t('peDownload')}</button>
      </header>
      <div className="pe-body">
        <aside className="pe-panel">
          <Sec open={open} setOpen={setOpen} id="theme" title={t('peThemes')}>
            <div className="pe-presets">
              {PRESETS.map((pr) => {
                const x = presetCfg(pr.id);
                const f = fontInfo(x.type.title.font);
                return (
                  <button key={pr.id} className={'pe-preset' + (c.preset === pr.id ? ' on' : '')} onClick={() => setC((cur) => applyPreset(cur, pr.id))} style={{ background: bgOf(x.bg), color: x.text }}>
                    <b style={{ fontFamily: f.css, fontWeight: x.type.title.weight, fontStyle: x.type.title.italic ? 'italic' : undefined, fontStretch: x.type.title.width + '%' }}>Aa</b><i style={{ background: x.accent }} /><span>{pr.name}</span>
                  </button>
                );
              })}
            </div>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="text" title={t('peText')}>
            <TextField label={t('peName')} value={c.title} onChange={(v) => set({ title: v })} />
            <TextField label={t('peTagline')} value={c.tagline} onChange={(v) => set({ tagline: v })} />
            <TextField label={t('peBio')} value={c.bio} onChange={(v) => set({ bio: v })} area />
            <p className="pe-hint">{t('peFmtHint')}</p>
            <Field label={t('peAlign')}><Seg value={c.align} items={['left', 'center', 'right']} onChange={(v) => set({ align: v })} label={t('peAlign')} /></Field>
            <Field label={t('peLinks')}>
              {(c.links || []).map((l, i) => (
                <div key={i} className="pe-link">
                  <input className="input" value={l.label} placeholder={t('peLinkName')} onChange={(e) => set((x) => ({ links: x.links.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)) }))} />
                  <input className="input" value={l.url} placeholder="https://" onChange={(e) => set((x) => ({ links: x.links.map((y, j) => (j === i ? { ...y, url: e.target.value } : y)) }))} />
                  <button className="btn icon sm ghost" aria-label={t('delete')} onClick={() => set((x) => ({ links: x.links.filter((_, j) => j !== i) }))}><Icon name="trash" size={14} /></button>
                </div>
              ))}
              <button className="btn sm ghost" onClick={() => set((x) => ({ links: [...(x.links || []), { label: '', url: '' }] }))}>+ {t('peAddLink')}</button>
            </Field>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="type" title={t('peTypo')}>
            <div className="pe-roles" role="tablist" aria-label={t('peTypo')}>
              {ROLES.map((r) => <button key={r} role="tab" aria-selected={role === r} onClick={() => setRole(r)}>{t('peR_' + r)}</button>)}
            </div>
            <div className="pe-sample" style={{ fontFamily: fi.css, fontWeight: ty.weight, fontStyle: ty.italic ? 'italic' : 'normal', letterSpacing: ty.track + 'em', lineHeight: ty.lead, textTransform: ty.case, fontStretch: ty.width + '%' }}>{sample}</div>
            <Field label={t('peFont')}><FontPicker value={ty.font} onChange={(v) => setType({ font: v })} custom={custom} /></Field>
            {fi.w[0] < fi.w[1]
              ? <Range label={t('peWeight')} value={Math.min(fi.w[1], Math.max(fi.w[0], ty.weight))} min={fi.w[0]} max={fi.w[1]} step={50} onChange={(v) => setType({ weight: v })} />
              : <p className="pe-hint">{t('peOneWeight')}</p>}
            <Range label={t('peFontSize')} value={ty.size} min={SIZE[role][0]} max={SIZE[role][1]} onChange={(v) => setType({ size: v })} unit="px" />
            <Range label={t('peTracking')} value={ty.track} min={-0.12} max={0.4} step={0.005} onChange={(v) => setType({ track: v })} unit="em" />
            <Range label={t('peLeading')} value={ty.lead} min={0.7} max={2.4} step={0.05} onChange={(v) => setType({ lead: v })} />
            {fi.wdth && <Range label={t('peStretch')} value={Math.min(fi.wdth[1], Math.max(fi.wdth[0], ty.width))} min={fi.wdth[0]} max={fi.wdth[1]} onChange={(v) => setType({ width: v })} unit="%" />}
            <Field label={t('peCase')}><Seg value={ty.case} items={CASES} onChange={(v) => setType({ case: v })} label={t('peCase')} names={(v) => ({ none: 'Aa', uppercase: 'AA', lowercase: 'aa', capitalize: 'Ab' }[v])} /></Field>
            {fi.ital && <Toggle label={t('peItalic')} value={ty.italic} onChange={(v) => setType({ italic: v })} />}
            <ColorField label={t('peTypeColour')} value={ty.color} onChange={(v) => setType({ color: v })} swatches={palette} auto />
            <button className="btn sm ghost" onClick={() => set((x) => { const next = { ...x.type }; for (const r of ROLES) next[r] = { ...next[r], font: ty.font }; return { type: next }; })}>{t('peFontAll')}</button>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="files" title={t('peFiles') + ' · ' + chosen.length + '/' + media.length}>
            <div className="trow"><button className="btn sm ghost" onClick={() => set({ files: media.map((f) => f.id) })}>{t('peAll')}</button><button className="btn sm ghost" onClick={() => set({ files: [] })}>{t('peNone')}</button></div>
            <p className="pe-hint">{t('peDragHint2')}</p>
            <ul className="pe-files">
              {[...chosen, ...media.filter((f) => !order.includes(f.id))].map((f) => {
                const on = order.includes(f.id);
                const cd = (c.cards || {})[f.id] || {};
                return (
                  <li key={f.id} className={(on ? 'on' : '') + (over === f.id ? ' over' : '')} draggable={on}
                    onDragStart={(e) => { dragId.current = f.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', f.id); }}
                    onDragOver={(e) => { if (!on || !dragId.current) return; e.preventDefault(); e.dataTransfer.dropEffect = 'move'; if (over !== f.id) setOver(f.id); }}
                    onDragEnd={() => { dragId.current = null; setOver(null); }}
                    onDrop={(e) => { e.preventDefault(); if (on) dropOn(f.id); }}>
                    <div className="pe-frow">
                      <span className="pe-grip" aria-hidden="true">{on && <Icon name="drag" size={16} />}</span>
                      <label><input type="checkbox" checked={on} onChange={() => toggleFile(f.id)} /><span className="pe-th">{f.thumbUrl && <img src={f.thumbUrl} alt="" />}</span><span className="pe-fn">{cd.name || f.name}</span></label>
                      {on && <span className="pe-mv">
                        <button aria-label={t('peUp')} onClick={() => moveFile(f.id, -1)}>↑</button><button aria-label={t('peDown')} onClick={() => moveFile(f.id, 1)}>↓</button>
                        <button aria-label={t('peCardEdit')} aria-expanded={editing === f.id} className={editing === f.id ? 'on' : ''} onClick={() => setEditing(editing === f.id ? null : f.id)}><Icon name="edit" size={12} /></button>
                      </span>}
                    </div>
                    {on && editing === f.id && (
                      <div className="pe-card">
                        <TextField label={t('peCardName')} value={cd.name || ''} placeholder={f.name} onChange={(v) => setCard(f.id, { name: v })} />
                        {sized && <Field label={t('peCardSize')}><Seg value={cd.span || '11'} items={SPANS} onChange={(v) => setCard(f.id, { span: v })} label={t('peCardSize')} names={(v) => SPAN_NAME[v]} /></Field>}
                        {c.layout === 'free' && <button className="btn sm ghost" onClick={() => setCard(f.id, { x: null, y: null, w: null })}>{t('peResetPos')}</button>}
                      </div>
                    )}
                  </li>
                );
              })}
              {!media.length && <li className="mute">{t('pfEmptyD')}</li>}
            </ul>
          </Sec>

          <Sec open={open} setOpen={setOpen} id="bg" title={t('peBackground')}>
            <Seg value={c.bg.type} items={BGS} onChange={(v) => setBg({ type: v })} label={t('peBackground')} />
            <ColorField label={c.bg.type === 'linear' || c.bg.type === 'radial' ? t('peFrom') : t('peBase')} value={c.bg.c1} onChange={(v) => setBg({ c1: v })} swatches={palette} />
            {(c.bg.type === 'linear' || c.bg.type === 'radial') && <ColorField label={t('peTo')} value={c.bg.c2} onChange={(v) => setBg({ c2: v })} swatches={palette} />}
            {c.bg.type === 'linear' && <Range label={t('peAngle')} value={c.bg.angle} min={0} max={360} unit="°" onChange={(v) => setBg({ angle: v })} />}
            {c.bg.type === 'radial' && <><Range label={t('pePosX')} value={c.bg.x} min={0} max={100} unit="%" onChange={(v) => setBg({ x: v })} /><Range label={t('pePosY')} value={c.bg.y} min={0} max={100} unit="%" onChange={(v) => setBg({ y: v })} /></>}
            {(c.bg.type === 'image' || c.bg.type === 'video') && (
              <>
                <div className="pe-bgpick">
                  {visual.filter((f) => f.kind === c.bg.type).map((f) => (
                    <button key={f.id} className={c.bg.media === f.id ? 'on' : ''} onClick={() => setBg({ media: f.id })} aria-pressed={c.bg.media === f.id} title={f.name}>{f.thumbUrl ? <img src={f.thumbUrl} alt={f.name} /> : f.name}</button>
                  ))}
                </div>
                {!visual.some((f) => f.kind === c.bg.type) && <p className="pe-hint">{t(c.bg.type === 'image' ? 'peNoImages' : 'peNoVideos')}</p>}
                <Field label={t('peFit')}><Seg value={c.bg.fit} items={c.bg.type === 'image' ? ['cover', 'contain', 'tile'] : ['cover', 'contain']} onChange={(v) => setBg({ fit: v })} label={t('peFit')} /></Field>
                <ColorField label={t('peOverlay')} value={c.bg.overlay} onChange={(v) => setBg({ overlay: v })} swatches={palette} />
                <Range label={t('peDim')} value={c.bg.dim} min={0} max={1} step={0.05} onChange={(v) => setBg({ dim: v })} />
                <Range label={t('peBlur')} value={c.bg.blur} min={0} max={30} onChange={(v) => setBg({ blur: v })} unit="px" />
              </>
            )}
          </Sec>

          <Sec open={open} setOpen={setOpen} id="colour" title={t('peColours')}>
            <ColorField label={t('peTextC')} value={c.text} onChange={(v) => set({ text: v })} swatches={palette} />
            <ColorField label={t('peMuted')} value={c.muted} onChange={(v) => set({ muted: v })} swatches={palette} />
            <ColorField label={t('peAccent')} value={c.accent} onChange={(v) => set({ accent: v })} swatches={palette} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="cards" title={t('peCards')}>
            <ColorField label={t('peCardFill')} value={c.card} onChange={(v) => set({ card: v })} swatches={palette} />
            <Range label={t('peRadius')} value={c.radius} min={0} max={48} onChange={(v) => set({ radius: v })} unit="px" />
            <Range label={t('peBorderW')} value={c.bw} min={0} max={8} onChange={(v) => set({ bw: v })} unit="px" />
            {c.bw > 0 && (
              <>
                <Toggle label={t('peBorderGrad')} value={c.bgrad} onChange={(v) => set({ bgrad: v })} />
                {!c.bgrad && <Field label={t('peBorderStyle')}><Seg value={c.bstyle} items={BSTYLES} onChange={(v) => set({ bstyle: v })} label={t('peBorderStyle')} /></Field>}
                <ColorField label={c.bgrad ? t('peFrom') : t('peBorderC')} value={c.bcol} onChange={(v) => set({ bcol: v })} swatches={palette} auto />
                {c.bgrad && <><ColorField label={t('peTo')} value={c.bc2} onChange={(v) => set({ bc2: v })} swatches={palette} /><Range label={t('peAngle')} value={c.bang} min={0} max={360} unit="°" onChange={(v) => set({ bang: v })} /></>}
              </>
            )}
            <Field label={t('peShadow')}><Seg value={c.shadow} items={SHADOWS} onChange={(v) => set({ shadow: v })} label={t('peShadow')} /></Field>
            <Field label={t('peRatio')}><Seg value={c.ratio} items={RATIOS} onChange={(v) => set({ ratio: v })} label={t('peRatio')} names={ratioName} /></Field>
            <Field label={t('peFit')}><Seg value={c.fit} items={['cover', 'contain']} onChange={(v) => set({ fit: v })} label={t('peFit')} /></Field>
            <Toggle label={t('peCaptions')} value={c.captions} onChange={(v) => set({ captions: v })} />
            <Toggle label={t('peMeta')} value={c.meta} onChange={(v) => set({ meta: v })} />
            {(c.captions || c.meta) && <Field label={t('peCapPos')}><Seg value={c.capPos} items={['below', 'overlay', 'hover']} onChange={(v) => set({ capPos: v })} label={t('peCapPos')} /></Field>}
            <Range label={t('pePadding')} value={c.cpad} min={4} max={34} onChange={(v) => set({ cpad: v })} unit="px" />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="layout" title={t('peLayout')}>
            <div className="pe-layouts">
              {LAYOUTS.map((v) => <button key={v} className={'pe-lay' + (c.layout === v ? ' on' : '')} aria-pressed={c.layout === v} onClick={() => set({ layout: v })}><LayIcon v={v} /><span>{t('pe_' + v)}</span></button>)}
            </div>
            <p className="pe-hint">{t('peLayHint_' + c.layout)}</p>
            {(c.layout === 'grid' || c.layout === 'masonry' || c.layout === 'bento') && <Range label={t('peCols')} value={c.cols} min={1} max={6} onChange={(v) => set({ cols: v })} />}
            <Range label={t('peGap')} value={c.gap} min={0} max={89} onChange={(v) => set({ gap: v })} unit="px" />
            <Range label={t('peMaxW')} value={c.maxw} min={720} max={2200} step={10} onChange={(v) => set({ maxw: v })} unit="px" />
            <Range label={t('peSidePad')} value={c.pad} min={12} max={160} onChange={(v) => set({ pad: v })} unit="px" />
            <Toggle label={c.layout === 'golden' ? t('peGridGolden') : t('peGridShow')} value={grid.on} onChange={(v) => setGrid((g) => ({ ...g, on: v }))} />
            {grid.on && c.layout !== 'golden' && <Range label={t('peGridCols')} value={grid.cols} min={2} max={24} onChange={(v) => setGrid((g) => ({ ...g, cols: v }))} />}
          </Sec>

          <Sec open={open} setOpen={setOpen} id="motion" title={t('peMotion')}>
            <Field label={t('peEnter')}><Seg value={c.enter} items={ENTERS} onChange={(v) => set({ enter: v })} label={t('peEnter')} /></Field>
            <Field label={t('peHover')}><Seg value={c.hover} items={HOVERS} onChange={(v) => set({ hover: v })} label={t('peHover')} /></Field>
            <Field label={t('peClick')}><Seg value={c.click} items={CLICKS} onChange={(v) => set({ click: v })} label={t('peClick')} /></Field>
            <Range label={t('peSpeed')} value={c.speed} min={0.5} max={2} step={0.1} onChange={(v) => set({ speed: v })} unit="×" />
            <Range label={t('peParallax')} value={c.parallax} min={0} max={1} step={0.05} onChange={(v) => set({ parallax: v })} />
            <Toggle label={t('peLightbox')} value={c.lightbox} onChange={(v) => set({ lightbox: v })} />
          </Sec>

          <Sec open={open} setOpen={setOpen} id="media" title={t('peMedia')}>
            <Field label={t('peVideo')}><Seg value={c.video} items={['hover', 'auto', 'controls']} onChange={(v) => set({ video: v })} label={t('peVideo')} names={(v) => t('peV_' + v)} /></Field>
            <Field label={t('peAudio')}><Seg value={c.audio} items={['custom', 'native']} onChange={(v) => set({ audio: v })} label={t('peAudio')} names={(v) => t('peA_' + v)} /></Field>
          </Sec>
          <p className="m mute pe-note">{t('peNote2')}</p>
        </aside>
        <div className="pe-stage" ref={box}>
          <div className={'pe-device ' + device} style={{ width: W * k, height: H * k }}>
            <iframe ref={frame} title={t('pePreview')} srcDoc={first.current} sandbox="allow-scripts allow-same-origin" style={{ width: W, height: H, transform: `scale(${k})` }}
              onLoad={() => { sent.current.body = null; setLoads((n) => n + 1); }} />
          </div>
        </div>
      </div>
    </div>
    </Portal>
  );
}
const plainOf = (s) => String(s || '').replace(/\*\*|\*|==/g, '');

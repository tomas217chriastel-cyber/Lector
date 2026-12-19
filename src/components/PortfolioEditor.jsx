import { useEffect, useMemo, useRef, useState } from 'react';
import { useProgress } from '../lib/store.jsx';
import { t, getLang } from '../lib/i18n.jsx';
import { BASE, PRESETS, FONTS, LAYOUTS, ENTERS, HOVERS, CLICKS, applyPreset, siteHtml, siteCss, siteBody, fontsHref, previewItems, exportItems, download } from '../lib/site.js';
import Icon from './Icon.jsx';
import { Portal } from './ui.jsx';

const MEDIA = ['image', 'video', 'audio'];

function Sec({ id, title, open, setOpen, children }) {
  return (
    <section className={'pe-sec' + (open === id ? ' open' : '')}>
      <button className="pe-sh" aria-expanded={open === id} onClick={() => setOpen(open === id ? null : id)}><span>{title}</span><i aria-hidden="true">{open === id ? '−' : '+'}</i></button>
      {open === id && <div className="pe-sb">{children}</div>}
    </section>
  );
}
function Seg({ value, items, onChange, label }) {
  return (
    <div className="seg2 pe-seg" role="group" aria-label={label}>{items.map((v) => <button key={v} aria-pressed={value === v} onClick={() => onChange(v)}>{t('pe_' + v)}</button>)}</div>
  );
}
function Col({ label, value, onChange }) {
  return (
    <label className="pe-col"><span>{label}</span><span className="pe-sw" style={{ background: value }}><input type="color" value={value.slice(0, 7)} onChange={(e) => onChange(e.target.value)} /></span><code>{value.slice(0, 7)}</code></label>
  );
}
function Range({ label, value, min, max, step = 1, onChange, unit = '' }) {
  return (
    <label className="pe-rng"><span>{label}</span><input type="range" className="rng" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ '--p': ((value - min) / (max - min)) * 100 + '%' }} /><code>{value}{unit}</code></label>
  );
}


// Full-screen portfolio page editor: settings on the left, a live miniature on the right.
export default function PortfolioEditor({ files, onClose }) {
  const { p, change } = useProgress();
  const [c, setC] = useState(() => ({ ...structuredClone(BASE), ...(p.site || {}) }));
  const [device, setDevice] = useState('desktop');
  const [open, setOpen] = useState('theme');
  const [busy, setBusy] = useState(false);
  const frame = useRef(null);
  const box = useRef(null);
  const [boxW, setBoxW] = useState(800);
  const media = useMemo(() => (files || []).filter((f) => MEDIA.includes(f.kind)).sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || b.created - a.created), [files]);
  const order = c.files ? c.files.filter((id) => media.some((f) => f.id === id)) : media.map((f) => f.id);
  const chosen = order.map((id) => media.find((f) => f.id === id)).filter(Boolean);

  // full-size object URLs for images and videos in the preview
  const urls = useMemo(() => new Map(media.filter((f) => f.blob && f.kind !== 'audio').map((f) => [f.id, URL.createObjectURL(f.blob)])), [media]);
  useEffect(() => () => urls.forEach((u) => URL.revokeObjectURL(u)), [urls]);

  // save the design (debounced through the store) and push it into the preview
  const set = (patch) => setC((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  useEffect(() => { const id = setTimeout(() => change((d) => { d.site = c; }), 400); return () => clearTimeout(id); }, [c, change]);
  const first = useRef(null);
  if (first.current === null) first.current = siteHtml(c, previewItems(chosen, urls), getLang());
  useEffect(() => {
    const w = frame.current && frame.current.contentWindow;
    if (!w) return;
    const msg = { lectorSite: 1, cfg: { hover: c.hover, click: c.click, lightbox: c.lightbox }, css: siteCss(c), body: siteBody(c, previewItems(chosen, urls)), fonts: fontsHref(c) };
    w.postMessage(msg, '*');
  }, [c, chosen.map((f) => f.id).join(), urls]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = box.current; if (!el) return undefined;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth)); ro.observe(el); setBoxW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape' && !e.target.closest('input,textarea,select')) onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [onClose]);
  useEffect(() => { document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, []);

  const W = device === 'phone' ? 390 : 1280;
  const k = Math.min(1, (boxW - 26) / W);
  const save = async () => {
    setBusy(true);
    try { download(siteHtml(c, await exportItems(chosen), getLang()), c.title); } finally { setBusy(false); }
  };
  const toggleFile = (id) => set((x) => { const cur = x.files || media.map((f) => f.id); return { files: cur.includes(id) ? cur.filter((y) => y !== id) : [...cur, id] }; });
  const moveFile = (id, dir) => set((x) => {
    const cur = [...(x.files || media.map((f) => f.id))]; const i = cur.indexOf(id); const j = i + dir;
    if (i < 0 || j < 0 || j >= cur.length) return {};
    [cur[i], cur[j]] = [cur[j], cur[i]]; return { files: cur };
  });
  const dragId = useRef(null);
  const dropOn = (id) => set((x) => {
    const from = dragId.current; dragId.current = null; if (!from || from === id) return {};
    const cur = (x.files || media.map((f) => f.id)).filter((y) => y !== from); cur.splice(cur.indexOf(id), 0, from); return { files: cur };
  });

  return (
    <Portal>
    <div className="pe" role="dialog" aria-modal="true" aria-label={t('peTitle')}>
      <header className="pe-top">
        <button className="btn icon sm" onClick={onClose} aria-label={t('close')}><Icon name="close" size={16} /></button>
        <b className="pe-title">{t('peTitle')}</b>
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
                const x = { ...BASE, ...pr.cfg };
                const bg = x.bg.type === 'linear' ? `linear-gradient(${x.bg.angle}deg, ${x.bg.c1}, ${x.bg.c2})` : x.bg.type === 'radial' ? `radial-gradient(circle at 50% 0, ${x.bg.c1}, ${x.bg.c2})` : x.bg.c1;
                const f = FONTS.find((y) => y.id === x.head);
                return (
                  <button key={pr.id} className={'pe-preset' + (c.preset === pr.id ? ' on' : '')} onClick={() => setC((cur) => applyPreset(cur, pr.id))} style={{ background: bg, color: x.text }}>
                    <b style={{ fontFamily: f ? f.css : undefined }}>Aa</b><i style={{ background: x.accent }} /><span>{pr.name}</span>
                  </button>
                );
              })}
            </div>
          </Sec>
          <Sec open={open} setOpen={setOpen} id="text" title={t('peText')}>
            <label className="pe-f"><span>{t('peName')}</span><input className="input" value={c.title} onChange={(e) => set({ title: e.target.value })} /></label>
            <label className="pe-f"><span>{t('peTagline')}</span><input className="input" value={c.tagline} onChange={(e) => set({ tagline: e.target.value })} /></label>
            <label className="pe-f"><span>{t('peBio')}</span><textarea className="input" rows={3} value={c.bio} onChange={(e) => set({ bio: e.target.value })} /></label>
            <div className="pe-f"><span>{t('peLinks')}</span>
              {(c.links || []).map((l, i) => (
                <div key={i} className="pe-link">
                  <input className="input" value={l.label} placeholder={t('peLinkName')} onChange={(e) => set((x) => ({ links: x.links.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)) }))} />
                  <input className="input" value={l.url} placeholder="https://" onChange={(e) => set((x) => ({ links: x.links.map((y, j) => (j === i ? { ...y, url: e.target.value } : y)) }))} />
                  <button className="btn icon sm ghost" aria-label={t('delete')} onClick={() => set((x) => ({ links: x.links.filter((_, j) => j !== i) }))}><Icon name="close" size={14} /></button>
                </div>
              ))}
              <button className="btn sm ghost" onClick={() => set((x) => ({ links: [...(x.links || []), { label: '', url: '' }] }))}>+ {t('peAddLink')}</button>
            </div>
          </Sec>
          <Sec open={open} setOpen={setOpen} id="files" title={t('peFiles') + ' · ' + chosen.length + '/' + media.length}>
            <div className="trow"><button className="btn sm ghost" onClick={() => set({ files: media.map((f) => f.id) })}>{t('peAll')}</button><button className="btn sm ghost" onClick={() => set({ files: [] })}>{t('peNone')}</button></div>
            <p className="m mute">{t('peDragHint')}</p>
            <ul className="pe-files">
              {[...chosen, ...media.filter((f) => !order.includes(f.id))].map((f) => {
                const on = order.includes(f.id);
                return (
                  <li key={f.id} className={on ? 'on' : ''} draggable={on} onDragStart={() => { dragId.current = f.id; }} onDragOver={(e) => e.preventDefault()} onDrop={() => on && dropOn(f.id)}>
                    {on && <span className="pe-grip" aria-hidden="true"><Icon name="drag" size={14} /></span>}
                    <label><input type="checkbox" checked={on} onChange={() => toggleFile(f.id)} /><span className="pe-th">{f.thumbUrl && <img src={f.thumbUrl} alt="" />}</span><span className="pe-fn">{f.name}</span></label>
                    {on && <span className="pe-mv"><button aria-label={t('peUp')} onClick={() => moveFile(f.id, -1)}>↑</button><button aria-label={t('peDown')} onClick={() => moveFile(f.id, 1)}>↓</button></span>}
                  </li>
                );
              })}
              {!media.length && <li className="mute">{t('pfEmptyD')}</li>}
            </ul>
            <label className="pe-tg"><input type="checkbox" checked={c.captions} onChange={(e) => set({ captions: e.target.checked })} /> {t('peCaptions')}</label>
            <label className="pe-tg"><input type="checkbox" checked={c.meta} onChange={(e) => set({ meta: e.target.checked })} /> {t('peMeta')}</label>
          </Sec>
          <Sec open={open} setOpen={setOpen} id="colour" title={t('peColours')}>
            <div className="pe-f"><span>{t('peBg')}</span><Seg value={c.bg.type} items={['solid', 'linear', 'radial']} onChange={(v) => set((x) => ({ bg: { ...x.bg, type: v } }))} label={t('peBg')} /></div>
            <Col label={c.bg.type === 'solid' ? t('peBg') : t('peFrom')} value={c.bg.c1} onChange={(v) => set((x) => ({ bg: { ...x.bg, c1: v } }))} />
            {c.bg.type !== 'solid' && <Col label={t('peTo')} value={c.bg.c2} onChange={(v) => set((x) => ({ bg: { ...x.bg, c2: v } }))} />}
            {c.bg.type === 'linear' && <Range label={t('peAngle')} value={c.bg.angle} min={0} max={360} unit="°" onChange={(v) => set((x) => ({ bg: { ...x.bg, angle: v } }))} />}
            <Col label={t('peTextC')} value={c.text} onChange={(v) => set({ text: v })} />
            <Col label={t('peMuted')} value={c.muted} onChange={(v) => set({ muted: v })} />
            <Col label={t('peAccent')} value={c.accent} onChange={(v) => set({ accent: v })} />
            <Col label={t('peCard')} value={c.card} onChange={(v) => set({ card: v })} />
          </Sec>
          <Sec open={open} setOpen={setOpen} id="type" title={t('peFonts')}>
            <label className="pe-f"><span>{t('peHeadFont')}</span><select className="input" value={c.head} onChange={(e) => set({ head: e.target.value })}>{FONTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
            <label className="pe-f"><span>{t('peBodyFont')}</span><select className="input" value={c.body} onChange={(e) => set({ body: e.target.value })}>{FONTS.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
            <Range label={t('peSize')} value={c.scale} min={0.7} max={1.6} step={0.05} onChange={(v) => set({ scale: v })} unit="×" />
            <div className="pe-f"><span>{t('peAlign')}</span><Seg value={c.align} items={['left', 'center']} onChange={(v) => set({ align: v })} label={t('peAlign')} /></div>
          </Sec>
          <Sec open={open} setOpen={setOpen} id="layout" title={t('peLayout')}>
            <div className="pe-layouts">
              {LAYOUTS.map((v) => <button key={v} className={'pe-lay l-' + v + (c.layout === v ? ' on' : '')} aria-pressed={c.layout === v} onClick={() => set({ layout: v })}><i /><i /><i /><i /><span>{t('pe_' + v)}</span></button>)}
            </div>
            {(c.layout === 'grid' || c.layout === 'masonry') && <Range label={t('peCols')} value={c.cols} min={1} max={5} onChange={(v) => set({ cols: v })} />}
            <Range label={t('peGap')} value={c.gap} min={0} max={55} onChange={(v) => set({ gap: v })} unit="px" />
            <Range label={t('peRadius')} value={c.radius} min={0} max={34} onChange={(v) => set({ radius: v })} unit="px" />
            <label className="pe-tg"><input type="checkbox" checked={!!c.border} onChange={(e) => set({ border: e.target.checked })} /> {t('peBorder')}</label>
          </Sec>
          <Sec open={open} setOpen={setOpen} id="motion" title={t('peMotion')}>
            <div className="pe-f"><span>{t('peEnter')}</span><Seg value={c.enter} items={ENTERS} onChange={(v) => set({ enter: v })} label={t('peEnter')} /></div>
            <div className="pe-f"><span>{t('peHover')}</span><Seg value={c.hover} items={HOVERS} onChange={(v) => set({ hover: v })} label={t('peHover')} /></div>
            <div className="pe-f"><span>{t('peClick')}</span><Seg value={c.click} items={CLICKS} onChange={(v) => set({ click: v })} label={t('peClick')} /></div>
            <Range label={t('peSpeed')} value={c.speed} min={0.5} max={2} step={0.1} onChange={(v) => set({ speed: v })} unit="×" />
            <label className="pe-tg"><input type="checkbox" checked={c.lightbox} onChange={(e) => set({ lightbox: e.target.checked })} /> {t('peLightbox')}</label>
          </Sec>
          <p className="m mute pe-note">{t('peNote')}</p>
        </aside>
        <div className="pe-stage" ref={box}>
          <div className={'pe-device ' + device} style={{ width: W * k, height: (device === 'phone' ? 780 : 800) * k }}>
            <iframe ref={frame} title={t('pePreview')} srcDoc={first.current} sandbox="allow-scripts allow-same-origin" style={{ width: W, height: device === 'phone' ? 780 : 800, transform: `scale(${k})` }}
              onLoad={() => setC((x) => ({ ...x }))} />
          </div>
        </div>
      </div>
    </div>
    </Portal>
  );
}

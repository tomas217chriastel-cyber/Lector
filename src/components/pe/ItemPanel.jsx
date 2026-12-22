import { useEffect } from 'react';
import { t } from '../../lib/i18n.jsx';
import { FONTS, fontInfo, LOOKS, baseSize, phoneSize, slugify, targetsOf, pageLabel, shapeLocked } from '../../lib/site.js';
import { ShapePanel, shapeName } from './Shapes.jsx';
import { Range, Toggle, ColorField, TextField } from './controls.jsx';
import FontPicker from './FontPicker.jsx';
import Icon from '../Icon.jsx';

// The right-hand panel for one element on a free canvas: Content, Look, Position, When clicked.
// Every choice is a row of picture tiles; only the long font list opens a list.

const P = {
  content: 'M4 6h16M4 12h16M4 18h10',
  look: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1-.8-1.4-.8-2.4 0-1 .8-1.6 1.8-1.6H17a4 4 0 0 0 4-4c0-4.7-4-8.4-9-8.4zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01',
  pos: 'M12 2v20M2 12h20M7 7l-3 5 3 5M17 7l3 5-3 5',
  click: 'M9 9l11 4-5 2-2 5zM4 4l3 3M4 11h3M11 4v3',
  page: 'M6 3h9l4 4v14H6zM14 3v5h5',
  web: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  left: 'M4 4v16M8 8h12v8H8z', center: 'M12 4v16M6 8h12v8H6z', right: 'M20 4v16M4 8h12v8H4z',
  phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2'
};
const Svg = ({ d, size = 16 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
export const KIND_ICON = {
  text: 'M5 5h14M12 5v14M9 19h6', btn: 'M4 8h16v8H4zM8 12h8', file: 'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15 9h.01',
  carousel: 'M7 6h10v12H7zM3 8v8M21 8v8', hero: 'M3 4h11v11H3zM16 4h5v5h-5zM16 11h5v4h-5zM3 17h18v3H3z',
  ba: 'M3 5h18v14H3zM12 3v18M9 12H6M15 12h3', tabs: 'M3 7h6V4h6v3h6v13H3z', shape: 'M3 11h8v8H3zM16.5 3a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9zM17 14l4.5 7h-9z'
};
export const kindName = (x) => (x.k === 'shape' ? shapeName(x.shape) : t('v4K_' + x.k));

function Sec({ icon, title, children, find }) {
  return (
    <section className="v4-sec" data-find={find}>
      <h3 className="v4-sh"><span className="v4-si"><Svg d={icon} size={15} /></span>{title}</h3>
      {children}
    </section>
  );
}
function Tiles({ cols = 3, label, children }) {
  return <div className={'pe-tiles c' + cols} role="group" aria-label={label}>{children}</div>;
}
function Tile({ on, onClick, children, label, title }) {
  return <button className="pe-tile" aria-pressed={!!on} onClick={onClick} aria-label={label} title={title}>{children}</button>;
}
// pictures to pick from; one or several
function Pictures({ media, value, onChange, many, label }) {
  const sel = many ? value || [] : value ? [value] : [];
  if (!media.length) return <p className="pe-hint">{t('peNoPictures')}</p>;
  return (
    <div className="v4-pics" role="group" aria-label={label}>
      {media.map((f) => {
        const i = sel.indexOf(f.id);
        return (
          <button key={f.id} aria-pressed={i >= 0} title={f.name} aria-label={f.name}
            onClick={() => (many ? onChange(i >= 0 ? sel.filter((x) => x !== f.id) : [...sel, f.id]) : onChange(f.id))}>
            {f.thumbUrl ? <img src={f.thumbUrl} alt="" /> : <span>{f.name}</span>}
            {many && i >= 0 && <b>{i + 1}</b>}
          </button>
        );
      })}
    </div>
  );
}
const ROLE_TILES = [['h1', 26, 700], ['h2', 19, 700], ['lead', 15, 400], ['body', 12, 400]];
const FONT_TILES = ['inter', 'grotesk', 'syne', 'unbounded', 'bricolage', 'fraunces', 'instrument', 'bebas', 'mono'];

function Content({ x, set, media, b }) {
  if (x.k === 'text') return (
    <>
      <TextField label={t('v4Words')} value={x.text || ''} onChange={(v) => set({ text: v })} area rows={3} />
      <Tiles cols={4} label={t('peTStyle')}>
        {ROLE_TILES.map(([r, px, w]) => <Tile key={r} on={(x.role || 'body') === r} onClick={() => set({ role: r })}><b style={{ fontSize: px, fontWeight: w, lineHeight: 1 }}>Aa</b><span>{t('peFR_' + r)}</span></Tile>)}
      </Tiles>
    </>
  );
  if (x.k === 'btn') return <TextField label={t('v4Label')} value={x.text || ''} onChange={(v) => set({ text: v })} />;
  if (x.k === 'file') return <Pictures media={media} value={x.fid} onChange={(v) => set({ fid: v })} label={t('v4Picture')} />;
  if (x.k === 'carousel' || x.k === 'hero') return (
    <>
      <p className="pe-h">{t('v4PickMany')}</p>
      <Pictures media={media} value={x.fids} onChange={(v) => set({ fids: v })} many label={t('v4Pictures')} />
      {x.k === 'carousel' && <>
        <Tiles cols={2} label={t('v4Moves')}>
          <Tile on={x.mode !== 'fade'} onClick={() => set({ mode: 'slide' })}><i className="v4-mini slide" aria-hidden="true"><s /><s /><s /></i><span>{t('v4Slide')}</span></Tile>
          <Tile on={x.mode === 'fade'} onClick={() => set({ mode: 'fade' })}><i className="v4-mini fade" aria-hidden="true"><s /><s /></i><span>{t('v4Fade')}</span></Tile>
        </Tiles>
        <Toggle label={t('v4Auto')} value={!!x.auto} onChange={(v) => set({ auto: v || undefined })} />
        {x.auto && <p className="pe-hint">{t('v4AutoHint')}</p>}
      </>}
      {x.k === 'hero' && <p className="pe-hint">{t('v4HeroHint')}</p>}
    </>
  );
  if (x.k === 'ba') return (
    <>
      <p className="pe-h">{t('v4Before')}</p>
      <Pictures media={media} value={x.a} onChange={(v) => set({ a: v })} label={t('v4Before')} />
      <p className="pe-h">{t('v4After')}</p>
      <Pictures media={media} value={x.b} onChange={(v) => set({ b: v })} label={t('v4After')} />
      <div className="pe-4 v4-two">
        <TextField label={t('v4BeforeName')} value={x.la || ''} placeholder="Before" onChange={(v) => set({ la: v || undefined })} />
        <TextField label={t('v4AfterName')} value={x.lb || ''} placeholder="After" onChange={(v) => set({ lb: v || undefined })} />
      </div>
    </>
  );
  if (x.k === 'tabs') {
    const tabs = x.tabs || [];
    const put = (i, p) => set({ tabs: tabs.map((q, j) => (j === i ? { ...q, ...p } : q)) });
    return (
      <>
        {tabs.map((q, i) => (
          <div className="v4-tab" key={i}>
            <div className="v4-tabh"><span>{t('v4Tab')} {i + 1}</span>
              <button className="pe-ib sm" disabled={tabs.length < 2} onClick={() => set({ tabs: tabs.filter((_, j) => j !== i) })} aria-label={t('v4TabRm').replace('{x}', i + 1)}><Icon name="trash" size={14} /></button>
            </div>
            <TextField label={t('v4TabName')} value={q.label || ''} onChange={(v) => put(i, { label: v })} />
            <TextField label={t('v4TabText')} value={q.text || ''} onChange={(v) => put(i, { text: v })} area rows={3} />
          </div>
        ))}
        <button className="pe-wide" onClick={() => set({ tabs: [...tabs, { label: t('v4Tab') + ' ' + (tabs.length + 1), text: '' }] })}>{t('v4TabAdd')}</button>
      </>
    );
  }
  if (x.k === 'shape') return <ShapePanel x={x} setItem={set} setItemS={(p) => set({ s: { ...(x.s || {}), ...p } })} palette={b.palette} />;
  return null;
}

function Look({ x, c, s, setS, set, custom, palette, phone, ph, setPh }) {
  const wordy = x.k === 'text' || x.k === 'btn';
  const base = baseSize(c, x);
  const size = phone && ph ? ph.size || phoneSize(s.size || base) : s.size || base;
  const font = s.font || (x.k === 'btn' ? c.type.button.font : x.role === 'h1' || x.role === 'h2' ? c.type.title.font : x.role === 'lead' ? c.type.tagline.font : c.type.body.font);
  const tiles = [...new Set([font, ...FONT_TILES])].slice(0, 9);
  return (
    <>
      {wordy && <>
        <p className="pe-h">{t('peFont')}</p>
        <Tiles cols={3} label={t('peFont')}>
          {tiles.map((id) => { const f = fontInfo(id, custom); return <Tile key={id} on={font === id} onClick={() => setS({ font: id })} title={f.name}><b className="v4-aa" style={{ fontFamily: f.css }}>Aa</b><span className="v4-fn">{f.name.replace(/ \(.*\)/, '')}</span></Tile>; })}
        </Tiles>
        <div className="v4-allfonts"><FontPicker value={font} onChange={(v) => setS({ font: v })} custom={custom} /></div>
        <Range label={t('peFontSize') + (phone && ph ? ' · ' + t('v4OnPhone') : '')} value={size} min={8} max={phone && ph ? 120 : 260} onChange={(v) => (phone && ph ? setPh({ size: v }) : setS({ size: v }))} unit="px" />
        <ColorField label={x.k === 'btn' ? t('v4TextColour') : t('peTypeColour')} value={s.color || ''} onChange={(v) => setS({ color: v })} swatches={palette} auto />
      </>}
      {x.k === 'btn' && <>
        <p className="pe-h">{t('inLook')}</p>
        <Tiles cols={4} label={t('inLook')}>
          {LOOKS.map((k) => <Tile key={k} on={(x.look || 'fill') === k} onClick={() => set({ look: k })}><i className={'lk-' + k} aria-hidden="true" /><span>{t('look_' + k)}</span></Tile>)}
        </Tiles>
        <p className="pe-h">{t('inCorners')}</p>
        <Tiles cols={3} label={t('inCorners')}>
          {['sharp', 'round', 'pill'].map((k) => <Tile key={k} on={(x.corner || 'pill') === k} onClick={() => set({ corner: k === 'pill' ? undefined : k })}><i className={'cr-' + k} aria-hidden="true" /><span>{t('cr_' + k)}</span></Tile>)}
        </Tiles>
        {(x.look || 'fill') !== 'text' && <ColorField label={t('v4Fill')} value={s.fill || ''} onChange={(v) => setS({ fill: v })} swatches={palette} auto />}
      </>}
      <Range label={t('peOpacity')} value={x.op != null ? x.op : 1} min={0.05} max={1} step={0.05} onChange={(v) => set({ op: v === 1 ? undefined : v })} />
      <Range label={t('peRotate')} value={x.rt || 0} min={-180} max={180} onChange={(v) => set({ rt: v || undefined })} unit="°" />
    </>
  );
}

function Position({ x, set, phone, php, ph, setPh, onCopyLayout, items }) {
  const P0 = phone && php && ph ? ph : x;
  const w = P0.w || 0.4;
  const put = (p) => (phone && php ? setPh(p) : set(p));
  const pct = (v) => Math.round((v || 0) * 1000) / 10;
  const top = Math.max(0, ...items.map((y) => y.z || 0));
  return (
    <>
      <Tiles cols={3} label={t('peAlign')}>
        {[['left', 0, P.left], ['center', (1 - w) / 2, P.center], ['right', 1 - w, P.right]].map(([k, v, ic]) => (
          <Tile key={k} on={Math.abs((P0.x || 0) - v) < 0.004} onClick={() => put({ x: +v.toFixed(4) })}><Svg d={ic} size={20} /><span>{t('pe_' + k)}</span></Tile>
        ))}
      </Tiles>
      <p className="pe-hint">{t('v4Nudge')}</p>
      <div className="pe-4">
        <label className="pe-n"><span>X %</span><input inputMode="numeric" value={pct(P0.x)} onChange={(e) => { const n = parseFloat(e.target.value); if (!Number.isNaN(n)) put({ x: Math.min(1 - w, Math.max(0, n / 100)) }); }} /></label>
        <label className="pe-n"><span>Y %</span><input inputMode="numeric" value={pct(P0.y)} onChange={(e) => { const n = parseFloat(e.target.value); if (!Number.isNaN(n)) put({ y: Math.max(0, n / 100) }); }} /></label>
        <label className="pe-n"><span>{t('peIWidthPct')}</span><input inputMode="numeric" value={pct(w)} onChange={(e) => { const n = parseFloat(e.target.value); if (!Number.isNaN(n)) { const nw = Math.min(1, Math.max(0.02, n / 100)); put({ w: nw, x: Math.min(P0.x || 0, 1 - nw), ...(x.k === 'shape' && shapeLocked(x.shape) && !(phone && php) ? { h: nw } : {}) }); } }} /></label>
      </div>
      <p className="pe-h">{t('peILayer')}</p>
      <Tiles cols={4} label={t('peILayer')}>
        <Tile onClick={() => set({ z: 0 })} title="Shift+["><span>{t('peBack')}</span></Tile>
        <Tile onClick={() => set({ z: Math.max(0, (x.z || 0) - 1) })} title="["><span>{t('peIBackward')}</span></Tile>
        <Tile onClick={() => set({ z: (x.z || 0) + 1 })} title="]"><span>{t('peIForward')}</span></Tile>
        <Tile onClick={() => set({ z: top + 1 })} title="Shift+]"><span>{t('peFront')}</span></Tile>
      </Tiles>
      <Toggle label={t('v4Lock')} value={!!x.lock} onChange={(v) => set({ lock: v || undefined })} />
      {phone && php && <>
        <p className="pe-hint">{t('v4PhoneOwn')}</p>
        <button className="pe-wide" onClick={onCopyLayout}><Svg d={P.phone} /> {t('v4CopyLayout')}</button>
      </>}
      {phone && !php && <p className="pe-hint">{t('v4PhoneAuto')}</p>}
    </>
  );
}

function Click({ x, set, c, page }) {
  const l = x.link || {};
  const how = l.page ? 'page' : /^mailto:/.test(l.url || '') ? 'mail' : 'web';
  const target = l.page && c.pages.find((p) => p.id === l.page);
  const spots = target ? targetsOf(target).filter((y) => y.anchor && !(y.iid && y.iid === x.id)) : [];
  return (
    <>
      <Tiles cols={3} label={t('v4ClickHow')}>
        <Tile on={how === 'page'} onClick={() => set({ link: { page: (target || page).id, to: '' } })}><Svg d={P.page} size={20} /><span>{t('v4OpenPage')}</span></Tile>
        <Tile on={how === 'web'} onClick={() => set({ link: { url: how === 'web' ? l.url || '' : 'https://' } })}><Svg d={P.web} size={20} /><span>{t('v4WebAddr')}</span></Tile>
        <Tile on={how === 'mail'} onClick={() => set({ link: { url: 'mailto:' } })}><Svg d={P.mail} size={20} /><span>{t('v4Email')}</span></Tile>
      </Tiles>
      {how === 'page' && <>
        <p className="pe-h">{t('v4WhichPage')}</p>
        <div className="v4-list" role="group" aria-label={t('v4WhichPage')}>
          {c.pages.map((p, i) => <button key={p.id} aria-pressed={l.page === p.id} onClick={() => set({ link: { page: p.id, to: '' } })}><Svg d={P.page} />{pageLabel(p, i)}{p.id === page.id ? <small>{t('lkHere')}</small> : null}</button>)}
        </div>
        {spots.length > 0 && <>
          <p className="pe-h">{t('v4WhichSpot')}</p>
          <div className="v4-list" role="group" aria-label={t('v4WhichSpot')}>
            <button aria-pressed={!l.to} onClick={() => set({ link: { ...l, to: '' } })}>{t('v4PageTop')}</button>
            {spots.map((y) => <button key={y.bid + (y.iid || '')} aria-pressed={slugify(l.to || '') === y.anchor} onClick={() => set({ link: { ...l, to: y.anchor } })}><b>#{y.anchor}</b>{y.label ? <small>{y.label}</small> : null}</button>)}
          </div>
        </>}
        <p className="pe-hint">{t('v4SpotHint')}</p>
      </>}
      {how === 'web' && <TextField label={t('v4WebAddr')} value={l.url || ''} placeholder="https://" onChange={(v) => set({ link: { url: v.trim() } })} />}
      {how === 'mail' && <TextField label={t('v4EmailAddr')} value={(l.url || '').replace(/^mailto:/, '')} placeholder="you@example.com" onChange={(v) => set({ link: { url: 'mailto:' + v.trim() } })} />}
      <p className="pe-hint">{t('v4PreviewHint')}</p>
    </>
  );
}

export default function ItemPanel({ c, b, x, page, device, editBlock, act, custom, palette, media, onCopyLayout }) {
  const phone = device === 'phone';
  const set = (p) => editBlock(b.id, (bb) => ({ items: (bb.items || []).map((y) => {
    if (y.id !== x.id) return y;
    const n = { ...y, ...p }; Object.keys(p).forEach((k) => { if (p[k] === undefined) delete n[k]; }); return n;
  }) }));
  const s = x.s || {};
  const setS = (p) => set({ s: (() => { const n = { ...s, ...p }; Object.keys(n).forEach((k) => { if (n[k] == null || n[k] === '') delete n[k]; }); return Object.keys(n).length ? n : undefined; })() });
  const ph = x.ph;
  const setPh = (p) => set({ ph: { ...(x.ph || { x: x.x || 0, y: x.y || 0, w: x.w || 0.4 }), ...p } });
  // the font tiles show each font
  useEffect(() => {
    if (document.getElementById('pe-v4fonts')) return;
    const l = document.createElement('link'); l.id = 'pe-v4fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + FONTS.filter((f) => f.g && FONT_TILES.includes(f.id)).map((f) => 'family=' + f.g.split(':')[0]).join('&') + '&display=swap&text=' + encodeURIComponent('AaBbCcDdEeFfGgHhIiJjKkLlMmNnOoPpQqRrSsTtUuVvWwXxYyZz ()');
    document.head.appendChild(l);
  }, []);
  return (
    <div className="v4-panel">
      <div className="pe-ihead">
        <span className="pe-bico"><Svg d={KIND_ICON[x.k] || KIND_ICON.shape} /></span>
        <b>{x.name || kindName(x)}</b>
        <span className="pe-iact" role="group" aria-label={kindName(x)}>
          <button aria-label={t('peDuplicate')} title={t('peDuplicate') + ' (Ctrl+D)'} onClick={() => act('dup')}>⧉</button>
          <button aria-label={t('delete')} title={t('delete') + ' (Delete)'} className="del" onClick={() => act('rm')}><Icon name="trash" size={14} /></button>
        </span>
      </div>
      <Sec icon={P.content} title={t('v4Content')} find="content"><Content x={x} set={set} media={media} b={{ palette }} /></Sec>
      <Sec icon={P.look} title={t('v4Look')} find="look"><Look x={x} c={c} s={s} setS={setS} set={set} custom={custom} palette={palette} phone={phone} ph={b.php ? ph : null} setPh={setPh} /></Sec>
      <Sec icon={P.pos} title={t('v4Position')} find="position"><Position x={x} set={set} phone={phone} php={!!b.php} ph={ph} setPh={setPh} onCopyLayout={onCopyLayout} items={b.items || []} /></Sec>
      {x.k === 'btn' && <Sec icon={P.click} title={t('v4WhenClicked')} find="click"><Click x={x} set={set} c={c} page={page} /></Sec>}
      {x.k !== 'shape' && <div className="pe-tgroup pe-anchor">
        <label className="pe-h" htmlFor="v4-anchor">{t('peAnchor')}</label>
        <div className="pe-hash"><span aria-hidden="true">#</span><input id="v4-anchor" value={x.anchor || ''} placeholder="about" spellCheck="false" autoCapitalize="off" onChange={(e) => set({ anchor: e.target.value.replace(/^#/, '') || undefined })} /></div>
        <p className="pe-hint">{x.anchor ? t('inAnchorHint').replace('{x}', slugify(x.anchor)) : t('inAnchorNone')}</p>
      </div>}
    </div>
  );
}

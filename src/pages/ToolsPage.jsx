import { useEffect, useState } from 'react';
import { TOOLS, toolName } from '../components/Tools.jsx';
import { useApp } from '../lib/store.jsx';
import { t, L } from '../lib/i18n.jsx';
import { PageHead, AppTag } from '../components/ui.jsx';
import Icon from '../components/Icon.jsx';

// What each G10 squircle shows: a short glyph and a gradient shape.
const GLYPH = { hot: '?', tempo: 'BPM', key: 'A♭', sampler: '▦', note: '808', loud: 'LUFS', tap: 'TAP', calc: '♩=', tc: 'TC', export: 'MB' };
const sqOf = (id) => 'sq t' + Math.max(0, TOOLS.findIndex((x) => x.id === id)) % 10;

export default function ToolsPage() {
  const [app] = useApp();
  const [open, setOpen] = useState(null);
  const list = TOOLS.filter((x) => app === 'all' || x.apps.includes(app));
  const tool = TOOLS.find((x) => x.id === open);
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);
  return (
    <div className="page">
      <PageHead title={t('tools')} sub={t('toolsSub')} picker />
      <div className="tools stag" key={app}>
        {list.map((x, i) => {
          return (
            <button key={x.id} className="card tool-tile" style={{ '--i': i }} onClick={() => setOpen(x.id)}>
              <span className={sqOf(x.id)} aria-hidden="true"><b>{GLYPH[x.id] || '•'}</b></span>
              <span className="tool-txt"><b>{toolName(x)}</b><span className="mute">{L(x.d)}</span></span>
              <span className="tool-apps">{x.apps.map((a) => <AppTag key={a} app={a} />)}</span>
            </button>
          );
        })}
      </div>
      {tool && (
        <div className="dlg-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <section className="dlg pill-glass" role="dialog" aria-modal="true" aria-label={toolName(tool)}>
            <header className="dlg-h">
              <span className={sqOf(tool.id) + ' sm'} aria-hidden="true"><b>{GLYPH[tool.id] || '•'}</b></span>
              <div><b>{toolName(tool)}</b><span className="m mute">{L(tool.d)}</span></div>
              <button className="btn icon sm" onClick={() => setOpen(null)} aria-label={t('close')} autoFocus><Icon name="close" size={16} /></button>
            </header>
            <div className="dlg-b"><tool.C /></div>
          </section>
        </div>
      )}
    </div>
  );
}

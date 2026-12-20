import { useEffect, useState } from 'react';
import { toolName } from '../components/Tools.jsx';
import { toolsFor, toolById } from '../lib/toolSlots.js';
import { useApp } from '../lib/store.jsx';
import { t, L } from '../lib/i18n.jsx';
import { PageHead, AppTag, Portal } from '../components/ui.jsx';
import { libraryTabs } from '../lib/sections.js';
import Icon from '../components/Icon.jsx';
import { ToolArt } from '../components/Art.jsx';

// The tool dialog header keeps the short glyph; the tiles show what each tool measures.
const sqOf = (id) => 'sq t' + (Math.max(0, toolById(id) ? toolById(id).order : 0) % 10);

export default function ToolsPage() {
  const [app] = useApp();
  const [open, setOpen] = useState(null);
  const list = toolsFor(app);
  const tool = open ? toolById(open) : null;
  useEffect(() => {
    if (!open) return undefined;
    const k = (e) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k);
  }, [open]);
  return (
    <div className="page">
      <PageHead title={t('library')} sub={t('toolsSub')} tabs={libraryTabs('tools')} picker />
      <div className="tools stag" key={app}>
        {list.map((x, i) => {
          return (
            <button key={x.id} className="card tool-tile" style={{ '--i': i }} onClick={() => setOpen(x.id)}>
              <span className="sq" aria-hidden="true"><ToolArt id={x.id} /></span>
              <span className="tool-txt"><b>{toolName(x)}</b><span className="mute">{L(x.d)}</span></span>
              <span className="tool-apps">{x.apps.map((a) => <AppTag key={a} app={a} />)}</span>
            </button>
          );
        })}
      </div>
      {tool && (
        <Portal>
        <div className="dlg-wrap" onPointerDown={(e) => { if (e.target === e.currentTarget) setOpen(null); }}>
          <section className="dlg pill-glass" role="dialog" aria-modal="true" aria-label={toolName(tool)}>
            <header className="dlg-h">
              <span className={sqOf(tool.id) + ' sm'} aria-hidden="true"><b>{tool.glyph}</b></span>
              <div><b>{toolName(tool)}</b><span className="m mute">{L(tool.d)}</span></div>
              <button className="btn icon sm" onClick={() => setOpen(null)} aria-label={t('close')} autoFocus><Icon name="close" size={16} /></button>
            </header>
            <div className="dlg-b"><tool.C /></div>
          </section>
        </div>
        </Portal>
      )}
    </div>
  );
}

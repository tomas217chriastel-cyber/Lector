import { useEffect, useRef, useState } from 'react';
import { useProgress } from '../lib/store.jsx';
import { askClaude, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import FrameStrip from '../components/FrameStrip.jsx';
import { Rise, Send, Spark } from '../components/ui.jsx';

const SYSTEM = 'Si priateľský mentor pre úplného začiatočníka v After Effects a Premiere Pro. Odpovedaj po slovensky, krátko a konkrétne: kroky, názvy panelov a klávesové skratky (Win aj Mac). Ak ti pošlem snímky z videa, pochváľ čo je dobré a povedz, čo opraviť a ako. Žiadne známky.';
const STARTERS = ['Ako spravím plynulý pohyb?', 'Čo je anchor point?', 'Ako funguje Dynamic Link?', 'Prečo mi animácia trhá?'];

export default function Mentor() {
  const { p, change } = useProgress();
  const [ok, setOk] = useState(null);
  const [text, setText] = useState('');
  const [live, setLive] = useState(null);
  const [err, setErr] = useState('');
  const [video, setVideo] = useState(null);
  const [sel, setSel] = useState(0);
  const [attach, setAttach] = useState(true);
  const end = useRef(null);
  const abort = useRef(null);
  useEffect(() => { claudeAvailable().then(setOk); return () => abort.current && abort.current.abort(); }, []);
  useEffect(() => { end.current && end.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [p.chat.length, live]);

  const ask = async (q) => {
    q = q.trim(); if (!q || live !== null) return;
    setText(''); setErr('');
    const withFrames = !!(video && attach);
    const userMsg = { role: 'user', content: q, frames: withFrames ? video.frames.length : 0 };
    change((d) => { d.chat.push(userMsg); d.chat = d.chat.slice(-20); });
    const hist = [...p.chat, userMsg].slice(-12).map((m) => ({ role: m.role, content: m.content }));
    hist[0] = hist[0].role === 'user' ? hist[0] : null;
    const msgs = hist.filter(Boolean);
    const last = msgs[msgs.length - 1];
    last.content = SYSTEM + (withFrames ? `\n\n[Prikladám ${video.frames.length} snímok z videa ${video.name}, ${video.duration.toFixed(1)} s, časy: ${video.frames.map((f) => f.t.toFixed(1)).join(', ')} s]` : '') + '\n\nOtázka: ' + q;
    setLive('');
    abort.current = new AbortController();
    try {
      const a = await askClaude(msgs, { onText: ({ text }) => setLive(text), signal: abort.current.signal, images: withFrames ? video.frames.map((f) => f.blob) : undefined });
      change((d) => { d.chat.push({ role: 'assistant', content: a }); d.chat = d.chat.slice(-20); });
      if (withFrames) setAttach(false);
    } catch (x) { if (x && x.name !== 'AbortError') setErr(claudeErrorText(x)); }
    setLive(null);
  };
  const clear = () => change((d) => { d.chat = []; });

  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Mentor" /></h1>
        <p className="lead bi" style={{ animationDelay: '550ms' }}>Pýtaj sa čokoľvek o After Effects a Premiere. Môžeš priložiť svoje video a Claude sa pozrie na snímky.</p>
      </div>
      <section className="phi bi" style={{ animationDelay: '650ms' }}>
        <div className="glass" style={{ padding: 21, display: 'flex', flexDirection: 'column', minHeight: 560 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 13 }}>
            <span className="m mute"><Spark size={14} /> Claude · mentor</span>
            {p.chat.length > 0 && <button className="btn ghost sm" onClick={clear}>Nový rozhovor</button>}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: 610, display: 'flex', flexDirection: 'column', gap: 13, padding: '8px 0' }}>
            {ok === false && <div className="bubble-ai">Mentor tu zatiaľ nie je pripojený.</div>}
            {p.chat.length === 0 && ok !== false && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div className="bubble-ai">Ahoj! Som tvoj mentor. S čím ti pomôžem?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{STARTERS.map((s) => <button key={s} className="tag" style={{ cursor: 'pointer' }} onClick={() => ask(s)}>{s}</button>)}</div>
              </div>
            )}
            {p.chat.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'bubble-me' : 'bubble-ai'}>
                {m.content}{m.frames ? <div className="m mute" style={{ marginTop: 5 }}>+ {m.frames} snímok</div> : null}
              </div>
            ))}
            {live !== null && <div className="bubble-ai">{live || <span className="loader" />}</div>}
            <div ref={end} />
          </div>
          {err && <div className="coral" role="alert" style={{ padding: '8px 0' }}>{err}</div>}
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }} style={{ display: 'flex', gap: 8, paddingTop: 13 }}>
            <input className="input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} disabled={ok === false} aria-label="Otázka pre Clauda" />
            <button className="btn vi" type="submit" disabled={!text.trim() || live !== null || ok === false} aria-label="Odoslať"><Send /></button>
          </form>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="m vi">Priložiť video</div>
          <FrameStrip video={video} onVideo={(v) => { setVideo(v); setAttach(true); }} flagged={[]} sel={sel} onSel={setSel} />
          {video && <label className="m" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} /> Poslať snímky s ďalšou otázkou</label>}
        </div>
      </section>
    </div>
  );
}

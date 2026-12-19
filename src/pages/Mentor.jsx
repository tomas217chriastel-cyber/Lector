import { useEffect, useRef, useState } from 'react';
import { useProgress, useApp } from '../lib/store.jsx';
import { askClaude, claudeAvailable, claudeErrorText } from '../lib/platform.js';
import { appName } from '../data/index.js';
import { t, getLang, word } from '../lib/i18n.jsx';
import FrameStrip from '../components/FrameStrip.jsx';
import { PageHead, Send, Spark } from '../components/ui.jsx';
import { learnTabs } from '../lib/sections.js';

const STARTERS = {
  ae: [['How do I make smooth motion?', 'Ako spravím plynulý pohyb?'], ['What is the anchor point?', 'Čo je anchor point?'], ['Why does my animation stutter?', 'Prečo mi animácia trhá?']],
  pr: [['How do I cut on the beat?', 'Ako strihať na rytmus?'], ['What is Ripple Delete?', 'Čo je Ripple Delete?'], ['Best export settings?', 'Najlepšie nastavenia exportu?']],
  all: [['How do I make smooth motion?', 'Ako spravím plynulý pohyb?'], ['How do I cut on the beat?', 'Ako strihať na rytmus?'], ['How do I make my first beat?', 'Ako spravím prvý beat?']],
  fl: [['How do I make my first beat?', 'Ako spravím prvý beat?'], ['What does quantize do?', 'Čo robí kvantizácia?'], ['Why is my mix distorting?', 'Prečo mi mix skresľuje?']]
};

export default function Mentor({ page }) {
  const { p, change } = useProgress();
  const [app] = useApp();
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
  const sk = getLang() === 'sk';

  const ask = async (q) => {
    q = q.trim(); if (!q || live !== null) return;
    setText(''); setErr('');
    const withFrames = !!(video && attach);
    const userMsg = { role: 'user', content: q, frames: withFrames ? video.frames.length : 0 };
    change((d) => { d.chat.push(userMsg); d.chat = d.chat.slice(-20); });
    const hist = [...p.chat, userMsg].slice(-12).map((m) => ({ role: m.role, content: m.content }));
    while (hist.length && hist[0].role !== 'user') hist.shift();
    const last = hist[hist.length - 1];
    const progName = app === 'all' ? 'After Effects, Premiere Pro and FL Studio' : appName(app);
    const system = `You are a friendly mentor for a complete beginner in ${progName}. Answer in ${sk ? 'Slovak' : 'English'}, short and concrete: steps, panel names and shortcuts (Windows and Mac). If I send frames or a screenshot, say what works and what to fix and how. No grades.`;
    last.content = system + (withFrames ? `\n\n[${video.frames.length} image(s) attached from ${video.name}${video.image ? '' : ', ' + video.duration.toFixed(1) + ' s, at ' + video.frames.map((f) => f.t.toFixed(1)).join(', ') + ' s'}]` : '') + '\n\nQuestion: ' + q;
    setLive('');
    abort.current = new AbortController();
    try {
      const a = await askClaude(hist, { onText: ({ text: x }) => setLive(x), signal: abort.current.signal, images: withFrames ? video.frames.map((f) => f.blob) : undefined });
      change((d) => { d.chat.push({ role: 'assistant', content: a }); d.chat = d.chat.slice(-20); });
      if (withFrames) setAttach(false);
    } catch (x) { if (x && x.name !== 'AbortError') setErr(claudeErrorText(x)); }
    setLive(null);
  };

  return (
    <div className="page">
      <PageHead title={t('learn')} sub={t('mentorSub')} tabs={learnTabs(page)} picker />
      <section className="fib bi" style={{ animationDelay: '360ms' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', minHeight: 520 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 13 }}>
            <span className="m mute"><Spark size={14} /> Claude</span>
            {p.chat.length > 0 && <button className="btn ghost sm" onClick={() => change((d) => { d.chat = []; })}>{t('newChat')}</button>}
          </div>
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: 560, display: 'flex', flexDirection: 'column', gap: 13, padding: '8px 0' }}>
            {ok === false && (
              <div className="bubble-ai mentor-off">
                <b>{t('mentorOffT')}</b>
                <span>{t('mentorOffD')}</span>
                <a className="btn sm vi" href="#settings">{t('mentorOffB')}</a>
              </div>
            )}
            {p.chat.length === 0 && ok !== false && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
                <div className="bubble-ai">{t('hello')}</div>
                <div className="chips">{STARTERS[app].map((s) => <button key={s[0]} className="chip" onClick={() => ask(s[sk ? 1 : 0])}>{s[sk ? 1 : 0]}</button>)}</div>
              </div>
            )}
            {p.chat.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'bubble-me' : 'bubble-ai'}>
                {m.content}{m.frames ? <div className="m mute" style={{ marginTop: 5 }}>+ {m.frames} {word(m.frames, 'frame')}</div> : null}
              </div>
            ))}
            {live !== null && <div className="bubble-ai">{live || <span className="shimmer-line" role="status" aria-label={t('loading')} />}</div>}
            <div ref={end} />
          </div>
          {err && <div className="coral" role="alert" style={{ padding: '8px 0' }}>{err}</div>}
          <form onSubmit={(e) => { e.preventDefault(); ask(text); }} style={{ display: 'flex', gap: 8, paddingTop: 13 }}>
            <input className="input" style={{ flex: 1 }} value={text} onChange={(e) => setText(e.target.value)} disabled={ok === false} aria-label={t('question')} placeholder={t('question')} />
            <button className="btn vi" type="submit" disabled={!text.trim() || live !== null || ok === false} aria-label={t('send')} style={{ padding: '0 21px' }}><Send /></button>
          </form>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 13 }}>
          <div className="label" style={{ marginBottom: 0 }}>{t('attach')}</div>
          <FrameStrip video={video} onVideo={(v) => { setVideo(v); setAttach(true); }} flagged={[]} sel={sel} onSel={setSel} kind={app === 'fl' ? 'image' : 'video'} />
          {video && <label className="m" style={{ display: 'flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} /> {t('attachNext')}</label>}
        </div>
      </section>
    </div>
  );
}

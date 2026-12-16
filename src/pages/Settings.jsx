import { useState } from 'react';
import { useProgress, useOS } from '../lib/store.jsx';
import { effectiveFx } from '../lib/fx.js';
import { Rise, Check } from '../components/ui.jsx';

const FX = [
  ['auto', 'Automaticky', 'Plné efekty, na slabšom zariadení sa samy zoslabia.'],
  ['full', 'Plné', 'Zakrivenie, rozmazanie okrajov, farebný rozptyl, zrno a šošovka.'],
  ['lite', 'Menej efektov', 'Zakrivenie a šošovka ostanú, rozmazanie a zrno zmiznú.'],
  ['off', 'Vypnuté', 'Rovná mriežka bez animácií.']
];

function Option({ on, title, desc, onClick }) {
  return (
    <button className="crow" aria-pressed={on} onClick={onClick} style={{ width: '100%', padding: '13px 0' }}>
      <span className={'chk' + (on ? ' on' : '')}>{on && <Check />}</span>
      <span><span style={{ display: 'block', fontWeight: 600 }}>{title}</span><span className="m mute">{desc}</span></span>
    </button>
  );
}

export default function Settings() {
  const { p, change, reset, where } = useProgress();
  const [os, setOS] = useOS();
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  const fx = p.fx || 'auto';
  return (
    <div className="page">
      <div className="phi end">
        <h1 className="h-xl"><Rise text="Nastavenia" /></h1>
        <p className="lead bi" style={{ animationDelay: '550ms' }}>{where === 'account' ? 'Postup sa ukladá do tvojho účtu.' : 'Postup sa ukladá v tomto prehliadači.'}</p>
      </div>
      <section className="phi rev bi" style={{ animationDelay: '650ms' }}>
        <div className="h-m">Systém</div>
        <div>
          <Option on={os !== 'mac'} title="Windows" desc="Ctrl, Alt, Shift" onClick={() => setOS('win')} />
          <Option on={os === 'mac'} title="Mac" desc="Cmd, Opt, Shift" onClick={() => setOS('mac')} />
        </div>
      </section>
      <section className="phi rev bi" style={{ animationDelay: '750ms' }}>
        <div><div className="h-m">Efekty</div><div className="m mute" style={{ marginTop: 5 }}>Teraz: {FX.find((f) => f[0] === effectiveFx(fx))[1]}</div></div>
        <div>{FX.map(([id, t, d]) => <Option key={id} on={fx === id} title={t} desc={d} onClick={() => change((x) => { x.fx = id; })} />)}</div>
      </section>
      <section className="phi rev bi" style={{ animationDelay: '850ms' }}>
        <div className="h-m">Postup</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 13, alignItems: 'flex-start' }}>
          <p className="mute">Vymaže lekcie, skratky, testy, cvičenia, výzvy, sériu aj rozhovor s mentorom. Systém a efekty ostanú.</p>
          {!ask && !done && <button className="btn ghost" onClick={() => setAsk(true)}>Vymazať postup</button>}
          {ask && (
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }} role="alert">
              <span className="coral">Naozaj vymazať? Nedá sa to vrátiť.</span>
              <button className="btn sm" style={{ background: 'var(--coral)', color: '#0b0b0c' }} onClick={() => { reset(); setAsk(false); setDone(true); }}>Áno, vymazať</button>
              <button className="btn sm ghost" onClick={() => setAsk(false)}>Zrušiť</button>
            </div>
          )}
          {done && <span className="lime" role="status">Postup je vymazaný.</span>}
        </div>
      </section>
    </div>
  );
}

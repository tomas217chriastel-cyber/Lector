// FL Studio: top-up lessons so every goal (beats, edm, mix, sound) has its own path.
const T = (en, sk) => ({ en, sk });
const G = { win: T('Windows', 'Okná'), play: T('Playback', 'Prehrávanie'), roll: T('Piano roll', 'Piano roll'), file: T('File', 'Súbor') };

export const TAGS = {
  'fl-beat': ['beats', 'edm'], 'fl-melodia': ['sound', 'beats'], 'fl-playlist': ['edm', 'beats'], 'fl-mix': ['mix'],
  'fl-cloud': ['beats'], 'fl-rage': ['beats', 'sound'], 'fl-electroclash': ['edm', 'sound'], 'fl-chiptune': ['sound'],
  'fl-ukug': ['beats', 'edm'], 'fl-hiphop': ['beats'], 'fl-vokal': ['mix'],
  'fl-t-mix': ['mix'], 'fl-t-zanre': ['beats', 'edm'], 'fl-e-beat': ['beats'], 'fl-e-zaner': ['beats', 'edm'], 'fl-e-vokal': ['mix']
};

export const lessons = [
  {
    id: 'fl-808', goals: ['beats'], title: T('808s that hit', '808, ktoré búcha'), mins: 16,
    intro: T('Tune your 808 to the song, give it glides and make it heard on phone speakers.', 'Nalaď 808 do tóniny, pridaj glidy a sprav ho počuteľným aj v mobile.'),
    steps: [
      { t: T('Load an 808 sample into a sampler channel and open its Piano roll.', '808 sampel daj do sampler kanála a otvor jeho Piano roll.'), k: 'F7' },
      { t: T('Write the 808 notes on the song\'s root notes, following the kick.', 'Noty 808 píš na základné tóny skladby, podľa kopáka.') },
      { t: T('Turn on mono and Porta in the channel settings so notes glide.', 'V nastaveniach kanála zapni mono a Porta, noty sa budú kĺzať.') },
      { t: T('Slide notes: overlap two notes to get a glide between them.', 'Slide: prekry dve noty a vznikne medzi nimi glide.') },
      { t: T('Add saturation (Fruity Blood Overdrive or Soft Clipper) so it\'s heard on small speakers.', 'Pridaj saturáciu (Fruity Blood Overdrive alebo Soft Clipper), bude počuť aj na malých reproduktoroch.') },
      { t: T('Sidechain or cut the kick and 808 so they don\'t fight.', 'Sidechain alebo strih, aby sa kopák a 808 nebili.') }
    ],
    tips: [
      T('Check the 808 in mono and on phone speakers before you call it done.', 'Pred dokončením skontroluj 808 v mone a na mobile.'),
      T('Shorter 808s for fast flows, long ones for slow, open beats.', 'Kratšie 808 na rýchle flow, dlhé na pomalé otvorené beaty.')
    ],
    videos: [
      { t: '808 glide in FL Studio', q: 'FL Studio 808 glide slide tutorial' },
      { t: 'Making 808s hit', q: 'FL Studio how to make 808 hit harder 2026' }
    ],
    test: 'fl-t-plus', exercise: 'fl-e-808'
  },
  {
    id: 'fl-house', goals: ['edm'], title: T('House groove and sidechain', 'House groove a sidechain'), mins: 18,
    intro: T('Four-on-the-floor kick, offbeat hats and that pumping sidechain.', 'Rovný kopák, hi-haty na ťažkú dobu a pumpujúci sidechain.'),
    steps: [
      { t: T('Set tempo to 122–126 BPM.', 'Nastav tempo na 122–126 BPM.') },
      { t: T('Kick on every beat (steps 1, 5, 9, 13) in the Channel Rack.', 'Kopák na každú dobu (kroky 1, 5, 9, 13) v Channel Racku.'), k: 'F6' },
      { t: T('Open hat on the offbeats (3, 7, 11, 15), clap on 5 and 13.', 'Otvorený hi-hat na ľahké doby (3, 7, 11, 15), clap na 5 a 13.') },
      { t: T('Route the bass and chords to mixer tracks.', 'Basu a akordy pošli do mixéra.'), k: 'Ctrl + L|Cmd + L' },
      { t: T('Add Fruity Limiter in Compress mode on the bass and sidechain it to the kick.', 'Na basu daj Fruity Limiter v režime Compress a nastav sidechain z kopáka.'), k: 'F9' },
      { t: T('Or draw a volume dip with Fruity Peak Controller / an LFO tool shape.', 'Alebo nakresli pokles hlasitosti cez Fruity Peak Controller / LFO tvar.') }
    ],
    tips: [
      T('Swing in the Channel Rack makes hats groove instead of march.', 'Swing v Channel Racku rozhýbe hi-haty, nebudú pochodovať.'),
      T('Build tension: remove the kick for 8 bars before the drop.', 'Napätie: na 8 taktov pred dropom vyhoď kopák.')
    ],
    videos: [
      { t: 'House beat from scratch', q: 'FL Studio house beat tutorial 2026' },
      { t: 'Sidechain in FL Studio', q: 'FL Studio sidechain compression tutorial' }
    ],
    test: 'fl-t-plus', exercise: 'fl-e-house'
  },
  {
    id: 'fl-master', goals: ['mix'], title: T('Mastering and loudness', 'Mastering a hlasitosť'), mins: 16,
    intro: T('Make your track loud enough to compete, without crushing it, and check it like a pro.', 'Sprav skladbu dosť hlasnú, no nezničenú, a skontroluj ju ako profík.'),
    steps: [
      { t: T('Leave headroom: the master peaks around −6 dB before mastering.', 'Nechaj rezervu: master pred masteringom má špičky okolo −6 dB.'), k: 'F9' },
      { t: T('Gentle EQ on the master: cut mud around 200–400 Hz if needed.', 'Jemné EQ na masteri: ak treba, uber bahno okolo 200–400 Hz.') },
      { t: T('Glue with a soft compressor (2:1, slow attack).', 'Zlep jemným kompresorom (2:1, pomalý attack).') },
      { t: T('Last plugin: a limiter, ceiling at −1 dB true peak.', 'Posledný plugin: limiter, strop −1 dB true peak.') },
      { t: T('Measure loudness: streaming plays around −14 LUFS, so don\'t over-squash.', 'Zmeraj hlasitosť: streamovacie služby hrajú okolo −14 LUFS, neprepínaj to.') },
      { t: T('Compare with a reference track at the same loudness, then export WAV.', 'Porovnaj s referenčnou skladbou pri rovnakej hlasitosti a exportuj WAV.'), k: 'Ctrl + R|Cmd + R' }
    ],
    tips: [
      T('Louder always sounds “better” at first. Match levels before you judge.', 'Hlasnejšie znie najprv vždy „lepšie“. Pred posúdením zrovnaj hlasitosť.'),
      T('FL Studio\'s mastering tools can suggest a starting chain; you still decide.', 'Mastering nástroje vo FL Studiu vedia navrhnúť štart; rozhoduješ však ty.')
    ],
    videos: [
      { t: 'Mastering in FL Studio', q: 'FL Studio mastering tutorial beginners 2026' },
      { t: 'LUFS explained', q: 'LUFS loudness streaming explained music production' }
    ],
    test: 'fl-t-plus', exercise: 'fl-e-master'
  },
  {
    id: 'fl-synth', goals: ['sound'], title: T('Your first synth sound', 'Prvý vlastný syntezátorový zvuk'), mins: 18,
    intro: T('Build a bass, a pluck and a pad from one simple synth so presets stop being magic.', 'Z jedného syntezátora postav basu, pluck a pad, nech presety prestanú byť mágia.'),
    steps: [
      { t: T('Open the Plugin Picker and load 3x Osc (or any simple synth).', 'Otvor Plugin Picker a načítaj 3x Osc (alebo iný jednoduchý syntezátor).'), k: 'F8' },
      { t: T('Pick a saw wave: bright and full. Square: hollow. Sine: pure.', 'Vyber pílu: jasná a plná. Štvorec: dutý. Sínus: čistý.') },
      { t: T('Detune a second oscillator slightly for width.', 'Druhý oscilátor jemne rozlaď pre šírku.') },
      { t: T('Pluck: short volume envelope (fast attack, short decay, zero sustain).', 'Pluck: krátka obálka hlasitosti (rýchly attack, krátky decay, nulový sustain).') },
      { t: T('Pad: slow attack, long release, add reverb.', 'Pad: pomalý attack, dlhý release, pridaj reverb.') },
      { t: T('Move the filter cutoff while playing and record it as automation.', 'Počas hrania hýb cutoffom filtra a nahraj to ako automatizáciu.'), k: 'R' }
    ],
    tips: [
      T('Save your own presets with names you\'ll recognise later.', 'Svoje presety ukladaj s menami, ktoré neskôr spoznáš.'),
      T('Open a preset you love and turn each knob to learn what it does.', 'Otvor preset, ktorý máš rád, a krúť gombíkmi, nech vieš, čo robia.')
    ],
    videos: [
      { t: 'Synthesis basics', q: 'synthesis basics oscillator filter envelope FL Studio' },
      { t: 'Sound design in FL Studio', q: 'FL Studio sound design tutorial from scratch' }
    ],
    test: 'fl-t-plus', exercise: 'fl-e-synth'
  }
];

export const shortcuts = [
  [T('Browser', 'Prehliadač'), 'Alt + F8', 'Opt + F8', G.win],
  [T('Settings', 'Nastavenia'), 'F10', 'F10', G.win],
  [T('Open project', 'Otvoriť projekt'), 'Ctrl + O', 'Cmd + O', G.file],
  [T('Transpose octave up / down', 'Transpozícia o oktávu'), 'Ctrl + ↑ / Ctrl + ↓', 'Cmd + ↑ / Cmd + ↓', G.roll],
  [T('Quick quantize', 'Rýchla kvantizácia'), 'Ctrl + Q', 'Cmd + Q', G.roll],
  [T('Quick legato', 'Rýchle legato'), 'Ctrl + L', 'Cmd + L', G.roll],
  [T('Randomize', 'Náhodne'), 'Alt + R', 'Opt + R', G.roll],
  [T('Strum', 'Strum'), 'Alt + S', 'Opt + S', G.roll],
  [T('Arpeggiate', 'Arpeggio'), 'Alt + A', 'Opt + A', G.roll],
  [T('Chop', 'Rozsekať'), 'Alt + C', 'Opt + C', G.roll],
  [T('Select all', 'Vybrať všetko'), 'Ctrl + A', 'Cmd + A', G.roll]
].map(([a, w, m, group], i) => ({ id: 'fl-x' + (i + 1), a, w, m, group }));

export const tests = [
  {
    id: 'fl-t-plus', title: T('808s, house, synths and mastering', '808, house, syntézy a mastering'), lesson: 'fl-808',
    questions: [
      { type: 'choice', q: T('How do you get an 808 glide?', 'Ako dosiahneš 808 glide?'), opts: [T('Mono + Porta, overlapping notes', 'Mono + Porta, prekrývajúce sa noty'), T('More reverb', 'Viac reverbu'), T('Higher BPM', 'Vyššie BPM'), T('Export as MP3', 'Export do MP3')], a: 0, why: T('Porta slides pitch between overlapping notes.', 'Porta posúva výšku medzi prekrývajúcimi sa notami.') },
      { type: 'choice', q: T('Typical house tempo?', 'Typické tempo house?'), opts: ['122–126 BPM', '70–80 BPM', '140–150 BPM', '170–175 BPM'], a: 0, why: T('Four-on-the-floor around 124.', 'Rovný kopák okolo 124.') },
      { type: 'choice', q: T('Sidechain makes the bass…', 'Sidechain spraví, že basa…'), opts: [T('dip every time the kick hits', 'stíchne pri každom kopáku'), T('louder', 'je hlasnejšia'), T('stereo', 'je stereo'), T('detuned', 'je rozladená')], a: 0, why: T('That\'s the pumping feel.', 'To je ten pumpujúci pocit.') },
      { type: 'choice', q: T('Streaming services normalise to about…', 'Streamovacie služby normalizujú asi na…'), opts: ['−14 LUFS', '0 LUFS', '−30 LUFS', '+6 LUFS'], a: 0, why: T('Over-loud masters just get turned down.', 'Príliš hlasné mastery len stíšia.') },
      { type: 'choice', q: T('Which envelope makes a pluck?', 'Ktorá obálka spraví pluck?'), opts: [T('Fast attack, short decay, no sustain', 'Rýchly attack, krátky decay, bez sustainu'), T('Slow attack, long release', 'Pomalý attack, dlhý release'), T('Full sustain', 'Plný sustain'), T('No attack at all, long decay', 'Žiadny attack, dlhý decay')], a: 0, why: T('Slow attack and long release make a pad.', 'Pomalý attack a dlhý release spravia pad.') },
      { type: 'keys', q: T('Press the shortcut to show the Browser.', 'Stlač skratku pre Prehliadač.'), w: 'Alt + F8', m: 'Opt + F8', why: T('Samples, presets and plugins live there.', 'Tam sú samply, presety a pluginy.') },
      { type: 'choice', q: T('Last plugin on the master is usually…', 'Posledný plugin na masteri je zvyčajne…'), opts: [T('a limiter', 'limiter'), T('a reverb', 'reverb'), T('a chorus', 'chorus'), T('a synth', 'syntezátor')], a: 0, why: T('Ceiling around −1 dB true peak.', 'Strop okolo −1 dB true peak.') }
    ]
  }
];

export const exercises = [
  {
    id: 'fl-e-808', goals: ['beats'], title: T('808 pattern with glides', '808 pattern s glidmi'), mins: 30, lesson: 'fl-808', techniques: ['808', 'Porta', 'Saturation'],
    brief: T('An 8-bar trap loop where the 808 follows the chords and glides at least twice.', '8-taktová trap slučka, kde 808 ide podľa akordov a aspoň dvakrát sa skĺzne.'),
    hints: [T('Mono + Porta on the 808 channel.', 'Na 808 kanáli mono + Porta.'), T('Check it on phone speakers.', 'Skontroluj na mobile.')],
    checklist: [T('808 in key', '808 v tónine'), T('2+ glides', '2+ glidy'), T('Kick and 808 don\'t clash', 'Kopák a 808 sa nebijú'), T('Heard on small speakers', 'Počuť aj na malých reproduktoroch'), T('Exported WAV', 'Export WAV')]
  },
  {
    id: 'fl-e-house', goals: ['edm'], title: T('16-bar house loop', '16-taktová house slučka'), mins: 35, lesson: 'fl-house', techniques: ['Four-on-the-floor', 'Sidechain', 'Swing'],
    brief: T('Kick, offbeat hats, clap, bass and chords at 124 BPM with audible sidechain pumping.', 'Kopák, hi-haty na ľahké doby, clap, basa a akordy na 124 BPM s počuteľným sidechainom.'),
    hints: [T('Fruity Limiter in Compress mode, sidechain from the kick track.', 'Fruity Limiter v režime Compress, sidechain zo stopy kopáka.'), T('A little swing on the hats.', 'Trochu swingu na hi-hatoch.')],
    checklist: [T('124 BPM', '124 BPM'), T('Kick on every beat', 'Kopák na každú dobu'), T('Sidechain pumping', 'Pumpujúci sidechain'), T('16 bars', '16 taktov'), T('Exported WAV', 'Export WAV')]
  },
  {
    id: 'fl-e-master', goals: ['mix'], title: T('Master one of your songs', 'Zmasteruj jednu svoju skladbu'), mins: 40, lesson: 'fl-master', techniques: ['Limiter', 'LUFS', 'Reference'],
    brief: T('Take a finished beat, master it to about −10 to −14 LUFS with −1 dB true peak, and compare to a reference.', 'Vezmi hotový beat, zmasteruj ho na asi −10 až −14 LUFS s −1 dB true peak a porovnaj s referenciou.'),
    hints: [T('Leave headroom before the limiter.', 'Pred limiterom nechaj rezervu.'), T('Level-match the reference before judging.', 'Pred porovnaním zrovnaj hlasitosť referencie.')],
    checklist: [T('No clipping', 'Bez clippingu'), T('Loudness measured', 'Hlasitosť zmeraná'), T('Compared with a reference', 'Porovnané s referenciou'), T('Sounds good on phone and headphones', 'Znie dobre na mobile aj slúchadlách'), T('Exported WAV', 'Export WAV')]
  },
  {
    id: 'fl-e-synth', goals: ['sound'], title: T('Three sounds from zero', 'Tri zvuky od nuly'), mins: 35, lesson: 'fl-synth', techniques: ['Oscillators', 'Envelopes', 'Filter'],
    brief: T('From an empty synth, make a bass, a pluck and a pad, save them as presets and use them in 8 bars.', 'Z prázdneho syntezátora sprav basu, pluck a pad, ulož ich ako presety a použi v 8 taktoch.'),
    hints: [T('Start from a single saw wave every time.', 'Vždy začni jednou pílou.'), T('Automate the filter on the pad.', 'Na pade automatizuj filter.')],
    checklist: [T('Bass, pluck, pad', 'Basa, pluck, pad'), T('Made from scratch', 'Vyrobené od nuly'), T('Saved as presets', 'Uložené ako presety'), T('Filter automation', 'Automatizácia filtra'), T('Exported WAV', 'Export WAV')]
  }
];

export const challenges = [
  { t: T('One-sample beat', 'Beat z jedného samplu'), d: T('Make a whole beat by chopping one sample.', 'Sprav celý beat rozsekaním jedného samplu.'), mins: 20, lesson: 'fl-hiphop', goals: ['beats'] },
  { t: T('808 only bassline', 'Basa len z 808'), d: T('Eight bars, 808 and kick, nothing else, still groovy.', 'Osem taktov, len 808 a kopák, a stále to groovuje.'), mins: 15, lesson: 'fl-808', goals: ['beats'] },
  { t: T('Build and drop', 'Build a drop'), d: T('An 8-bar build with a riser into a 4-bar drop.', '8-taktový build s riserom do 4-taktového dropu.'), mins: 20, lesson: 'fl-house', goals: ['edm'] },
  { t: T('Mix with EQ only', 'Mix len cez EQ'), d: T('Make four tracks sit together using only EQ.', 'Zlaď štyri stopy len pomocou EQ.'), mins: 15, lesson: 'fl-mix', goals: ['mix'] },
  { t: T('Preset remake', 'Kópia presetu'), d: T('Copy a preset you like using an empty synth.', 'Napodob preset, ktorý sa ti páči, v prázdnom syntezátore.'), mins: 20, lesson: 'fl-synth', goals: ['sound'] },
  { t: T('Foley groove', 'Groove z ruchov'), d: T('Record 5 kitchen sounds and build a drum loop from them.', 'Nahraj 5 zvukov z kuchyne a postav z nich bicí loop.'), mins: 20, lesson: 'fl-synth', goals: ['sound'] }
];

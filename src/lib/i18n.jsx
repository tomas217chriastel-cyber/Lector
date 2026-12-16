import { useEffect } from 'react';
import { useProgress } from './store.jsx';

// English is the default; Slovak is the second language.
let cur = 'en';
export const getLang = () => cur;

// Pick the right language from { en, sk }; plain strings pass through.
export function L(x) {
  if (x && typeof x === 'object' && !Array.isArray(x) && 'en' in x) return x[cur] || x.en;
  return x;
}

// Slovak has three plural forms: 1 / 2–4 / 0 and 5+ (1 deň, 2 dni, 5 dní).
export function pluralForm(lang, n) {
  const a = Math.abs(n);
  if (lang === 'sk') return a === 1 ? 0 : a >= 2 && a <= 4 ? 1 : 2;
  return a === 1 ? 0 : 1;
}

const NOUNS = {
  day: [['day', 'days'], ['deň', 'dni', 'dní']],
  lesson: [['lesson', 'lessons'], ['lekcia', 'lekcie', 'lekcií']],
  step: [['step', 'steps'], ['krok', 'kroky', 'krokov']],
  min: [['min', 'min'], ['minúta', 'minúty', 'minút']],
  question: [['question', 'questions'], ['otázka', 'otázky', 'otázok']],
  item: [['item', 'items'], ['položka', 'položky', 'položiek']],
  result: [['result', 'results'], ['výsledok', 'výsledky', 'výsledkov']],
  shortcut: [['shortcut', 'shortcuts'], ['skratka', 'skratky', 'skratiek']],
  exercise: [['exercise', 'exercises'], ['cvičenie', 'cvičenia', 'cvičení']],
  test: [['test', 'tests'], ['test', 'testy', 'testov']],
  frame: [['frame', 'frames'], ['snímka', 'snímky', 'snímok']],
  clip: [['clip', 'clips'], ['klip', 'klipy', 'klipov']],
  badge: [['badge', 'badges'], ['odznak', 'odznaky', 'odznakov']],
  due: [['due', 'due'], ['na opakovanie', 'na opakovanie', 'na opakovanie']],
  correct: [['correct', 'correct'], ['správna', 'správne', 'správnych']]
};
export function word(n, noun, lang = cur) {
  const f = NOUNS[noun]; if (!f) return noun;
  const forms = f[lang === 'sk' ? 1 : 0];
  return forms[Math.min(pluralForm(lang, n), forms.length - 1)];
}
export const count = (n, noun) => n + ' ' + word(n, noun);

const STR = {
  home: ['Dashboard', 'Dashboard'], switchApp: ['switch', 'zmeniť'], programs: ['Programs', 'Programy'], ask2: ['Ask', 'Otázky'], lessons: ['Lessons', 'Lekcie'], shortcuts: ['Shortcuts', 'Skratky'], tests: ['Tests', 'Testy'],
  exercises: ['Exercises', 'Cvičenia'], mentor: ['Mentor', 'Mentor'], library: ['Library', 'Knižnica'], challenges: ['Challenges', 'Výzvy'], settings: ['Settings', 'Nastavenia'],
  ask: ['Ask Claude', 'Opýtaj sa Clauda'], more: ['More', 'Viac'], language: ['Language', 'Jazyk'],
  start: ['Start', 'Začať'], continue: ['Continue', 'Pokračovať'], done: ['Done', 'Hotovo'], new: ['New', 'Nové'], next: ['Next', 'Ďalej'], back: ['Back', 'Späť'],
  program: ['Program', 'Program'], lessonDone: ['Mark as done', 'Lekcia je hotová'], nextLesson: ['Next lesson', 'Ďalšia lekcia'],
  tips: ['Tips', 'Tipy'], videos: ['Videos', 'Videá'], tryIt: ['Try it', 'Vyskúšaj'], exercise: ['Exercise', 'Cvičenie'], test: ['Test', 'Test'],
  notFound: ['Not found.', 'Nenašlo sa.'], loading: ['Loading…', 'Načítavam…'],
  known: ['Known', 'Viem'], learning: ['Learning', 'Učím sa'], iKnow: ['I know it', 'Viem to'], dontKnow: ["Don't know", 'Neviem'], nextKey: ['Next', 'Ďalšia'],
  pressHere: ['Press the shortcut here', 'Stlač skratku sem'], pressed: ['You pressed', 'Stlačil si'], tryAgain: ['Try again.', 'Skús znova.'], correctBang: ['Correct', 'Správne'],
  all: ['All', 'Všetko'], quiz: ['Quiz', 'Kvíz'],
  passed: ['Passed', 'Splnené'], need80: ['80 % to pass', 'Na splnenie 80 %'], retry: ['Try again', 'Skúsiť znova'], why: ['Why', 'Prečo'], result: ['Result', 'Výsledok'],
  nextQ: ['Next question', 'Ďalšia otázka'], showAnswer: ['Show answer', 'Ukáž odpoveď'], checkOrder: ['Check order', 'Skontrolovať poradie'], belongsTo: ['goes to', 'patrí na'],
  pickAnswer: ['Pick an answer', 'Vyber odpoveď'], pressKeys: ['Press the shortcut', 'Stlač skratku'], putInOrder: ['Put in order', 'Zoraď'],
  answerIs: ['The answer is', 'Správne je'], review: ['To review', 'Na zopakovanie'], moreTests: ['All tests', 'Všetky testy'], repeatLesson: ['Lesson', 'Lekcia'],
  great: ['Great, you passed.', 'Výborne, máš to.'], ok: ['Good start. Review and try again.', 'Dobrý začiatok. Pozri chyby a skús znova.'], low: ['No worries. Go through the lesson and retry.', 'Nevadí. Prejdi si lekciu a skús znova.'],
  genTitle: ['New questions from Claude', 'Nové otázky od Clauda'], generate: ['Generate', 'Vygenerovať'], generating: ['Writing questions…', 'Píšem otázky…'], lastGen: ['Last generated', 'Posledný vygenerovaný'],
  brief: ['Brief', 'Zadanie'], checklist: ['Checklist', 'Kontrola'], feedback: ['Feedback', 'Spätná väzba'], sendClaude: ['Send to Claude', 'Pošli Claudovi'], looking: ['Claude is looking…', 'Claude pozerá…'],
  good: ['Works well', 'Podarilo sa'], fix: ['Fix', 'Oprav'], how: ['How', 'Ako na to'], markDone: ['Mark as done', 'Označiť ako hotové'], unmark: ['Done (undo)', 'Hotové (zrušiť)'],
  vDone: ['Done', 'Splnené'], vAlmost: ['Almost', 'Skoro'], vRedo: ['Once more', 'Ešte raz'], sent: ['Reviewed', 'Skontrolované'],
  upAudio: ['Upload your track (WAV or MP3)', 'Nahraj svoju skladbu (WAV alebo MP3)'], analysing: ['Measuring…', 'Meriam…'], listening: ['Claude is reading the sound…', 'Claude číta zvuk…'],
  seek: ['Jump to this point', 'Skoč na toto miesto'], audioPic: ['Waveform and spectrogram of your track', 'Priebeh a spektrogram tvojej skladby'], pause: ['Pause', 'Pauza'],
  errAudio: ['Cannot read this audio. Export WAV or MP3 from FL Studio.', 'Toto audio sa nedá prečítať. Exportuj WAV alebo MP3 z FL Studia.'], errAudioBig: ['The file is over 80 MB. Export a shorter part or an MP3.', 'Súbor má viac ako 80 MB. Exportuj kratšiu časť alebo MP3.'],
  a_peak: ['Peak', 'Špička'], a_loud: ['Loudness', 'Hlasitosť'], a_bpm: ['Tempo', 'Tempo'], a_bars: ['Length', 'Dĺžka'], a_stereo: ['Stereo', 'Stereo'], a_bal: ['Low / mid / high', 'Basy / stredy / výšky'], a_sil: ['Silence', 'Ticho'],
  aClip: ['It clips: lower the Master or the loudest channel.', 'Skresľuje: stiahni Master alebo najhlasnejší kanál.'], aHot: ['Very close to 0 dB. Leave a little headroom.', 'Tesne pri 0 dB. Nechaj trochu rezervy.'], aPeakOk: ['Clean, no clipping.', 'Čisté, bez skreslenia.'],
  aQuiet: ['Quite quiet. Fine for a draft; turn it up for a final.', 'Dosť potichu. Na skicu v poriadku, na finál pridaj.'], aLoud: ['Very loud: it may sound squashed.', 'Veľmi nahlas: môže znieť stlačene.'], aLoudOk: ['A healthy level for a demo.', 'Zdravá úroveň na demo.'],
  aTempo: ['Estimated from the drums.', 'Odhad podľa bicích.'], aTempoOk: ['Fits the genre.', 'Sedí na žáner.'], aTempoOff: ['This genre usually sits at', 'Tento žáner býva okolo'],
  aBarsW: ['bars', 'taktov'], aBarsOk: ['Long enough.', 'Dosť dlhé.'], aBarsShort: ['A bit short: the brief asks for', 'Trochu krátke: zadanie chce'],
  aPhase: ['Left and right cancel out: check stereo plugins.', 'Ľavý a pravý kanál sa rušia: skontroluj stereo pluginy.'], aMono: ['Basically mono. Fine, or pan a few sounds.', 'Prakticky mono. V poriadku, alebo rozpanuj pár zvukov.'], aWide: ['Has stereo space.', 'Má stereo priestor.'],
  aBoomy: ['Mostly bass. Check the 808 and kick level.', 'Väčšinou basy. Skontroluj hlasitosť 808 a kopáku.'], aHarsh: ['A lot of top end: hats may be too loud.', 'Veľa výšok: hi-haty môžu byť príliš nahlas.'], aBalOk: ['Balanced.', 'Vyvážené.'],
  aSilence: ['Silence at the start: trim it.', 'Ticho na začiatku: odstrihni ho.'],
  upVideo: ['Upload a video (.mp4)', 'Nahraj video (.mp4)'], upImage: ['Upload a screenshot', 'Nahraj screenshot'], reading: ['Reading…', 'Načítavam…'], other: ['Replace', 'Iné'],
  claudeFound: ['Claude found something here', 'Claude tu niečo našiel'], frameW: ['Frame', 'Snímka'],
  newChat: ['New chat', 'Nový rozhovor'], hello: ['Hi! What can I help you with?', 'Ahoj! S čím ti pomôžem?'], notConnected: ['The mentor is not connected here.', 'Mentor tu nie je pripojený.'],
  question: ['Your question', 'Tvoja otázka'], send: ['Send', 'Odoslať'], attach: ['Attach a video', 'Priložiť video'], attachNext: ['Send frames with the next question', 'Poslať snímky s ďalšou otázkou'],
  search: ['Search', 'Hľadať'], video: ['Video', 'Video'],
  today: ['Today', 'Dnes'], imDone: ["I'm done", 'Mám hotovo'], undoDone: ['Done (undo)', 'Splnené (zrušiť)'], open: ['Open', 'Otvoriť'], streak: ['Streak', 'Séria'], badges: ['Badges', 'Odznaky'],
  system: ['System', 'Systém'], effects: ['Effects', 'Efekty'], progress: ['Progress', 'Postup'], now: ['Now', 'Teraz'],
  fxAuto: ['Automatic', 'Automaticky'], fxFull: ['Full', 'Plné'], fxLite: ['Fewer', 'Menej'], fxOff: ['Off', 'Vypnuté'],
  resetInfo: ['Clears all progress. Language, system and effects stay.', 'Vymaže celý postup. Jazyk, systém a efekty ostanú.'], reset: ['Reset progress', 'Vymazať postup'],
  sure: ['Really? This cannot be undone.', 'Naozaj? Nedá sa to vrátiť.'], yes: ['Yes, reset', 'Áno, vymazať'], cancel: ['Cancel', 'Zrušiť'], resetDone: ['Progress cleared.', 'Postup je vymazaný.'],
  savedAccount: ['Saved to your account', 'Ukladá sa do účtu'], savedBrowser: ['Saved in this browser', 'Ukladá sa v prehliadači'],
  pageBroke: ['This page broke.', 'Táto stránka sa pokazila.'], backHome: ['Back home', 'Späť domov'],
  grid: ['Grid', 'Mriežka'], list: ['List', 'Zoznam'], cut: ['Click to cut', 'Klikni pre strih'], undo: ['Undo', 'Vrátiť'], play: ['Play', 'Prehrať'], stop: ['Stop', 'Stop'], genre: ['Genre', 'Žáner'], installApp: ['Install app', 'Nainštalovať appku'], velocity: ['Velocity', 'Velocity'], restore: ['Restore', 'Obnoviť'],
  errGeneric: ['Something went wrong.', 'Niečo sa nepodarilo.'], errGrant: ['Claude needs permission. Allow it in the dialog and try again.', 'Claude nemá povolenie. Povoľ ho v okne a skús znova.'],
  errBusy: ['Claude is busy. Try again in a moment.', 'Claude má veľa práce. Skús o chvíľu.'], errNA: ['Claude is not available here.', 'Claude tu nie je dostupný.'], errNoQ: ['Claude returned no questions. Try again.', 'Claude nevrátil otázky. Skús znova.'],
  errVideo: ['Cannot read the video. Try .mp4 (H.264).', 'Video sa nedá prečítať. Skús .mp4 (H.264).'], errImage: ['Cannot read the image.', 'Obrázok sa nedá prečítať.']
};
export function t(key) { const s = STR[key]; return s ? s[cur === 'sk' ? 1 : 0] : key; }

const KEYNAMES = { Space: ['Space', 'Medzerník'], 'Fwd Delete': ['Fwd Delete', 'Fwd Delete'] };
export const keyName = (k) => (KEYNAMES[k] ? KEYNAMES[k][cur === 'sk' ? 1 : 0] : k);

// Sets the language for the whole tree before children render.
export function LangRoot({ children }) {
  const { p } = useProgress();
  cur = p.lang === 'sk' ? 'sk' : 'en';
  useEffect(() => { document.documentElement.lang = cur; });
  return children;
}

export function useLang() {
  const { p, change } = useProgress();
  return [p.lang === 'sk' ? 'sk' : 'en', (v) => change((d) => { d.lang = v; })];
}

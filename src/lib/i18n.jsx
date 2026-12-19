import { useEffect } from 'react';
import { useProgress } from './store.jsx';
import { MORE } from './i18n-more.js';
import { PE } from './i18n-pe.js';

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
  portfolio: ['Portfolio', 'Portfólio'], learn: ['Learn', 'Učenie'], practise: ['Practise', 'Precvičovanie'], tools: ['Tools', 'Nástroje'],
  sections: ['Sections', 'Sekcie'], allPrograms: ['All programs', 'Všetky programy'], menu: ['Menu', 'Menu'],
  pfSearch: ['Search your work', 'Hľadaj vo svojej práci'], pfHint: ['Name, #tag, BPM, key, video, audio…', 'Názov, #tag, BPM, tónina, video, audio…'],
  pfEmptyT: ['Your portfolio starts here', 'Tu začína tvoje portfólio'], pfEmptyD: ['Drop renders, beats and images. Each one becomes a piece on the wall you can drag around.', 'Pusti sem rendre, beaty a obrázky. Každý sa stane kúskom steny, ktorú môžeš ťahať.'],
  pfAdd: ['Add work', 'Pridať prácu'], pfMatch: ['matches', 'zhody'], pfNone: ['Nothing matches.', 'Nič sa nenašlo.'], pfDrag: ['Drag or hold the middle mouse button to move', 'Ťahaj alebo drž stredné tlačidlo myši'],
  pfExport: ['Export portfolio page', 'Exportovať stránku portfólia'], pfPin: ['Pin to centre', 'Pripnúť do stredu'], pfUnpin: ['Unpin', 'Odopnúť'],
  pfOpen: ['Open in library', 'Otvoriť v knižnici'], prev: ['Previous', 'Predošlá'], volume: ['Volume', 'Hlasitosť'],
  nowPlaying: ['Now playing', 'Práve hrá'], hot: ['Hot right now', 'Práve frčí'], toolsSub: ['Small helpers for tempo, keys, loudness and time.', 'Malí pomocníci na tempo, tóniny, hlasitosť a čas.'],
  learnSub: ['Lessons, shortcuts and a mentor for all three programs.', 'Lekcie, skratky a mentor pre všetky tri programy.'], practiseSub: ['Tests, exercises, daily challenges and a quiz.', 'Testy, cvičenia, denné výzvy a kvíz.'],
  home: ['Portfolio', 'Portfólio'], switchApp: ['switch', 'zmeniť'], programs: ['Programs', 'Programy'], ask2: ['Ask', 'Otázky'], lessons: ['Lessons', 'Lekcie'], shortcuts: ['Shortcuts', 'Skratky'], tests: ['Tests', 'Testy'],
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
  upSong: ['Upload a song (WAV or MP3)', 'Nahraj skladbu (WAV alebo MP3)'],
  fromLibrary: ['From your library', 'Z tvojej knižnice'],
  inLibrary: ['In your library', 'V knižnici'],
  saveLibrary: ['Save to library', 'Uložiť do knižnice'],
  tooShort: ['Too short or too quiet to measure.', 'Príliš krátke alebo tiché na meranie.'],
  measured: ['measured', 'namerané'],
  tempoHint: ['Half or double time can sound right too: tap the one you count.', 'Polovičné alebo dvojnásobné tempo môže tiež sedieť: vyber, ktoré počítaš.'],
  playClick: ['Play with click', 'Prehrať s klikom'],
  copy: ['Copy', 'Kopírovať'],
  major: ['major', 'dur'],
  minor: ['minor', 'mol'],
  relative: ['relative', 'paralelná'],
  confidence: ['Confidence', 'Istota'],
  scaleNotes: ['Scale notes', 'Tóny stupnice'],
  keyHint: ['In FL: Piano roll → Helpers → Scale highlighting.', 'V FL: Piano roll → Helpers → Scale highlighting.'],
  orMaybe: ['Close second:', 'Tesne druhá:'],
  upBeat: ['Upload a beat or loop', 'Nahraj beat alebo loop'],
  sensitivity: ['Sensitivity', 'Citlivosť'],
  slice: ['Slice', 'Výrez'],
  download: ['Download', 'Stiahnuť'],
  noHits: ['No hits found. Raise the sensitivity.', 'Nenašli sa údery. Zvýš citlivosť.'],
  saveAll: ['Save all to library', 'Uložiť všetko do knižnice'],
  downloadAll: ['Download all', 'Stiahnuť všetko'],
  samplerHint: ['Tap pads or use the keys shown. Drag the WAVs into FL Studio (FPC or Channel Rack).', 'Ťukaj na pady alebo použi klávesy. WAV-ky pretiahni do FL Studia (FPC alebo Channel Rack).'],
  upOneShot: ['Upload an 808 or one-shot', 'Nahraj 808 alebo one-shot'],
  inTune: ['In tune.', 'Naladené.'],
  tuneBy: ['Tune it by', 'Dolaď o'],
  cents: ['cents (Channel settings → Pitch)', 'centov (Channel settings → Pitch)'],
  noteHint: ['Set this as the root note so the piano roll plays it in key.', 'Nastav ho ako root note, aby piano roll hral v tónine.'],
  refTone: ['Reference tone', 'Referenčný tón'],
  clips: ['clips', 'skresľuje'],
  loudHint: ['Platforms turn loud songs down, so louder is not better. Positive = you are quieter than the target.', 'Platformy hlasné skladby stíšia, hlasnejšie nie je lepšie. Plus = si tichší ako cieľ.'],
  taps: ['taps', 'ťuknutí'],
  tapHere: ['tap here or press T', 'ťukni sem alebo stlač T'],
  metronome: ['Metronome', 'Metronóm'],
  tapHint: ['Tap at least 4 times. It forgets taps after 2 seconds of silence.', 'Ťukni aspoň 4-krát. Po 2 s ticha začne odznova.'],
  note: ['Note', 'Nota'],
  dotted: ['dotted', 'bodkovaná'],
  triplet: ['triplet', 'triola'],
  frames: ['frames', 'snímky'],
  calcHint: ['Use ms for delay and reverb times; frames to cut video on the beat.', 'ms použi na delay a reverb; snímky na strih videa do rytmu.'],
  barIs: ['One bar is', 'Jeden takt je'],
  timecode: ['Timecode', 'Timecode'],
  seconds: ['seconds', 'sekúnd'],
  ndf: ['non-drop frame', 'non-drop frame'],
  tcHint: ['Type a timecode or a frame count; the other updates.', 'Napíš timecode alebo počet snímok; druhé sa prepočíta.'],
  minutes: ['minutes', 'minút'],
  audioW: ['Audio', 'Zvuk'],
  mustFit: ['Must fit in', 'Musí sa zmestiť do'],
  useBitrate: ['To fit, use a video bitrate of', 'Aby sa zmestil, použi video bitrate'],
  tool: ['Tool', 'Nástroj'],
  yourFile: ['Your file', 'Tvoj súbor'],
  askAbout: ['Ask anything about', 'Opýtaj sa čokoľvek o'],
  project: ['Project', 'Projekt'],
  file: ['File', 'Súbor'],
  close: ['Close', 'Zavrieť'],
  libSub: ['Your assets, references, renders, samples and projects. Tag them into collections or lay them out on a moodboard. Stored on this device.', 'Tvoje assety, referencie, rendery, samply a projekty. Označ ich štítkami do kolekcií alebo ich rozlož na moodboard. Uložené v tomto zariadení.'],
  saving: ['Saving', 'Ukladám'],
  libAdd: ['Add files: drop them here or tap', 'Pridaj súbory: pretiahni ich sem alebo ťukni'],
  libTypes: ['Audio, video, images, .flp, .aep, .prproj, .zip', 'Audio, video, obrázky, .flp, .aep, .prproj, .zip'],
  k_audio: ['Audio', 'Audio'],
  k_video: ['Video', 'Video'],
  k_image: ['Images', 'Obrázky'],
  k_project: ['Projects', 'Projekty'],
  k_other: ['Other', 'Iné'],
  libEmpty: ['Nothing here yet. Files you upload in exercises and tools land here too.', 'Zatiaľ nič. Pribudnú sem aj súbory z cvičení a nástrojov.'],
  filesW: ['files', 'súborov'],
  projectHint: ['Download it and open it in the program.', 'Stiahni ho a otvor v programe.'],
  src_library: ['added here', 'pridané tu'],
  src_exercise: ['from an exercise', 'z cvičenia'],
  src_tool: ['from a tool', 'z nástroja'],
  src_sampler: ['from the sampler', 'zo samplera'],
  delete: ['Delete', 'Vymazať'],
  deleteQ: ['Delete', 'Vymazať'],
  libListening: ['Listening for tempo and key…', 'Zisťujem tempo a tóninu…'],
  noTempo: ['no steady tempo', 'bez stáleho tempa'],
  libIntoTag: ['New uploads go into', 'Nové súbory pôjdu do'],
  libView: ['View', 'Zobrazenie'],
  libGrid: ['Grid', 'Mriežka'],
  libBoard: ['Moodboard', 'Moodboard'],
  tags: ['Tags', 'Štítky'],
  allTags: ['All tags', 'Všetky štítky'],
  addTag: ['+ tag', '+ štítok'],
  removeTag: ['Remove tag', 'Odstrániť štítok'],
  libNote: ['Note', 'Poznámka'],
  libColor: ['Colour', 'Farba'],
  libNoteHint: ['Write an idea…', 'Napíš nápad…'],
  libBoardHint: ['Drag to arrange, corner to resize. Each tag has its own board.', 'Ťahaj a usporiadaj, rohom zmeníš veľkosť. Každý štítok má vlastný board.'],
  k_note: ['Notes', 'Poznámky'],
  k_color: ['Colour', 'Farba'],
  src_board: ['moodboard', 'moodboard'],
  hotRight: ['Right.', 'Správne.'],
  hotNot: ['Not quite.', 'Nie celkom.'],
  hotNext: ['Next', 'Ďalšia'],
  hotTag: ['HOT', 'FRČÍ'],
  syncNav: ['Sync devices', 'Synchronizácia'],
  syncTitle: ['Sync', 'Synchronizácia'],
  syncSub: ['Move your progress between PC and phone. No account, nothing stored on a server.', 'Prenes postup medzi PC a mobilom. Bez účtu, nič sa neukladá na server.'],
  syncSend: ['Send from this device', 'Pošli z tohto zariadenia'],
  syncSendInfo: ['Scan the code with your phone, or send yourself the link. Opening it shows what will be copied before anything changes.', 'Naskenuj kód mobilom alebo si pošli odkaz. Po otvorení uvidíš, čo sa prenesie, skôr než sa niečo zmení.'],
  syncQr: ['QR code with your sync link', 'QR kód so synchronizačným odkazom'],
  syncTooBig: ['Too much progress for one QR code; copy or email the link instead.', 'Postupu je na QR kód priveľa; skopíruj alebo pošli odkaz.'],
  syncCopy: ['Copy link', 'Kopírovať odkaz'],
  syncMail: ['Email it to me', 'Poslať e-mailom'],
  share: ['Share', 'Zdieľať'],
  copied: ['Copied', 'Skopírované'],
  syncMailSubj: ['My Lector progress', 'Môj postup v Lectore'],
  syncShareText: ['Open this on your other device to sync Lector:', 'Otvor to na druhom zariadení a zosynchronizuj Lector:'],
  syncGet: ['Receive here', 'Prijmi tu'],
  syncGetInfo: ['Got a link from your other device? Open it, or paste it here.', 'Máš odkaz z druhého zariadenia? Otvor ho alebo ho vlož sem.'],
  syncPaste: ['Paste the sync link', 'Vlož synchronizačný odkaz'],
  syncLoad: ['Load', 'Načítať'],
  syncFound: ['Progress from your other device', 'Postup z tvojho druhého zariadenia'],
  syncDays: ['active days', 'aktívnych dní'],
  syncMerge: ['Merge (recommended)', 'Zlúčiť (odporúčané)'],
  syncReplace: ['Replace mine', 'Nahradiť môj'],
  syncMergeInfo: ['Merge keeps the best of both: finished lessons, best test scores, known shortcuts.', 'Zlúčenie ponechá to najlepšie z oboch: hotové lekcie, najlepšie skóre, naučené skratky.'],
  syncMerged: ['✓ Merged. Both devices now share this progress once you sync back.', '✓ Zlúčené. Spätnou synchronizáciou budú mať oba rovnaký postup.'],
  syncReplaced: ['✓ Replaced with the other device’s progress.', '✓ Nahradené postupom z druhého zariadenia.'],
  syncBad: ['That link or file isn’t a Lector sync.', 'Tento odkaz alebo súbor nie je zo synchronizácie Lectora.'],
  syncBackup: ['Full backup, with your Library', 'Celá záloha aj s knižnicou'],
  syncBackupInfo: ['One file with progress and every Library file. Save it to OneDrive, Google Drive or a USB stick, then restore on the other device.', 'Jeden súbor s postupom a všetkými súbormi z knižnice. Ulož ho na OneDrive, Google Drive alebo USB a obnov na druhom zariadení.'],
  syncDownload: ['Download backup', 'Stiahnuť zálohu'],
  syncRestore: ['Restore backup', 'Obnoviť zálohu'],
  syncRestored: ['✓ Restored: progress merged, {n} new files added.', '✓ Obnovené: postup zlúčený, pridaných {n} súborov.'],
  resetTaps: ['Clear taps', 'Vymazať ťuknutia'],
  typeKeys: ['Or type it: ctrl shift s', 'Alebo napíš: ctrl shift s'],
  typeKeysMac: ['Or type it: cmd shift s', 'Alebo napíš: cmd shift s'],
  typeAnswer: ['Type the shortcut', 'Napíš skratku'],
  check: ['Check', 'Over'],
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
  savedAccount: ['Saved to your account', 'Ukladá sa do účtu'], savedBrowser: ['Saved in this browser', 'Ukladá sa v prehliadači'], savedMultiflow: ['Synced with your Multiflow account', 'Synchronizuje sa s tvojím účtom Multiflow'],
  pageBroke: ['This page broke.', 'Táto stránka sa pokazila.'], backHome: ['Back home', 'Späť domov'],
  grid: ['Grid', 'Mriežka'], list: ['List', 'Zoznam'], cut: ['Click to cut', 'Klikni pre strih'], undo: ['Undo', 'Vrátiť'], play: ['Play', 'Prehrať'], stop: ['Stop', 'Stop'], genre: ['Genre', 'Žáner'], installApp: ['Install app', 'Nainštalovať appku'], desktopShortcut: ['Desktop shortcut', 'Odkaz na plochu'], shortcutHint: ['Downloads a small file. Open it once and a Lector icon appears on your desktop. If Windows warns you, choose More info, then Run anyway.', 'Stiahne malý súbor. Otvor ho raz a na ploche sa objaví ikona Lector. Ak Windows upozorní, zvoľ Ďalšie informácie a potom Spustiť aj tak.'], velocity: ['Velocity', 'Velocity'], restore: ['Restore', 'Obnoviť'],
  errGeneric: ['Something went wrong.', 'Niečo sa nepodarilo.'], errGrant: ['Claude needs permission. Allow it in the dialog and try again.', 'Claude nemá povolenie. Povoľ ho v okne a skús znova.'],
  errBusy: ['Claude is busy. Try again in a moment.', 'Claude má veľa práce. Skús o chvíľu.'], errNA: ['Claude is not available here.', 'Claude tu nie je dostupný.'], errNoQ: ['Claude returned no questions. Try again.', 'Claude nevrátil otázky. Skús znova.'],
  errVideo: ['Cannot read the video. Try .mp4 (H.264).', 'Video sa nedá prečítať. Skús .mp4 (H.264).'], errImage: ['Cannot read the image.', 'Obrázok sa nedá prečítať.']
};
Object.assign(STR, MORE, PE);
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

// Úroveň 1 is complete. Higher levels list their lessons as a plan (locked: true).
export const LESSONS = [
  {
    id: 'rozhranie', level: 1, title: 'Rozhranie a prvý projekt', mins: 12, demo: 'interface',
    intro: 'Spoznáš panely After Effects a založíš kompozíciu presne podľa zadania: 1920 × 1080, 25 fps.',
    steps: [
      { t: 'Otvor After Effects a založ nový projekt.', k: 'Ctrl + Alt + N|Cmd + Opt + N' },
      { t: 'Vytvor novú kompozíciu.', k: 'Ctrl + N|Cmd + N' },
      { t: 'Nastav Width 1920, Height 1080, Frame Rate 25 a Duration 0:00:15:00. Daj jej názov „Hlavna“.' },
      { t: 'Importuj obrázok alebo video do panelu Project.', k: 'Ctrl + I|Cmd + I' },
      { t: 'Pretiahni súbor z panelu Project do časovej osi (Timeline). Vznikne vrstva.' },
      { t: 'Ulož projekt do vlastného priečinka.', k: 'Ctrl + S|Cmd + S' }
    ],
    tips: [
      'Panel Project je sklad súborov, Composition je plátno, Timeline je čas a vrstvy.',
      'Nastavenia kompozície kedykoľvek zmeníš cez Ctrl + K (Mac: Cmd + K).',
      'Ukladaj často. After Effects vie spadnúť práve vtedy, keď sa ti darí.'
    ],
    videos: [
      { t: 'Rozhranie: panely, workspaces a navigácia', id: 'KgKp8P8C7-w', by: 'Matt Dombrowski' },
      { t: 'Úvod do After Effects za pár minút', id: 'cJ81uVc6NGg', by: 'Manuel does Motion' },
      { t: 'Ako založiť kompozíciu a nastavenia', id: '1sfor5x2B4s', by: 'Matt Dombrowski' }
    ],
    test: 't-rozhranie', exercise: 'e-logo'
  },
  {
    id: 'vrstvy', level: 1, title: 'Vrstvy a Transform', mins: 14, demo: 'layers',
    intro: 'Každá vrstva má päť základných vlastností. Naučíš sa ich rýchlo otvoriť jedným písmenom.',
    steps: [
      { t: 'Vytvor solid vrstvu a vyber farbu.', k: 'Ctrl + Y|Cmd + Y' },
      { t: 'Vyber vrstvu a stlač P. Ukáže sa iba Position.', k: 'P' },
      { t: 'Postupne skús S (Scale), R (Rotation), T (Opacity) a A (Anchor Point).', k: 'S' },
      { t: 'So Shift pridáš ďalšiu vlastnosť k už otvorenej, napríklad P a potom Shift + S.', k: 'Shift + S' },
      { t: 'Nástrojom Pan Behind presuň anchor point do stredu tvaru, okolo ktorého sa má otáčať.', k: 'Y' },
      { t: 'Duplikuj vrstvu a porovnaj, čo sa stane pri zmene Scale.', k: 'Ctrl + D|Cmd + D' }
    ],
    tips: [
      'Anchor point je bod, okolo ktorého sa vrstva otáča a zväčšuje.',
      'Vrstva hore v časovej osi je v obraze vpredu.',
      'Kliknutím na reťaz pri Scale odomkneš pomer strán, takže zmeníš šírku a výšku zvlášť.'
    ],
    videos: [
      { t: 'Ako používať anchor point', id: 'Np2azs-9ITo', by: 'MediaTech Institute' },
      { t: 'Presun anchor pointu (rotácia a scale)', id: 'GVmvxIAOTWw', by: 'Michael Bullo' },
      { t: 'Transform vlastnosti v praxi', id: 'jgL8WqxU50A', by: 'Dave Gamez' }
    ],
    test: 't-rozhranie', exercise: 'e-logo'
  },
  {
    id: 'keyframy', level: 1, title: 'Keyframy a Easy Ease', mins: 14, demo: 'ease',
    intro: 'Animuj pohyb tak, aby spomalil na začiatku aj na konci. Rozdiel medzi robotickým a živým pohybom sú dve kliknutia.',
    steps: [
      { t: 'Vyber vrstvu a stlač P. Ukáže sa Position.', k: 'P' },
      { t: 'Na začiatku časovej osi klikni na stopky pri Position. Vznikne prvý keyframe.' },
      { t: 'Posuň ukazovateľ času o 1 sekundu a pohni vrstvou. Vznikne druhý keyframe.' },
      { t: 'Označ oba keyframy a pridaj Easy Ease.', k: 'F9' },
      { t: 'Stlač U a uvidíš všetky vlastnosti, ktoré majú keyframy.', k: 'U' },
      { t: 'Prehraj náhľad a porovnaj pohyb pred a po.', k: 'Medzerník' }
    ],
    tips: [
      'Bez Easy Ease ide pohyb stále rovnakou rýchlosťou a pôsobí roboticky.',
      'K a J skáču na ďalší a predošlý keyframe.',
      'Keyframy s Easy Ease majú tvar presýpacích hodín.'
    ],
    videos: [
      { t: 'Keyframy, Easy Ease a Graph Editor za 3 minúty', id: 'u42-sPQ_6Co', by: 'Tauseef Ahmed' },
      { t: 'Animácia s keyframami pre začiatočníkov', id: '27q2gQaDmTA', by: 'Digital Design Made Easy' },
      { t: 'Easy Ease, Bezier a Graph Editor', id: 'SxQ9RIBV85s', by: 'Maria USA' }
    ],
    test: 't-keyframy', exercise: 'e-lopta'
  },
  {
    id: 'graph', level: 1, title: 'Graph Editor', mins: 16, demo: 'graph',
    intro: 'Graph Editor ukáže rýchlosť pohybu ako krivku. Keď ju vytiahneš do vrchu, pohyb bude mať šťavu.',
    steps: [
      { t: 'Označ vlastnosť s keyframami, napríklad Position.' },
      { t: 'Otvor Graph Editor.', k: 'Shift + F3' },
      { t: 'Prepni na Speed Graph (pravý klik do grafu, Edit Speed Graph).' },
      { t: 'Označ keyframy a pridaj Easy Ease, krivka sa zmení na oblúk.', k: 'F9' },
      { t: 'Ťahaj žlté úchyty do strán. Čím dlhšie, tým prudšie zrýchlenie v strede.' },
      { t: 'Prehraj náhľad a skús ešte výraznejšiu krivku.', k: 'Medzerník' }
    ],
    tips: [
      'Speed Graph ukazuje rýchlosť, Value Graph hodnotu. Začiatočníkovi stačí Speed Graph.',
      'Vysoký úzky vrchol znamená rýchly švih v strede pohybu.',
      'Graph Editor vypneš rovnakou skratkou, Shift + F3.'
    ],
    videos: [
      { t: 'Graph Editor vysvetlený', id: 'zC8Ss6YuDyE', by: 'Camila Lachman' },
      { t: 'Graph Editor: rýchly návod', id: 'CMbywoJjS4A', by: 'Manuel does Motion' },
      { t: 'Tech Talks: Graph Editor', id: 'wVUIOeoLLP0', by: 'Matt Dombrowski' }
    ],
    test: 't-keyframy', exercise: 'e-lopta'
  },
  {
    id: 'text', level: 1, title: 'Animácia textu', mins: 18, demo: 'text',
    intro: 'Text v After Effects sa dá animovať písmeno po písmene. Vyskúšaš presety aj vlastný Text Animator.',
    steps: [
      { t: 'Vyber nástroj Text a klikni do kompozície. Napíš slovo.', k: 'Ctrl + T|Cmd + T' },
      { t: 'V paneli Character nastav písmo, veľkosť a farbu.' },
      { t: 'Otvor Effects & Presets a vyhľadaj „Typewriter“. Pretiahni ho na textovú vrstvu.' },
      { t: 'Stlač U a posuň druhý keyframe, aby písanie trvalo dlhšie alebo kratšie.', k: 'U' },
      { t: 'Na novom texte rozbaľ Text, klikni Animate a pridaj Opacity. Nastav Opacity 0 %.' },
      { t: 'Animuj Range Selector, Start z 0 na 100 %. Písmená sa objavia postupne.' }
    ],
    tips: [
      'Presety sú rýchle, vlastný Animator ti dá kontrolu.',
      'Pri Range Selector skús v Advanced zmeniť Shape na Ramp Up pre mäkší nástup.',
      'Text je vektor, môžeš ho zväčšiť bez straty kvality.'
    ],
    videos: [
      { t: 'Základy animácie textu', id: 'AHF_KSMTuIY', by: 'NoSleepCreative' },
      { t: 'Text a Range Selector', id: '7DHxrkh_v0Q', by: 'Will Johnson' },
      { t: 'Animácia textu cez Range Selector', id: 'X0-zeH6rV3g', by: 'ImanGlobal' }
    ],
    test: 't-text-premiere', exercise: 'e-pisaci'
  },
  {
    id: 'premiere', level: 1, title: 'Premiere Pro a Dynamic Link', mins: 20, demo: 'premiere',
    intro: 'Zostrihaj zábery v Premiere Pro a vlož do nich animáciu z After Effects bez renderovania cez Dynamic Link.',
    steps: [
      { t: 'V Premiere Pro založ projekt a importuj zábery.', k: 'Ctrl + I|Cmd + I' },
      { t: 'Pretiahni prvý klip na časovú os. Vznikne sekvencia s rovnakým rozlíšením.' },
      { t: 'Nástrojom Razor rozstrihni klip a nepotrebné časti zmaž.', k: 'C' },
      { t: 'Vráť sa k výberu a posúvaj klipy.', k: 'V' },
      { t: 'Vyber klipy, pravý klik, „Replace With After Effects Composition“. Otvorí sa After Effects s prepojenou kompozíciou.' },
      { t: 'Ulož After Effects. Zmena sa sama ukáže v Premiere. Exportuj ako H.264, 1920 × 1080, 25 fps.', k: 'Ctrl + M|Cmd + M' }
    ],
    tips: [
      'Dynamic Link funguje, len keď máš oba programy v rovnakej verzii.',
      'J, K a L ovládajú prehrávanie: dozadu, stop a dopredu. Dvojité L zrýchli.',
      'I a O označia začiatok a koniec úseku, ktorý chceš použiť.'
    ],
    videos: [
      { t: 'Strih, orezanie a export v Premiere', id: 'XAkl5mSTM9Y', by: 'KnowledgeBase' },
      { t: 'Základy strihu v Premiere 2026', id: 'R95wLr0uE5Y', by: 'MediaChris' },
      { t: 'Dynamic Link: jemný úvod', id: 'yCKfCM0kGMA', by: 'Pull My Focus' },
      { t: 'Dynamic Link medzi Premiere a AE', id: 'Hzhv_jx8JrQ', by: 'BENWOODANIMATIONSTUDIO' }
    ],
    test: 't-text-premiere', exercise: 'e-strih'
  },
  // plán vyšších úrovní
  { id: 'masky', level: 2, title: 'Masky a Track Matte', mins: 22, locked: true },
  { id: 'shape', level: 2, title: 'Shape layers a Trim Paths', mins: 20, locked: true },
  { id: 'parenting', level: 2, title: 'Parenting a null objekty', mins: 15, locked: true },
  { id: 'expressions', level: 3, title: 'Prvé expressions', mins: 24, locked: true },
  { id: 'roto', level: 3, title: 'Roto Brush a tracking', mins: 26, locked: true },
  { id: 'kamera', level: 4, title: '3D vrstvy a kamera', mins: 24, locked: true },
  { id: 'crystal', level: 4, title: 'Crystal Valley: kinematická scéna', mins: 90, locked: true }
];

export const lessonById = (id) => LESSONS.find((l) => l.id === id);
export const ytSearch = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);
export const ytUrl = (v) => (v.id ? 'https://www.youtube.com/watch?v=' + v.id : ytSearch(v.q));

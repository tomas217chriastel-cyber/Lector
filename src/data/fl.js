// FL Studio content (shortcuts from the Image-Line manual). Text is { en, sk }.
const T = (en, sk) => ({ en, sk });

const G = { win: T('Windows', 'Okná'), play: T('Transport', 'Prehrávanie'), file: T('File', 'Súbor'), rack: T('Channel Rack', 'Channel Rack'), edit: T('Playlist & Piano roll', 'Playlist a Piano roll') };

export const lessons = [
  {
    id: 'fl-zaklady', title: T('Interface tour', 'Prehliadka rozhrania'), mins: 12, demo: 'interface',
    intro: T('Four windows do most of the work. Each one has its own F key.', 'Väčšinu práce spravia štyri okná. Každé má vlastný F kláves.'),
    panels: [
      ['Channel Rack · F6', T('Your instruments and the step sequencer.', 'Nástroje a step sequencer.')],
      ['Playlist · F5', T('Arrange patterns into a song.', 'Z patternov poskladáš skladbu.')],
      ['Piano roll · F7', T('Draw melodies and chords.', 'Kreslíš melódie a akordy.')],
      ['Mixer · F9', T('Volume, effects and the master output.', 'Hlasitosť, efekty a výstup.')]
    ],
    steps: [
      { t: T('Open the Playlist.', 'Otvor Playlist.'), k: 'F5' },
      { t: T('Open the Channel Rack.', 'Otvor Channel Rack.'), k: 'F6' },
      { t: T('Open the Piano roll.', 'Otvor Piano roll.'), k: 'F7' },
      { t: T('Open the Mixer.', 'Otvor Mixer.'), k: 'F9' },
      { t: T('Close all windows.', 'Zavri všetky okná.'), k: 'F12' },
      { t: T('Save the project.', 'Ulož projekt.'), k: 'Ctrl + S|Cmd + S' }
    ],
    tips: [
      T('Press the same F key again to hide a window.', 'Rovnaký F kláves okno zase skryje.'),
      T('Ctrl + N saves a new numbered version.', 'Ctrl + N uloží novú očíslovanú verziu.')
    ],
    videos: [
      { t: 'FL Studio for beginners (2026)', id: 'By3Io7wI8KE', by: 'Brandon Buhr' },
      { t: 'Complete beginner tutorial', id: 'mZ6d5CZ2Q1g', by: 'Subskile' },
      { t: 'Free beginner course', id: 'JeTD3w-cXKs', by: 'Tomas George' }
    ],
    test: 'fl-t-zaklady', exercise: 'fl-e-beat'
  },
  {
    id: 'fl-beat', title: T('First beat', 'Prvý beat'), mins: 15, demo: 'steps',
    intro: T('Click steps in the Channel Rack and a beat appears.', 'Klikaj kroky v Channel Racku a vznikne beat.'),
    steps: [
      { t: T('Open the Channel Rack.', 'Otvor Channel Rack.'), k: 'F6' },
      { t: T('Put a kick on steps 1, 5, 9 and 13.', 'Kopák daj na kroky 1, 5, 9 a 13.') },
      { t: T('Add a clap on 5 and 13.', 'Clap pridaj na 5 a 13.') },
      { t: T('Fill the hi-hat on every other step.', 'Hi-hat daj na každý druhý krok.') },
      { t: T('Play the pattern.', 'Prehraj pattern.'), k: 'Space' },
      { t: T('Turn on the metronome to check timing.', 'Zapni metronóm a skontroluj tempo.'), k: 'Ctrl + M|Cmd + M' }
    ],
    tips: [
      T('One bar has 16 steps. A kick on every 4th is “four on the floor”.', 'Takt má 16 krokov. Kopák na každom 4. je „four on the floor“.'),
      T('Right-click a step to remove it.', 'Pravým klikom krok zmažeš.')
    ],
    videos: [
      { t: 'Making a beat', id: 'uDVny0ruaUc', by: 'FL Studio (Image-Line)' },
      { t: 'Making beats from drums', id: 'z6Oy3Z0R36Q', by: 'Jay Pluto' },
      { t: 'Beat from scratch (2025)', id: 'JgMN5vtRTaY', by: 'ZayOnTheRoad' }
    ],
    test: 'fl-t-zaklady', exercise: 'fl-e-beat'
  },
  {
    id: 'fl-melodia', title: T('Melody in the Piano roll', 'Melódia v Piano rolle'), mins: 16, demo: 'piano',
    intro: T('Draw notes, change their length and keep them on the grid.', 'Kresli noty, meň ich dĺžku a drž ich na mriežke.'),
    steps: [
      { t: T('Open the Piano roll for an instrument.', 'Otvor Piano roll pre nástroj.'), k: 'F7' },
      { t: T('Pick the Draw tool and click notes in.', 'Vyber Draw a naklikaj noty.'), k: 'P' },
      { t: T('Drag a note’s right edge to make it longer.', 'Ťahaním pravého okraja notu predĺžiš.') },
      { t: T('Delete wrong notes with the Delete tool.', 'Zlé noty zmaž nástrojom Delete.'), k: 'D' },
      { t: T('Select all and quantize.', 'Označ všetko a kvantizuj.'), k: 'Alt + Q|Opt + Q' },
      { t: T('Play it with your typing keyboard.', 'Zahraj si na klávesnici počítača.'), k: 'Ctrl + T|Cmd + T' }
    ],
    tips: [
      T('Stay in one scale and wrong notes disappear.', 'Drž sa jednej stupnice a zlé tóny zmiznú.'),
      T('Hold Alt to place notes off the grid.', 'S Alt položíš notu mimo mriežky.')
    ],
    videos: [
      { t: 'Piano Roll tips', id: 'eYIHDeqzIsg', by: 'MusicTech' },
      { t: 'Piano Roll: everything you need', id: '29VVDuZ8Yss', by: 'Buvesa Music' },
      { t: 'Piano Roll in FL Studio 24', id: 'mAp5BFJ8Bqk', by: '10 Hunnit' }
    ],
    test: 'fl-t-mix', exercise: 'fl-e-melodia'
  },
  {
    id: 'fl-playlist', title: T('Arranging a song', 'Skladanie skladby'), mins: 16,
    intro: T('Turn patterns into a full song in the Playlist.', 'Z patternov poskladáš celú skladbu v Playliste.'),
    steps: [
      { t: T('Switch to Song mode.', 'Prepni na Song mód.'), k: 'L' },
      { t: T('Open the Playlist.', 'Otvor Playlist.'), k: 'F5' },
      { t: T('Paint your beat pattern across 8 bars.', 'Nakresli pattern s beatom na 8 taktov.'), k: 'B' },
      { t: T('Make a new empty pattern for the melody.', 'Vytvor nový prázdny pattern pre melódiu.'), k: 'F4' },
      { t: T('Duplicate a section to the right.', 'Zduplikuj časť doprava.'), k: 'Ctrl + B|Cmd + B' },
      { t: T('Slice a clip where the drop starts.', 'Rozstrihni klip tam, kde začína drop.'), k: 'C' }
    ],
    tips: [
      T('Build in blocks of 4 or 8 bars.', 'Skladaj po 4 alebo 8 taktoch.'),
      T('Name patterns with F2 so you can find them.', 'Patterny pomenuj cez F2, nech ich nájdeš.')
    ],
    videos: [
      { t: 'Using the Playlist', id: 'bb7Zg0F22fM', by: 'MusicTech' },
      { t: 'Song structure for producers', id: 'Rdcbz0yP2Y4', by: 'BroBeatzTV' },
      { t: 'Best way to arrange beats', id: 'nM0bT5U-ar0', by: 'Dillon XO' }
    ],
    test: 'fl-t-mix', exercise: 'fl-e-song'
  },
  {
    id: 'fl-mix', title: T('Mixer and export', 'Mixer a export'), mins: 15,
    intro: T('Send instruments to the Mixer, balance them and export a file.', 'Pošli nástroje do Mixera, vyváž ich a exportuj súbor.'),
    steps: [
      { t: T('Select channels and route them to free mixer tracks.', 'Označ kanály a pošli ich na voľné stopy mixera.'), k: 'Ctrl + L|Cmd + L' },
      { t: T('Open the Mixer.', 'Otvor Mixer.'), k: 'F9' },
      { t: T('Lower loud tracks so the master stays below 0 dB.', 'Stíš hlasné stopy, nech master ostane pod 0 dB.') },
      { t: T('Save before exporting.', 'Pred exportom ulož.'), k: 'Ctrl + S|Cmd + S' },
      { t: T('Export an MP3.', 'Exportuj MP3.'), k: 'Ctrl + Shift + R|Cmd + Shift + R' }
    ],
    tips: [
      T('Mix quietly. Turn things down, not up.', 'Mixuj potichu. Skôr stišuj, ako zosilňuj.'),
      T('Ctrl + R exports a WAV for best quality.', 'Ctrl + R exportuje WAV v najlepšej kvalite.')
    ],
    videos: [
      { t: 'Mix a beat step by step', id: 'I95raEAicYg', by: 'Larry Ohh' },
      { t: 'EQ from noob to pro', id: '3S95UaiToho', by: 'FL Studio Basics' },
      { t: 'Mixing basics: EQ', id: 'JcliJDrXCKc', by: 'Buvesa Music' }
    ],
    test: 'fl-t-mix', exercise: 'fl-e-song'
  }
];

const K = [
  [T('Playlist', 'Playlist'), 'F5', 'F5', G.win],
  [T('Channel Rack', 'Channel Rack'), 'F6', 'F6', G.win],
  [T('Piano roll', 'Piano roll'), 'F7', 'F7', G.win],
  [T('Plugin Picker', 'Plugin Picker'), 'F8', 'F8', G.win],
  [T('Mixer', 'Mixer'), 'F9', 'F9', G.win],
  [T('Close all windows', 'Zavrieť všetky okná'), 'F12', 'F12', G.win],
  [T('Cycle windows', 'Prepínať okná'), 'Tab', 'Tab', G.win],
  [T('Close a window', 'Zavrieť okno'), 'Esc', 'Esc', G.win],
  [T('Play / stop', 'Prehrať / zastaviť'), 'Space', 'Space', G.play],
  [T('Pattern / Song mode', 'Pattern / Song mód'), 'L', 'L', G.play],
  [T('Recording on / off', 'Nahrávanie'), 'R', 'R', G.play],
  [T('Metronome', 'Metronóm'), 'Ctrl + M', 'Cmd + M', G.play],
  [T('Typing keyboard to piano', 'Klávesnica ako piano'), 'Ctrl + T', 'Cmd + T', G.play],
  [T('Stop all sound (panic)', 'Zastaviť všetok zvuk'), 'Ctrl + H', 'Cmd + H', G.play],
  [T('Save', 'Uložiť'), 'Ctrl + S', 'Cmd + S', G.file],
  [T('Save as', 'Uložiť ako'), 'Ctrl + Shift + S', 'Cmd + Shift + S', G.file],
  [T('Save new version', 'Uložiť novú verziu'), 'Ctrl + N', 'Cmd + N', G.file],
  [T('Export WAV', 'Export WAV'), 'Ctrl + R', 'Cmd + R', G.file],
  [T('Export MP3', 'Export MP3'), 'Ctrl + Shift + R', 'Cmd + Shift + R', G.file],
  [T('Undo / redo last edit', 'Späť / znova'), 'Ctrl + Z', 'Cmd + Z', G.file],
  [T('Undo step by step', 'Späť po krokoch'), 'Ctrl + Alt + Z', 'Cmd + Opt + Z', G.file],
  [T('Route channels to mixer', 'Poslať kanály do mixera'), 'Ctrl + L', 'Cmd + L', G.rack],
  [T('Clone channels', 'Klonovať kanály'), 'Alt + C', 'Opt + C', G.rack],
  [T('Group channels', 'Zoskupiť kanály'), 'Alt + G', 'Opt + G', G.rack],
  [T('Rename pattern', 'Premenovať pattern'), 'F2', 'F2', G.rack],
  [T('Next empty pattern', 'Nový prázdny pattern'), 'F4', 'F4', G.rack],
  [T('Draw tool', 'Kreslenie'), 'P', 'P', G.edit],
  [T('Paint tool', 'Maľovanie'), 'B', 'B', G.edit],
  [T('Delete tool', 'Mazanie'), 'D', 'D', G.edit],
  [T('Slice tool', 'Strih'), 'C', 'C', G.edit],
  [T('Select tool', 'Výber'), 'E', 'E', G.edit],
  [T('Mute tool', 'Stlmenie'), 'T', 'T', G.edit],
  [T('Zoom tool', 'Lupa'), 'Z', 'Z', G.edit],
  [T('Duplicate selection', 'Duplikovať výber'), 'Ctrl + B', 'Cmd + B', G.edit],
  [T('Toggle snap', 'Prichytávanie'), 'Backspace', 'Backspace', G.edit],
  [T('Quantize notes', 'Kvantizovať noty'), 'Alt + Q', 'Opt + Q', G.edit]
];
export const shortcuts = K.map(([a, w, m, group], i) => ({ id: 'fl-' + (i + 1), a, w, m, group }));

export const tests = [
  {
    id: 'fl-t-zaklady', title: T('Windows and beats', 'Okná a beaty'), lesson: 'fl-zaklady',
    questions: [
      { type: 'keys', q: T('Press the key that opens the Channel Rack.', 'Stlač kláves, ktorý otvorí Channel Rack.'), w: 'F6', m: 'F6', why: T('F5 Playlist, F6 Channel Rack, F7 Piano roll, F9 Mixer.', 'F5 Playlist, F6 Channel Rack, F7 Piano roll, F9 Mixer.') },
      { type: 'choice', q: T('Where do you arrange patterns into a song?', 'Kde skladáš patterny do skladby?'), opts: ['Mixer', 'Playlist', 'Piano roll', 'Browser'], a: 1, why: T('The Playlist is the song timeline.', 'Playlist je časová os skladby.') },
      { type: 'choice', q: T('How many steps does one bar have in the step sequencer?', 'Koľko krokov má jeden takt v step sequenceri?'), opts: ['4', '8', '16', '32'], a: 2, why: T('16 steps, four per beat.', '16 krokov, štyri na jednu dobu.') },
      { type: 'keys', q: T('Press the key that switches Pattern / Song mode.', 'Stlač kláves, ktorý prepne Pattern / Song mód.'), w: 'L', m: 'L', why: T('L toggles what Play plays.', 'L prepína, čo sa prehráva.') },
      { type: 'choice', q: T('“Four on the floor” means a kick on…', '„Four on the floor“ znamená kopák na…'), opts: [T('Every step', 'každom kroku'), T('Every beat', 'každej dobe'), T('Only step 1', 'iba kroku 1'), T('Off-beats', 'medzidobách')], a: 1, why: T('Steps 1, 5, 9 and 13.', 'Kroky 1, 5, 9 a 13.') },
      { type: 'keys', q: T('Press the shortcut for the metronome.', 'Stlač skratku pre metronóm.'), w: 'Ctrl + M', m: 'Cmd + M', why: T('Ctrl + M (Mac: Cmd + M).', 'Ctrl + M (Mac: Cmd + M).') },
      { type: 'order', q: T('Order your first beat.', 'Zoraď prvý beat.'), items: [T('Open Channel Rack', 'Otvor Channel Rack'), T('Kick on 1, 5, 9, 13', 'Kopák na 1, 5, 9, 13'), T('Clap on 5 and 13', 'Clap na 5 a 13'), T('Hi-hats', 'Hi-haty'), T('Play', 'Prehraj')], why: T('Foundation first, details after.', 'Najprv základ, potom detaily.') }
    ]
  },
  {
    id: 'fl-t-mix', title: T('Piano roll, Playlist and Mixer', 'Piano roll, Playlist a Mixer'), lesson: 'fl-melodia',
    questions: [
      { type: 'keys', q: T('Press the key for the Draw tool.', 'Stlač kláves pre nástroj Draw.'), w: 'P', m: 'P', why: T('P draws, B paints, D deletes, C slices.', 'P kreslí, B maľuje, D maže, C strihá.') },
      { type: 'choice', q: T('What does quantize do?', 'Čo robí kvantizácia?'), opts: [T('Snaps notes to the grid', 'Zarovná noty na mriežku'), T('Makes notes louder', 'Zosilní noty'), T('Transposes', 'Transponuje'), T('Deletes notes', 'Zmaže noty')], a: 0, why: T('Notes move to the nearest grid line.', 'Noty sa posunú na najbližšiu čiaru mriežky.') },
      { type: 'keys', q: T('Press the shortcut that duplicates a selection.', 'Stlač skratku, ktorá zduplikuje výber.'), w: 'Ctrl + B', m: 'Cmd + B', why: T('Ctrl + B copies the selection to the right.', 'Ctrl + B skopíruje výber doprava.') },
      { type: 'choice', q: T('The master meter should stay…', 'Master má ostať…'), opts: [T('Above 0 dB', 'nad 0 dB'), T('Below 0 dB', 'pod 0 dB'), T('At +6 dB', 'na +6 dB'), T('In the red', 'v červenom')], a: 1, why: T('Above 0 dB the sound clips and distorts.', 'Nad 0 dB zvuk skresľuje.') },
      { type: 'keys', q: T('Press the shortcut that exports an MP3.', 'Stlač skratku pre export MP3.'), w: 'Ctrl + Shift + R', m: 'Cmd + Shift + R', why: T('Ctrl + R is WAV, add Shift for MP3.', 'Ctrl + R je WAV, so Shift MP3.') },
      { type: 'choice', q: T('How do you send channels to the Mixer?', 'Ako pošleš kanály do Mixera?'), opts: ['Ctrl + L', 'Alt + C', 'F12', 'Ctrl + T'], a: 0, why: T('Ctrl + L routes selected channels to free tracks.', 'Ctrl + L pošle vybrané kanály na voľné stopy.') }
    ]
  }
];

export const exercises = [
  {
    id: 'fl-e-beat', title: T('Four-bar beat', 'Beat na štyri takty'), mins: 20, lesson: 'fl-beat', upload: 'image', techniques: ['Channel Rack', 'Kick', 'Hi-hat'],
    brief: T('Make a beat with kick, clap and hi-hat. Upload a screenshot of your Channel Rack.', 'Sprav beat s kopákom, clapom a hi-hatom. Nahraj screenshot Channel Racku.'),
    hints: [T('Kick on 1, 5, 9, 13 is a safe start.', 'Kopák na 1, 5, 9, 13 je istý začiatok.'), T('Try one extra kick just before step 13.', 'Skús jeden kopák navyše tesne pred krokom 13.')],
    checklist: [T('Kick, clap, hi-hat', 'Kopák, clap, hi-hat'), T('Steady tempo', 'Stabilné tempo'), T('One variation', 'Jedna variácia'), T('Not clipping', 'Bez skreslenia'), T('Screenshot uploaded', 'Nahraný screenshot')]
  },
  {
    id: 'fl-e-melodia', title: T('Eight-bar melody', 'Melódia na osem taktov'), mins: 25, lesson: 'fl-melodia', upload: 'image', techniques: ['Piano roll', 'Quantize'],
    brief: T('Write an 8-bar melody in one scale. Upload a screenshot of the Piano roll.', 'Napíš 8-taktovú melódiu v jednej stupnici. Nahraj screenshot Piano rollu.'),
    hints: [T('Repeat a 2-bar idea and change its ending.', 'Opakuj 2-taktový motív a zmeň mu koniec.'), T('Quantize with Alt + Q.', 'Kvantizuj cez Alt + Q.')],
    checklist: [T('8 bars', '8 taktov'), T('One scale', 'Jedna stupnica'), T('A repeating idea', 'Opakujúci sa motív'), T('Notes on the grid', 'Noty na mriežke'), T('Screenshot uploaded', 'Nahraný screenshot')]
  },
  {
    id: 'fl-e-song', title: T('Short song', 'Krátka skladba'), mins: 40, lesson: 'fl-playlist', upload: 'image', techniques: ['Playlist', 'Mixer', 'Export'],
    brief: T('Arrange intro, main part and ending (about 32 bars). Upload a screenshot of the Playlist.', 'Poskladaj úvod, hlavnú časť a koniec (asi 32 taktov). Nahraj screenshot Playlistu.'),
    hints: [T('Start with fewer instruments and add more.', 'Začni s menej nástrojmi a pridávaj.'), T('Export the MP3 with Ctrl + Shift + R.', 'MP3 exportuj cez Ctrl + Shift + R.')],
    checklist: [T('Intro, main, ending', 'Úvod, hlavná časť, koniec'), T('About 32 bars', 'Asi 32 taktov'), T('Named patterns', 'Pomenované patterny'), T('Master below 0 dB', 'Master pod 0 dB'), T('Screenshot uploaded', 'Nahraný screenshot')]
  }
];

export const challenges = [
  { t: T('Beat in 5 minutes', 'Beat za 5 minút'), d: T('Kick, clap, hi-hat. Stop the clock at 5.', 'Kopák, clap, hi-hat. Stopni čas na 5.'), mins: 5, lesson: 'fl-beat' },
  { t: T('Three-note melody', 'Melódia z troch tónov'), d: T('Make 4 bars using only three notes.', 'Sprav 4 takty iba z troch tónov.'), mins: 10, lesson: 'fl-melodia' },
  { t: T('Shortcut sprint', 'Šprint skratiek'), d: T('Pass the shortcut quiz without a mistake.', 'Prejdi kvíz skratiek bez chyby.'), mins: 5, test: 'keys-fl' },
  { t: T('Drop!', 'Drop!'), d: T('Remove the kick for 4 bars, then bring it back.', 'Na 4 takty vyhoď kopák a potom ho vráť.'), mins: 15, lesson: 'fl-playlist' },
  { t: T('Quiet mix', 'Tichý mix'), d: T('Balance a beat without touching the master.', 'Vyváž beat bez dotyku mastera.'), mins: 10, lesson: 'fl-mix' }
];

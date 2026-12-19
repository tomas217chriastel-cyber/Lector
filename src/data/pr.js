// Premiere Pro content. Text is { en, sk }.
import * as more from './pr-more.js';
const T = (en, sk) => ({ en, sk });

const G = { file: T('Project', 'Projekt'), tools: T('Tools', 'Nástroje'), play: T('Playback', 'Prehrávanie'), edit: T('Editing', 'Strih') };

export const lessons = [
  {
    id: 'pr-zaklady', title: T('Interface and first sequence', 'Rozhranie a prvá sekvencia'), mins: 12, demo: 'interface',
    intro: T('Learn the four main panels and start your first sequence.', 'Spoznáš štyri hlavné panely a založíš prvú sekvenciu.'),
    panels: [
      ['Project', T('Your imported clips, music and sequences.', 'Importované klipy, hudba a sekvencie.')],
      ['Source', T('Preview a clip and mark the part you want.', 'Náhľad klipu, tu si označíš potrebnú časť.')],
      ['Program', T('Shows the edited sequence.', 'Ukazuje zostrihanú sekvenciu.')],
      ['Timeline', T('Clips on tracks. This is where you cut.', 'Klipy na stopách. Tu strihaš.')]
    ],
    steps: [
      { t: T('Create a new project.', 'Založ nový projekt.'), k: 'Ctrl + Alt + N|Cmd + Opt + N' },
      { t: T('Import your clips.', 'Importuj klipy.'), k: 'Ctrl + I|Cmd + I' },
      { t: T('Drag the first clip to the Timeline. A matching sequence appears.', 'Pretiahni prvý klip do Timeline. Vznikne sekvencia s rovnakým nastavením.') },
      { t: T('Play and stop.', 'Prehraj a zastav.'), k: 'Space' },
      { t: T('Zoom the Timeline to fit.', 'Prispôsob Timeline na celú šírku.'), k: '\\' },
      { t: T('Save the project.', 'Ulož projekt.'), k: 'Ctrl + S|Cmd + S' }
    ],
    tips: [
      T('Double-click a clip to open it in the Source monitor.', 'Dvojklikom otvoríš klip v Source monitore.'),
      T('Keep all files in one project folder.', 'Všetky súbory drž v jednom priečinku projektu.')
    ],
    videos: [
      { t: 'Premiere Pro basics (2026)', id: 'zV1BFsV7qG8', by: 'Elib Filmz' },
      { t: 'Everything you need to know (2026)', id: 'Nb6Wq8NWnC8', by: 'Charz Fx' },
      { t: 'Set up a project in 3 minutes', id: 'OHpqZOK6xwk', by: 'After School Special' }
    ],
    test: 'pr-t-strih', exercise: 'e-strih'
  },
  {
    id: 'pr-strih', title: T('Cutting', 'Strihanie'), mins: 14, demo: 'premiere',
    intro: T('Cut clips with the Razor and close gaps with Ripple Delete.', 'Rozstrihni klipy Razorom a medzery zavri cez Ripple Delete.'),
    steps: [
      { t: T('Pick the Razor tool and click a clip.', 'Vyber Razor a klikni do klipu.'), k: 'C' },
      { t: T('Or cut at the playhead.', 'Alebo strihni na mieste ukazovateľa.'), k: 'Ctrl + K|Cmd + K' },
      { t: T('Switch back to Selection.', 'Vráť sa k výberu.'), k: 'V' },
      { t: T('Select the part you don’t need.', 'Označ časť, ktorú nechceš.') },
      { t: T('Delete it and close the gap.', 'Zmaž ju a zavri medzeru.'), k: 'Shift + Delete|Shift + Fwd Delete' },
      { t: T('Turn snapping on so clips line up.', 'Zapni prichytávanie, nech klipy sedia.'), k: 'S' }
    ],
    tips: [
      T('Cut on the beat of the music.', 'Strihaj na údery hudby.'),
      T('Ctrl + Shift + K cuts all tracks at once.', 'Ctrl + Shift + K strihne všetky stopy naraz.')
    ],
    videos: [
      { t: 'Cut, trim and layer clips (2026)', id: 'R95wLr0uE5Y', by: 'MediaChris' },
      { t: 'Arrow, Ripple and Razor tools', id: 'x4USvfa5hfw', by: 'Tom Mavro' }
    ],
    test: 'pr-t-strih', exercise: 'e-strih'
  },
  {
    id: 'pr-trim', title: T('Trimming and J K L', 'Orezávanie a J K L'), mins: 14, demo: 'jkl',
    intro: T('Find the right moment fast with J K L, then trim without leaving gaps.', 'Správny moment nájdeš rýchlo cez J K L a orežeš bez medzier.'),
    steps: [
      { t: T('Play forward, press L again to speed up.', 'Prehrávaj dopredu, ďalšie L zrýchli.'), k: 'L' },
      { t: T('Stop with K, play backwards with J.', 'K zastaví, J prehráva dozadu.'), k: 'K' },
      { t: T('Mark the start and end.', 'Označ začiatok a koniec.'), k: 'I / O' },
      { t: T('Pick the Ripple Edit tool and drag a clip edge.', 'Vyber Ripple Edit a ťahaj okraj klipu.'), k: 'B' },
      { t: T('Trim to the playhead from the left.', 'Oreže začiatok klipu po ukazovateľ.'), k: 'Q' },
      { t: T('Trim to the playhead from the right.', 'Oreže koniec klipu od ukazovateľa.'), k: 'W' }
    ],
    tips: [
      T('Hold K and tap J or L to move frame by frame.', 'Drž K a ťukaj J alebo L, posúvaš sa po snímke.'),
      T('Ripple Edit moves everything after the cut.', 'Ripple Edit posunie všetko za strihom.')
    ],
    videos: [
      { t: 'Ripple Trim (2025)', id: 'SwLCNONiwlE', by: 'TutorialTV' },
      { t: 'The new Ripple Trim update', id: 'MQGhc_NsIIA', by: 'VideoRevealed' },
      { t: 'Auto ripple and rolling edit', id: 'BBslxW27IzQ', by: 'James Prince' }
    ],
    test: 'pr-t-strih', exercise: 'pr-e-rytmus'
  },
  {
    id: 'pr-titulky', title: T('Titles and audio', 'Titulky a zvuk'), mins: 16,
    intro: T('Add a title, set music levels and fade it out.', 'Pridaj titulok, nastav hlasitosť hudby a stlm ju na konci.'),
    steps: [
      { t: T('Pick the Type tool and click into the Program monitor.', 'Vyber Type a klikni do Program monitora.'), k: 'T' },
      { t: T('Style the text in Essential Graphics.', 'Text uprav v Essential Graphics.') },
      { t: T('Fade the title in with a cross dissolve.', 'Titulok nech nabehne cez Cross Dissolve.'), k: 'Ctrl + D|Cmd + D' },
      { t: T('Lower the music to about −12 dB under speech.', 'Hudbu pod rečou stíš asi na −12 dB.') },
      { t: T('Fade the music out at the end.', 'Na konci hudbu stlm.'), k: 'Ctrl + Shift + D|Cmd + Shift + D' }
    ],
    tips: [
      T('Keep titles inside the safe margins.', 'Titulky drž vo vnútri bezpečných okrajov.'),
      T('Audio peaks should stay below 0 dB.', 'Zvuk nesmie prekročiť 0 dB.')
    ],
    videos: [
      { t: 'Titles and the Properties panel (2025)', id: 'ndlPy2est9M', by: 'chinfat' },
      { t: 'Text and titles (2025)', id: 'TVen2G5Xmu0', by: 'Alina Media' },
      { t: 'Adding and editing audio', id: 'iYGnOWd_bYM', by: 'DennisTechTips' }
    ],
    test: 'pr-t-export', exercise: 'pr-e-titulok'
  },
  {
    id: 'premiere', title: T('Export and Dynamic Link', 'Export a Dynamic Link'), mins: 16,
    intro: T('Bring in an After Effects comp without rendering and export the final video.', 'Vlož kompozíciu z After Effects bez renderovania a exportuj hotové video.'),
    steps: [
      { t: T('Select clips, right-click, Replace With After Effects Composition.', 'Označ klipy, pravý klik, Replace With After Effects Composition.') },
      { t: T('Animate in After Effects and save.', 'Animuj v After Effects a ulož.'), k: 'Ctrl + S|Cmd + S' },
      { t: T('Back in Premiere the change is already there.', 'V Premiere je zmena hneď viditeľná.') },
      { t: T('Open Export.', 'Otvor Export.'), k: 'Ctrl + M|Cmd + M' },
      { t: T('Choose H.264, Match Source, and export.', 'Zvoľ H.264, Match Source a exportuj.') }
    ],
    tips: [
      T('Dynamic Link needs matching versions of both apps.', 'Dynamic Link potrebuje rovnakú verziu oboch programov.'),
      T('Mark In and Out to export only a part.', 'Cez In a Out exportuješ iba časť.')
    ],
    videos: [
      { t: 'Best export settings (2025)', id: 'AY5K5aPxxZk', by: 'Jordan Dueck' },
      { t: 'Export settings explained (2025)', id: 'TAPc66i0KFE', by: 'Miracamp' },
      { t: 'Dynamic Link with After Effects', id: 'Hzhv_jx8JrQ', by: 'Ben Wood' }
    ],
    test: 'pr-t-export', exercise: 'e-strih'
  }
];

const K = [
  [T('New project', 'Nový projekt'), 'Ctrl + Alt + N', 'Cmd + Opt + N', G.file],
  [T('Import', 'Importovať'), 'Ctrl + I', 'Cmd + I', G.file],
  [T('Save', 'Uložiť'), 'Ctrl + S', 'Cmd + S', G.file],
  [T('Undo', 'Späť'), 'Ctrl + Z', 'Cmd + Z', G.file],
  [T('Redo', 'Znova'), 'Ctrl + Shift + Z', 'Cmd + Shift + Z', G.file],
  [T('Export media', 'Exportovať médiá'), 'Ctrl + M', 'Cmd + M', G.file],
  [T('Selection tool', 'Výber'), 'V', 'V', G.tools],
  [T('Razor tool', 'Razor'), 'C', 'C', G.tools],
  [T('Ripple Edit tool', 'Ripple Edit'), 'B', 'B', G.tools],
  [T('Rolling Edit tool', 'Rolling Edit'), 'N', 'N', G.tools],
  [T('Rate Stretch tool', 'Rate Stretch'), 'R', 'R', G.tools],
  [T('Slip tool', 'Slip'), 'Y', 'Y', G.tools],
  [T('Track Select Forward', 'Výber stopy dopredu'), 'A', 'A', G.tools],
  [T('Type tool', 'Text'), 'T', 'T', G.tools],
  [T('Hand tool', 'Ruka'), 'H', 'H', G.tools],
  [T('Play / stop', 'Prehrať / zastaviť'), 'Space', 'Space', G.play],
  [T('Back / stop / forward', 'Dozadu / stop / dopredu'), 'J / K / L', 'J / K / L', G.play],
  [T('Mark In / Out', 'Označiť In / Out'), 'I / O', 'I / O', G.play],
  [T('Next / previous edit', 'Ďalší / predošlý strih'), '↓ / ↑', '↓ / ↑', G.play],
  [T('Zoom to sequence', 'Celá sekvencia'), '\\', '\\', G.play],
  [T('Zoom in / out', 'Priblížiť / oddialiť'), '= / -', '= / -', G.play],
  [T('Match frame', 'Match frame'), 'F', 'F', G.play],
  [T('Add edit', 'Pridať strih'), 'Ctrl + K', 'Cmd + K', G.edit],
  [T('Add edit to all tracks', 'Strih na všetkých stopách'), 'Ctrl + Shift + K', 'Cmd + Shift + K', G.edit],
  [T('Ripple delete', 'Ripple delete'), 'Shift + Delete', 'Shift + Fwd Delete', G.edit, true],
  [T('Ripple trim previous', 'Orezať začiatok po ukazovateľ'), 'Q', 'Q', G.edit],
  [T('Ripple trim next', 'Orezať koniec od ukazovateľa'), 'W', 'W', G.edit],
  [T('Snapping on / off', 'Prichytávanie'), 'S', 'S', G.edit],
  [T('Speed / duration', 'Rýchlosť a dĺžka'), 'Ctrl + R', 'Cmd + R', G.edit],
  [T('Default video transition', 'Predvolený video prechod'), 'Ctrl + D', 'Cmd + D', G.edit],
  [T('Default audio transition', 'Predvolený zvukový prechod'), 'Ctrl + Shift + D', 'Cmd + Shift + D', G.edit],
  [T('Link / unlink', 'Prepojiť / rozpojiť'), 'Ctrl + L', 'Cmd + L', G.edit],
  [T('Lift', 'Lift'), ';', ';', G.edit],
  [T('Extract', 'Extract'), "'", "'", G.edit],
  [T('Insert', 'Insert'), ',', ',', G.edit],
  [T('Overwrite', 'Overwrite'), '.', '.', G.edit]
];
export const shortcuts = K.map(([a, w, m, group, noQuiz], i) => ({ id: 'pr-' + (i + 1), a, w, m, group, noQuiz }));

export const tests = [
  {
    id: 'pr-t-strih', title: T('Cutting and trimming', 'Strih a orezávanie'), lesson: 'pr-strih',
    questions: [
      { type: 'keys', q: T('Press the key for the Razor tool.', 'Stlač kláves pre Razor.'), w: 'C', m: 'C', why: T('C is Razor, V is Selection.', 'C je Razor, V je výber.') },
      { type: 'choice', q: T('Which panel shows your edited sequence?', 'Ktorý panel ukazuje zostrihanú sekvenciu?'), opts: ['Source', 'Program', 'Project', 'Effects'], a: 1, why: T('Source previews one clip, Program shows the sequence.', 'Source ukazuje jeden klip, Program sekvenciu.') },
      { type: 'choice', q: T('J, K and L control…', 'J, K a L ovládajú…'), opts: [T('Zoom', 'zoom'), T('Playback', 'prehrávanie'), T('Volume', 'hlasitosť'), T('Tools', 'nástroje')], a: 1, why: T('J back, K stop, L forward.', 'J dozadu, K stop, L dopredu.') },
      { type: 'keys', q: T('Press the shortcut that cuts at the playhead.', 'Stlač skratku, ktorá strihne na mieste ukazovateľa.'), w: 'Ctrl + K', m: 'Cmd + K', why: T('Add Edit: Ctrl + K (Mac: Cmd + K).', 'Add Edit: Ctrl + K (Mac: Cmd + K).') },
      { type: 'choice', q: T('What does Ripple Delete do?', 'Čo spraví Ripple Delete?'), opts: [T('Deletes and closes the gap', 'Zmaže a zavrie medzeru'), T('Deletes the track', 'Zmaže stopu'), T('Mutes audio', 'Stlmí zvuk'), T('Undoes a cut', 'Vráti strih')], a: 0, why: T('Everything after the clip moves left.', 'Všetko za klipom sa posunie doľava.') },
      { type: 'keys', q: T('Press the key for the Ripple Edit tool.', 'Stlač kláves pre Ripple Edit.'), w: 'B', m: 'B', why: T('B. Dragging an edge moves everything after it.', 'B. Ťahanie okraja posunie všetko za ním.') },
      { type: 'order', q: T('Order a rough cut.', 'Zoraď hrubý strih.'), items: [T('Import clips', 'Import klipov'), T('Drag to Timeline', 'Do Timeline'), T('Cut with Razor', 'Strih Razorom'), T('Ripple delete extras', 'Ripple delete navyše'), T('Save', 'Uložiť')], why: T('Import, place, cut, tidy, save.', 'Import, položiť, strihať, upratať, uložiť.') }
    ]
  },
  {
    id: 'pr-t-export', title: T('Titles, audio and export', 'Titulky, zvuk a export'), lesson: 'premiere',
    questions: [
      { type: 'keys', q: T('Press the shortcut to export.', 'Stlač skratku pre export.'), w: 'Ctrl + M', m: 'Cmd + M', why: T('Ctrl + M (Mac: Cmd + M).', 'Ctrl + M (Mac: Cmd + M).') },
      { type: 'choice', q: T('Best codec to hand in a video?', 'Najlepší kodek na odovzdanie videa?'), opts: ['H.264', 'GIF', 'WAV', 'ProRes RAW'], a: 0, why: T('Small files, plays almost everywhere.', 'Malé súbory, prehrá sa takmer všade.') },
      { type: 'choice', q: T('What does Dynamic Link do?', 'Čo robí Dynamic Link?'), opts: [T('Links an AE comp without rendering', 'Prepojí kompozíciu AE bez renderovania'), T('Uploads the video', 'Nahrá video na web'), T('Converts fps', 'Mení fps'), T('Syncs audio', 'Synchronizuje zvuk')], a: 0, why: T('Changes saved in AE show up in Premiere.', 'Zmeny uložené v AE sa ukážu v Premiere.') },
      { type: 'choice', q: T('Music under speech should sit around…', 'Hudba pod rečou má byť asi na…'), opts: ['+6 dB', '0 dB', '−12 dB', '−60 dB'], a: 2, why: T('Low enough to hear every word.', 'Dosť potichu, aby bolo počuť každé slovo.') },
      { type: 'keys', q: T('Press the key for the Type tool.', 'Stlač kláves pre nástroj Type.'), w: 'T', m: 'T', why: T('T, then click into the Program monitor.', 'T a klikni do Program monitora.') }
    ]
  }
];

export const exercises = [
  {
    id: 'e-strih', title: T('First edit', 'Prvý strih'), mins: 30, lesson: 'pr-strih', techniques: ['Razor', 'Ripple delete', 'Export'],
    brief: T('Cut 3–5 clips into 12–15 s on the beat of the music. 1920 × 1080, 25 fps.', 'Zostrihaj 3 až 5 záberov do 12 až 15 s na rytmus hudby. 1920 × 1080, 25 fps.'),
    hints: [T('Lay the music first, then cut on the beats with C.', 'Najprv polož hudbu, potom strihaj na údery cez C.'), T('Export with Ctrl + M, H.264.', 'Export cez Ctrl + M, H.264.')],
    checklist: [T('12–15 s long', 'Dĺžka 12 až 15 s'), T('At least 3 clips', 'Aspoň 3 zábery'), T('Cuts on the beat', 'Strihy na rytmus'), T('No gaps', 'Bez medzier'), T('Exported as H.264', 'Export H.264')]
  },
  {
    id: 'pr-e-rytmus', title: T('Fast montage', 'Rýchla montáž'), mins: 25, lesson: 'pr-trim', techniques: ['J K L', 'I / O', 'Ripple Edit'],
    brief: T('Pick 8 short moments from longer clips with I and O and make a 10 s montage.', 'Vyber cez I a O 8 krátkych momentov z dlhších klipov a sprav 10 s montáž.'),
    hints: [T('Find moments with J K L in the Source monitor.', 'Momenty hľadaj cez J K L v Source monitore.'), T('Tighten edits with Q and W.', 'Strihy dotiahni cez Q a W.')],
    checklist: [T('8 moments', '8 momentov'), T('About 10 s', 'Asi 10 s'), T('Even rhythm', 'Rovnomerný rytmus'), T('No black gaps', 'Bez čiernych medzier'), T('Exported as H.264', 'Export H.264')]
  },
  {
    id: 'pr-e-titulok', title: T('Title and music', 'Titulok a hudba'), mins: 20, lesson: 'pr-titulky', techniques: ['Type', 'Cross Dissolve', T('Audio levels', 'Hlasitosť')],
    brief: T('Add a lower-third title that fades in and out, with music fading at the end. 10 s.', 'Pridaj titulok v dolnej tretine, ktorý nabehne a zmizne, a hudbu stlm na konci. 10 s.'),
    hints: [T('Use the Type tool (T) and Essential Graphics.', 'Použi Type (T) a Essential Graphics.'), T('Ctrl + D adds a cross dissolve.', 'Ctrl + D pridá Cross Dissolve.')],
    checklist: [T('Readable title', 'Čitateľný titulok'), T('Fades in and out', 'Nabehne a zmizne'), T('Inside safe margins', 'V bezpečných okrajoch'), T('Music fades out', 'Hudba sa stlmí'), T('Exported as H.264', 'Export H.264')]
  }
];

export const challenges = [
  { t: T('Cut on 4 beats', 'Strih na 4 údery'), d: T('Four clips, exactly on four beats.', 'Štyri zábery presne na štyri údery.'), mins: 15, lesson: 'pr-strih' },
  { t: T('J K L only', 'Iba J K L'), d: T('Find 5 moments without touching the mouse.', 'Nájdi 5 momentov bez myši.'), mins: 10, lesson: 'pr-trim' },
  { t: T('One-word title', 'Titulok z jedného slova'), d: T('One word, fade in, fade out.', 'Jedno slovo, nábeh a zmiznutie.'), mins: 10, lesson: 'pr-titulky' },
  { t: T('Shortcut sprint', 'Šprint skratiek'), d: T('Pass the shortcut quiz without a mistake.', 'Prejdi kvíz skratiek bez chyby.'), mins: 5, test: 'keys-pr' },
  { t: T('Speed ramp', 'Zmena rýchlosti'), d: T('Make one clip 50 % slower with Ctrl + R.', 'Jeden klip spomaľ na 50 % cez Ctrl + R.'), mins: 10, lesson: 'pr-trim' }
];

// second wave: new lessons and goal tags (see pr-more.js)
lessons.push(...more.lessons); shortcuts.push(...more.shortcuts); tests.push(...more.tests);
exercises.push(...more.exercises); challenges.push(...more.challenges);
for (const x of [...lessons, ...tests, ...exercises]) if (!x.goals && more.TAGS[x.id]) x.goals = more.TAGS[x.id];

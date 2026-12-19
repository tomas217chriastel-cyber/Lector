// After Effects content. Text is { en, sk }; keys are Windows|Mac where they differ.
import * as more from './ae-more.js';
const T = (en, sk) => ({ en, sk });

const G = {
  project: T('Project', 'Projekt'), tools: T('Tools', 'Nástroje'), props: T('Properties', 'Vlastnosti'),
  layers: T('Layers', 'Vrstvy'), time: T('Timeline', 'Časová os')
};

export const lessons = [
  {
    id: 'rozhranie', title: T('Interface and first project', 'Rozhranie a prvý projekt'), mins: 12, demo: 'interface',
    intro: T('Meet the panels and set up a 1920 × 1080, 25 fps composition.', 'Spoznáš panely a založíš kompozíciu 1920 × 1080, 25 fps.'),
    panels: [
      ['Project', T('Your files: footage, images, compositions.', 'Tvoje súbory: videá, obrázky, kompozície.')],
      ['Composition', T('The canvas where you see the result.', 'Plátno, kde vidíš výsledok.')],
      ['Effects & Presets', T('Effects and ready-made animations.', 'Efekty a hotové animácie.')],
      ['Timeline', T('Layers and time. Keyframes live here.', 'Vrstvy a čas. Tu vznikajú keyframy.')]
    ],
    steps: [
      { t: T('Create a new project.', 'Založ nový projekt.'), k: 'Ctrl + Alt + N|Cmd + Opt + N' },
      { t: T('Create a new composition.', 'Vytvor novú kompozíciu.'), k: 'Ctrl + N|Cmd + N' },
      { t: T('Set 1920 × 1080, 25 fps, 15 seconds.', 'Nastav 1920 × 1080, 25 fps, 15 sekúnd.') },
      { t: T('Import a picture or a video.', 'Importuj obrázok alebo video.'), k: 'Ctrl + I|Cmd + I' },
      { t: T('Drag the file into the Timeline to make a layer.', 'Pretiahni súbor do Timeline, vznikne vrstva.') },
      { t: T('Save the project.', 'Ulož projekt.'), k: 'Ctrl + S|Cmd + S' }
    ],
    tips: [
      T('Change composition settings any time with Ctrl + K (Mac: Cmd + K).', 'Nastavenia kompozície zmeníš cez Ctrl + K (Mac: Cmd + K).'),
      T('Save often.', 'Ukladaj často.')
    ],
    videos: [
      { t: 'Panels, workspaces and navigation', id: 'KgKp8P8C7-w', by: 'Matt Dombrowski' },
      { t: 'Creating a composition', id: '1sfor5x2B4s', by: 'Matt Dombrowski' },
      { t: 'After Effects in a few minutes', id: 'cJ81uVc6NGg', by: 'Manuel does Motion' }
    ],
    test: 't-rozhranie', exercise: 'e-logo'
  },
  {
    id: 'vrstvy', title: T('Layers and Transform', 'Vrstvy a Transform'), mins: 14, demo: 'layers',
    intro: T('Every layer has five basic properties, each one key away.', 'Každá vrstva má päť základných vlastností, každú na jeden kláves.'),
    steps: [
      { t: T('Create a solid layer.', 'Vytvor solid vrstvu.'), k: 'Ctrl + Y|Cmd + Y' },
      { t: T('Press P to show only Position.', 'Stlač P, ukáže sa iba Position.'), k: 'P' },
      { t: T('Try S (Scale), R (Rotation), T (Opacity), A (Anchor Point).', 'Skús S (Scale), R (Rotation), T (Opacity), A (Anchor Point).'), k: 'S' },
      { t: T('Add another property with Shift.', 'So Shift pridáš ďalšiu vlastnosť.'), k: 'Shift + S' },
      { t: T('Move the anchor point with Pan Behind.', 'Anchor point presuň nástrojom Pan Behind.'), k: 'Y' },
      { t: T('Duplicate the layer.', 'Duplikuj vrstvu.'), k: 'Ctrl + D|Cmd + D' }
    ],
    tips: [
      T('The anchor point is where a layer rotates and scales from.', 'Okolo anchor pointu sa vrstva otáča a zväčšuje.'),
      T('The top layer in the Timeline is in front.', 'Vrstva hore v Timeline je vpredu.')
    ],
    videos: [
      { t: 'Shape layer types', id: 'DXm-xUXnruA', by: 'Mike Murphy' },
      { t: 'Pre-compositions (2026)', id: 'dzL1X7oISq8', by: 'YouTube Video Editing Services' },
      { t: '10 shape layer techniques', id: 'TNJRz326q9U', by: 'House of Mation' }
    ],
    test: 't-rozhranie', exercise: 'e-logo'
  },
  {
    id: 'keyframy', title: T('Keyframes and Easy Ease', 'Keyframy a Easy Ease'), mins: 14, demo: 'ease',
    intro: T('Make movement slow down at both ends. Two clicks, big difference.', 'Pohyb nech spomalí na začiatku aj na konci. Dve kliknutia, veľký rozdiel.'),
    steps: [
      { t: T('Select a layer and press P.', 'Vyber vrstvu a stlač P.'), k: 'P' },
      { t: T('Click the stopwatch next to Position.', 'Klikni na stopky pri Position.') },
      { t: T('Move one second ahead and move the layer.', 'Posuň sa o sekundu a pohni vrstvou.') },
      { t: T('Select both keyframes and add Easy Ease.', 'Označ oba keyframy a pridaj Easy Ease.'), k: 'F9' },
      { t: T('Show all animated properties.', 'Ukáž všetky animované vlastnosti.'), k: 'U' },
      { t: T('Play the preview.', 'Prehraj náhľad.'), k: 'Space' }
    ],
    tips: [
      T('Without easing, motion runs at one speed and looks robotic.', 'Bez Easy Ease ide pohyb stále rovnako rýchlo a pôsobí roboticky.'),
      T('J and K jump between keyframes.', 'J a K skáču medzi keyframami.')
    ],
    videos: [
      { t: 'Keyframes and Easy Ease in 3 minutes', id: 'u42-sPQ_6Co', by: 'Tauseef Ahmed' },
      { t: 'Linear, hold and Bezier keyframes', id: 'SxQ9RIBV85s', by: 'Maria USA' },
      { t: 'Easy Ease and Graph Editor', id: 'Poh6EHKZ6X0', by: 'Career Engine' }
    ],
    test: 't-keyframy', exercise: 'e-lopta'
  },
  {
    id: 'graph', title: T('Graph Editor', 'Graph Editor'), mins: 16, demo: 'graph',
    intro: T('See speed as a curve. Pull it up and the motion gets punch.', 'Rýchlosť uvidíš ako krivku. Vytiahni ju a pohyb dostane šťavu.'),
    steps: [
      { t: T('Select a property with keyframes.', 'Označ vlastnosť s keyframami.') },
      { t: T('Open the Graph Editor.', 'Otvor Graph Editor.'), k: 'Shift + F3' },
      { t: T('Switch to Speed Graph (right-click the graph).', 'Prepni na Speed Graph (pravý klik do grafu).') },
      { t: T('Add Easy Ease to get an arc.', 'Pridaj Easy Ease, vznikne oblúk.'), k: 'F9' },
      { t: T('Drag the yellow handles outward.', 'Ťahaj žlté úchyty do strán.') },
      { t: T('Play it back and push it further.', 'Prehraj a skús to ešte výraznejšie.'), k: 'Space' }
    ],
    tips: [
      T('A tall, narrow peak means a fast whip in the middle.', 'Vysoký úzky vrchol znamená rýchly švih v strede.'),
      T('Speed Graph is enough to start with.', 'Na začiatok ti stačí Speed Graph.')
    ],
    videos: [
      { t: 'The Graph Editor explained simply', id: 'GdGbqVexjso', by: 'Moonlight Lab' },
      { t: 'Tech Talks: the Graph Editor', id: 'wVUIOeoLLP0', by: 'Adobe' },
      { t: 'The Graph Editor: the essential 5%', id: 'suCAnzD5aRE', by: 'Motion Teaching' }
    ],
    test: 't-keyframy', exercise: 'e-lopta'
  },
  {
    id: 'text', title: T('Text animation', 'Animácia textu'), mins: 18, demo: 'text',
    intro: T('Animate text letter by letter with a preset or your own animator.', 'Animuj text písmeno po písmene presetom alebo vlastným animátorom.'),
    steps: [
      { t: T('Pick the Text tool and type a word.', 'Vyber nástroj Text a napíš slovo.'), k: 'Ctrl + T|Cmd + T' },
      { t: T('Set font, size and colour in Character.', 'V paneli Character nastav písmo, veľkosť a farbu.') },
      { t: T('Drop the Typewriter preset on the layer.', 'Pretiahni na vrstvu preset Typewriter.') },
      { t: T('Press U and move the second keyframe to change speed.', 'Stlač U a posuň druhý keyframe, zmeníš rýchlosť.'), k: 'U' },
      { t: T('Add Animate › Opacity and set it to 0 %.', 'Pridaj Animate › Opacity a nastav 0 %.') },
      { t: T('Animate Range Selector Start from 0 to 100 %.', 'Animuj Range Selector Start z 0 na 100 %.') }
    ],
    tips: [
      T('Presets are fast, animators give control.', 'Presety sú rýchle, animátor ti dá kontrolu.'),
      T('Text is vector, so it scales without losing quality.', 'Text je vektor, zväčšíš ho bez straty kvality.')
    ],
    videos: [
      { t: 'How to use Text Animators', id: 'qNvlDZeVStQ', by: 'School of Motion' },
      { t: 'Text animation in under 6 minutes (2025)', id: '1zX-MHQ9u60', by: 'Legends Know It' },
      { t: '5 ways to animate text', id: 'IwGlho4PbYM', by: 'Obinary' }
    ],
    test: 't-text', exercise: 'e-pisaci'
  }
];

const K = [
  // first 34 keep the ids k1-1 … k1-34 so earlier progress survives
  [T('New project', 'Nový projekt'), 'Ctrl + Alt + N', 'Cmd + Opt + N', G.project],
  [T('New composition', 'Nová kompozícia'), 'Ctrl + N', 'Cmd + N', G.project],
  [T('Composition settings', 'Nastavenia kompozície'), 'Ctrl + K', 'Cmd + K', G.project],
  [T('Import file', 'Importovať súbor'), 'Ctrl + I', 'Cmd + I', G.project],
  [T('Save project', 'Uložiť projekt'), 'Ctrl + S', 'Cmd + S', G.project],
  [T('Save as', 'Uložiť ako'), 'Ctrl + Shift + S', 'Cmd + Shift + S', G.project],
  [T('Undo', 'Späť'), 'Ctrl + Z', 'Cmd + Z', G.project],
  [T('Redo', 'Znova'), 'Ctrl + Shift + Z', 'Cmd + Shift + Z', G.project],
  [T('Add to Render Queue', 'Pridať do Render Queue'), 'Ctrl + M / Ctrl + Shift + /', 'Cmd + M / Cmd + Shift + /', G.project],
  [T('Selection tool', 'Nástroj Výber'), 'V', 'V', G.tools],
  [T('Hand tool', 'Ruka'), 'H', 'H', G.tools],
  [T('Zoom tool', 'Lupa'), 'Z', 'Z', G.tools],
  [T('Rotation tool', 'Nástroj Rotácia'), 'W', 'W', G.tools],
  [T('Pen tool', 'Pero'), 'G', 'G', G.tools],
  [T('Shape tools', 'Tvary'), 'Q', 'Q', G.tools],
  [T('Text tool', 'Text'), 'Ctrl + T', 'Cmd + T', G.tools],
  [T('Pan Behind (anchor point)', 'Pan Behind (anchor point)'), 'Y', 'Y', G.tools],
  [T('Anchor Point', 'Anchor Point'), 'A', 'A', G.props],
  [T('Position', 'Position'), 'P', 'P', G.props],
  [T('Scale', 'Scale'), 'S', 'S', G.props],
  [T('Rotation', 'Rotation'), 'R', 'R', G.props],
  [T('Opacity', 'Opacity'), 'T', 'T', G.props],
  [T('Animated properties', 'Animované vlastnosti'), 'U', 'U', G.props],
  [T('New solid layer', 'Nová solid vrstva'), 'Ctrl + Y', 'Cmd + Y', G.layers],
  [T('Duplicate layer', 'Duplikovať vrstvu'), 'Ctrl + D', 'Cmd + D', G.layers],
  [T('Split layer', 'Rozdeliť vrstvu'), 'Ctrl + Shift + D', 'Cmd + Shift + D', G.layers],
  [T('Fit layer to comp', 'Prispôsobiť vrstvu kompozícii'), 'Ctrl + Alt + F', 'Cmd + Opt + F', G.layers],
  [T('Trim layer start', 'Orezať začiatok vrstvy'), 'Alt + [', 'Opt + [', G.layers],
  [T('Trim layer end', 'Orezať koniec vrstvy'), 'Alt + ]', 'Opt + ]', G.layers],
  [T('Play preview', 'Prehrať náhľad'), 'Space', 'Space', G.time],
  [T('Easy Ease', 'Easy Ease'), 'F9', 'F9', G.time],
  [T('Graph Editor', 'Graph Editor'), 'Shift + F3', 'Shift + F3', G.time],
  [T('Next / previous keyframe', 'Ďalší / predošlý keyframe'), 'K / J', 'K / J', G.time],
  [T('Start / end of comp', 'Začiatok / koniec kompozície'), 'Home / End', 'Home / End', G.time],
  [T('Pre-compose', 'Pre-compose'), 'Ctrl + Shift + C', 'Cmd + Shift + C', G.layers],
  [T('New null object', 'Nový null objekt'), 'Ctrl + Alt + Shift + Y', 'Cmd + Opt + Shift + Y', G.layers],
  [T('Mask path', 'Cesta masky'), 'M', 'M', G.props],
  [T('Layer in point to time', 'Začiatok vrstvy na ukazovateľ'), '[', '[', G.time],
  [T('Layer out point to time', 'Koniec vrstvy na ukazovateľ'), ']', ']', G.time],
  [T('Work area start / end', 'Začiatok / koniec work area'), 'B / N', 'B / N', G.time]
];
export const shortcuts = K.map(([a, w, m, group], i) => ({ id: i < 34 ? 'k1-' + (i + 1) : 'ae-' + (i + 1), a, w, m, group }));

export const tests = [
  {
    id: 't-rozhranie', title: T('Interface and layers', 'Rozhranie a vrstvy'), lesson: 'rozhranie',
    questions: [
      { type: 'choice', q: T('Which panel holds all imported files?', 'V ktorom paneli sú všetky importované súbory?'), opts: ['Timeline', 'Project', 'Composition', 'Effects & Presets'], a: 1, why: T('Project stores files. You drag them into the Timeline to use them.', 'Project je sklad súborov. Do Timeline ich pretiahneš, keď ich chceš použiť.') },
      { type: 'choice', q: T('Where do you set 1920 × 1080 and 25 fps?', 'Kde nastavíš 1920 × 1080 a 25 fps?'), opts: ['Render Queue', 'Preferences', 'Composition Settings', 'Character'], a: 2, why: T('Composition Settings holds size, frame rate and duration.', 'Composition Settings drží rozmer, fps aj dĺžku.') },
      { type: 'keys', q: T('Press the shortcut for composition settings.', 'Stlač skratku pre nastavenia kompozície.'), w: 'Ctrl + K', m: 'Cmd + K', why: T('Ctrl + K (Mac: Cmd + K).', 'Ctrl + K (Mac: Cmd + K).') },
      { type: 'choice', q: T('A layer rotates and scales around its…', 'Vrstva sa otáča a zväčšuje okolo…'), opts: ['Position', 'Anchor Point', T('Comp centre', 'stredu kompozície'), T('Top-left corner', 'ľavého horného rohu')], a: 1, why: T('Anchor Point. Move it with Pan Behind (Y).', 'Anchor Point. Posunieš ho nástrojom Pan Behind (Y).') },
      { type: 'keys', q: T('Press the key that shows only Position.', 'Stlač kláves, ktorý ukáže iba Position.'), w: 'P', m: 'P', why: T('P Position, S Scale, R Rotation, T Opacity, A Anchor Point.', 'P Position, S Scale, R Rotation, T Opacity, A Anchor Point.') },
      { type: 'choice', q: T('Which key shows Opacity?', 'Ktorý kláves ukáže Opacity?'), opts: ['O', 'T', 'Y', 'A'], a: 1, why: T('T, as in Transparency.', 'T, ako Transparency.') },
      { type: 'keys', q: T('Press the shortcut for a new solid.', 'Stlač skratku pre novú solid vrstvu.'), w: 'Ctrl + Y', m: 'Cmd + Y', why: T('Ctrl + Y (Mac: Cmd + Y).', 'Ctrl + Y (Mac: Cmd + Y).') },
      { type: 'order', q: T('Put the project setup in order.', 'Zoraď kroky pri zakladaní projektu.'), items: [T('New project', 'Nový projekt'), T('New 1920 × 1080 comp', 'Nová kompozícia 1920 × 1080'), T('Import files', 'Import súborov'), T('Drag into Timeline', 'Pretiahnutie do Timeline'), T('Save', 'Uloženie')], why: T('Project and comp first, then files. Save as you go.', 'Najprv projekt a kompozícia, potom súbory. Ukladaj priebežne.') }
    ]
  },
  {
    id: 't-keyframy', title: T('Keyframes and Graph Editor', 'Keyframy a Graph Editor'), lesson: 'keyframy',
    questions: [
      { type: 'keys', q: T('Press the shortcut for Easy Ease.', 'Stlač skratku pre Easy Ease.'), w: 'F9', m: 'F9', why: T('F9. On a small Mac keyboard you may need Fn.', 'F9. Na malej klávesnici Macu možno treba aj Fn.') },
      { type: 'choice', q: T('How do you make the first Position keyframe?', 'Ako vytvoríš prvý keyframe pre Position?'), opts: [T('Double-click the layer', 'Dvojklik na vrstvu'), T('Click the stopwatch', 'Klik na stopky'), T('Press F9', 'Stlačíš F9'), T('Right-click the comp', 'Pravý klik na kompozíciu')], a: 1, why: T('The stopwatch turns on animation and sets a keyframe.', 'Stopky zapnú animáciu a vytvoria keyframe.') },
      { type: 'keys', q: T('Press the key that shows animated properties.', 'Stlač kláves, ktorý ukáže animované vlastnosti.'), w: 'U', m: 'U', why: T('U. Press it twice to see everything you changed.', 'U. Dvakrát U ukáže všetko, čo si zmenil.') },
      { type: 'choice', q: T('Why does motion without easing look robotic?', 'Prečo pôsobí pohyb bez Easy Ease roboticky?'), opts: [T('Too slow', 'Je príliš pomalý'), T('Constant speed', 'Ide stále rovnakou rýchlosťou'), T('Too few frames', 'Má málo snímok'), T('No motion blur', 'Chýba motion blur')], a: 1, why: T('Real objects speed up and slow down.', 'Skutočné veci zrýchľujú a spomaľujú.') },
      { type: 'keys', q: T('Press the shortcut for the Graph Editor.', 'Stlač skratku pre Graph Editor.'), w: 'Shift + F3', m: 'Shift + F3', why: T('Shift + F3 toggles it.', 'Shift + F3 ho prepína.') },
      { type: 'choice', q: T('What does the Speed Graph show?', 'Čo ukazuje Speed Graph?'), opts: [T('Property value', 'Hodnotu vlastnosti'), T('Speed of change', 'Rýchlosť zmeny'), T('Keyframe count', 'Počet keyframov'), T('Volume', 'Hlasitosť')], a: 1, why: T('An arc means speeding up and slowing down.', 'Oblúk znamená zrýchlenie a spomalenie.') },
      { type: 'choice', q: T('Which keys jump between keyframes?', 'Ktoré klávesy skáču medzi keyframami?'), opts: ['J / K', 'Q / W', 'B / N', 'I / O'], a: 0, why: T('J previous, K next.', 'J predošlý, K ďalší.') },
      { type: 'order', q: T('Order a simple animation.', 'Zoraď kroky jednoduchej animácie.'), items: [T('Select layer, press P', 'Vyber vrstvu, stlač P'), T('Click the stopwatch', 'Klikni na stopky'), T('Move time and the layer', 'Posuň čas a vrstvu'), T('Select keys, press F9', 'Označ keyframy, stlač F9'), T('Preview', 'Prehraj náhľad')], why: T('Property, two keyframes, ease, check.', 'Vlastnosť, dva keyframy, Easy Ease, kontrola.') }
    ]
  },
  {
    id: 't-text', title: T('Text', 'Text'), lesson: 'text',
    questions: [
      { type: 'choice', q: T('Where is the Typewriter preset?', 'Kde nájdeš preset Typewriter?'), opts: ['Project', 'Effects & Presets', 'File', 'Render Queue'], a: 1, why: T('Effects & Presets holds effects and animation presets.', 'Effects & Presets obsahuje efekty aj animačné presety.') },
      { type: 'choice', q: T('What does the Range Selector do?', 'Čo robí Range Selector?'), opts: [T('Picks a font', 'Vyberá písmo'), T('Chooses which letters are affected', 'Určuje, na ktoré písmená animácia pôsobí'), T('Changes colour', 'Mení farbu'), T('Exports text', 'Exportuje text')], a: 1, why: T('Animate Start or End and the effect sweeps across letters.', 'Animuješ Start alebo End a efekt prejde cez písmená.') },
      { type: 'keys', q: T('Press the shortcut for the Text tool.', 'Stlač skratku pre nástroj Text.'), w: 'Ctrl + T', m: 'Cmd + T', why: T('Ctrl + T (Mac: Cmd + T).', 'Ctrl + T (Mac: Cmd + T).') },
      { type: 'choice', q: T('Why does text stay sharp when scaled up?', 'Prečo ostane text ostrý aj po zväčšení?'), opts: [T('It is vector', 'Je vektor'), T('It is 4K', 'Je v 4K'), T('Motion blur', 'Motion blur'), T('It is a solid', 'Je to solid')], a: 0, why: T('Text layers are vector shapes.', 'Textové vrstvy sú vektorové.') },
      { type: 'choice', q: T('Best format to hand in a clip?', 'Najlepší formát na odovzdanie klipu?'), opts: ['H.264 (.mp4)', 'GIF', 'WAV', 'PSD'], a: 0, why: T('Small, good quality, plays almost anywhere.', 'Malý, kvalitný a prehrá sa takmer všade.') }
    ]
  }
];

export const exercises = [
  {
    id: 'e-lopta', title: T('Bouncing ball', 'Skákajúca lopta'), mins: 30, lesson: 'keyframy', techniques: ['Keyframes', 'Easy Ease', 'Squash & stretch'],
    brief: T('A ball bounces three times, each bounce lower, squashing on impact. 1920 × 1080, 25 fps, 4 s.', 'Lopta trikrát dopadne, každý skok nižší, pri dopade sa stlačí. 1920 × 1080, 25 fps, 4 s.'),
    hints: [T('Animate Position Y first: linear at impact, eased at the top.', 'Najprv animuj Position Y: pri dopade lineárne, na vrchole Easy Ease.'), T('Squash: Scale 120 / 80 % on impact, back 2 frames later.', 'Squash: Scale 120 / 80 % pri dopade, o 2 snímky späť.')],
    checklist: [T('1920 × 1080, 25 fps', '1920 × 1080, 25 fps'), T('Three lower bounces', 'Tri nižšie skoky'), T('Eased peaks', 'Mäkké vrcholy'), T('Squash on impact', 'Squash pri dopade'), T('Exported as .mp4', 'Export do .mp4')]
  },
  {
    id: 'e-logo', title: T('Logo reveal', 'Logo sa objaví'), mins: 20, lesson: 'vrstvy', techniques: ['Opacity', 'Scale', 'Easy Ease'],
    brief: T('A simple logo fades in from 0 % and grows from 80 % to 100 % in 1 s, then holds for 2 s.', 'Jednoduché logo nabehne z 0 % a 80 % veľkosti na 100 % za 1 s a potom 2 s stojí.'),
    hints: [T('Use T and S, keyframes at the same times.', 'Použi T a S, keyframy na rovnakých miestach.'), T('Ease both keyframes with F9.', 'Oba keyframy uhlaď cez F9.')],
    checklist: [T('Logo centred and readable', 'Logo v strede a čitateľné'), T('Smooth start', 'Plynulý nástup'), T('Opacity and Scale animated', 'Animované Opacity aj Scale'), T('Holds at the end', 'Na konci stojí'), T('Exported as .mp4', 'Export do .mp4')]
  },
  {
    id: 'e-pisaci', title: T('Typewriter', 'Písací stroj'), mins: 25, lesson: 'text', techniques: ['Text', 'Typewriter', 'Range Selector'],
    brief: T('Type “I am learning After Effects” letter by letter with a blinking cursor. 5 s.', 'Napíš „Učím sa After Effects“ písmeno po písmene s blikajúcim kurzorom. 5 s.'),
    hints: [T('Typewriter is in Effects & Presets.', 'Typewriter je v Effects & Presets.'), T('The cursor is a separate “|” layer with Opacity keyframes.', 'Kurzor je samostatná vrstva „|“ s keyframami Opacity.')],
    checklist: [T('Letters appear one by one', 'Písmená sa objavujú postupne'), T('Even pace', 'Rovnomerné tempo'), T('Blinking cursor', 'Blikajúci kurzor'), T('Readable font', 'Čitateľné písmo'), T('Exported as .mp4', 'Export do .mp4')]
  }
];

export const challenges = [
  { t: T('Three words on the beat', '3 slová v rytme'), d: T('Three words, each on a different beat. Max 3 s.', 'Tri slová, každé na iný úder. Max 3 s.'), mins: 10, lesson: 'text' },
  { t: T('Logo in 10 minutes', 'Logo za 10 minút'), d: T('Circle and text, Opacity + Scale, Easy Ease.', 'Kruh a text, Opacity + Scale, Easy Ease.'), mins: 10, lesson: 'vrstvy' },
  { t: T('Pendulum', 'Kyvadlo'), d: T('Anchor point on top, swing with Rotation.', 'Anchor point hore, kývanie cez Rotation.'), mins: 10, lesson: 'vrstvy' },
  { t: T('Sharpest curve', 'Najostrejšia krivka'), d: T('A square crosses in 1 s with the strongest whip you can make.', 'Štvorec preletí za 1 s s čo najprudším švihom.'), mins: 10, lesson: 'graph' },
  { t: T('Shortcut sprint', 'Šprint skratiek'), d: T('Pass the shortcut quiz without a mistake.', 'Prejdi kvíz skratiek bez chyby.'), mins: 5, test: 'keys-ae' },
  { t: T('Beating heart', 'Bijúce srdce'), d: T('A heart pulses twice, rests, three times over.', 'Srdce dvakrát pulzne a oddýchne, trikrát.'), mins: 15, lesson: 'keyframy' }
];

// second wave: new lessons and goal tags (see ae-more.js)
lessons.push(...more.lessons); shortcuts.push(...more.shortcuts); tests.push(...more.tests);
exercises.push(...more.exercises); challenges.push(...more.challenges);
for (const x of [...lessons, ...tests, ...exercises]) if (!x.goals && more.TAGS[x.id]) x.goals = more.TAGS[x.id];

// After Effects: second wave of lessons, one track per goal (mg, kt, fbf, vfx).
// Videos are YouTube searches so they always land on current tutorials.
const T = (en, sk) => ({ en, sk });
const G = {
  tools: T('Tools', 'Nástroje'), props: T('Properties', 'Vlastnosti'),
  layers: T('Layers', 'Vrstvy'), time: T('Timeline', 'Časová os'), project: T('Project', 'Projekt')
};

// goal tags for the first-wave items, by id
export const TAGS = {
  vrstvy: ['mg', 'fbf'], keyframy: ['mg', 'kt', 'fbf'], graph: ['mg', 'kt'], text: ['kt'],
  't-text': ['kt'], 't-keyframy': ['mg'], 'e-logo': ['mg'], 'e-pisaci': ['kt'], 'e-lopta': ['fbf', 'mg']
};

export const lessons = [
  {
    id: 'ae-shapes', goals: ['mg'], title: T('Shape layers and Trim Paths', 'Shape vrstvy a Trim Paths'), mins: 18,
    intro: T('Draw vector shapes and make lines draw themselves on. This is the core of most motion graphics.', 'Nakresli vektorové tvary a nechaj čiary, aby sa samy nakreslili. Na tom stojí väčšina motion grafiky.'),
    steps: [
      { t: T('Deselect all layers, pick the Shape tools and drag a rectangle or ellipse.', 'Odznač vrstvy, vyber Shape nástroje a natiahni obdĺžnik alebo elipsu.'), k: 'Q' },
      { t: T('Draw a line with the Pen tool: click, click, then turn Fill off and give it a Stroke.', 'Perom nakresli čiaru: klik, klik, vypni Fill a nastav Stroke.'), k: 'G' },
      { t: T('In the layer\'s Contents click Add ▸ Trim Paths.', 'V Contents vrstvy klikni Add ▸ Trim Paths.') },
      { t: T('Keyframe End from 0 % to 100 % over 1 s.', 'Nastav keyframy End z 0 % na 100 % za 1 s.') },
      { t: T('Ease the keyframes, then open the Graph Editor and make the curve snappy.', 'Uhlaď keyframy a v Graph Editore sprav krivku svižnú.'), k: 'F9' },
      { t: T('Add ▸ Repeater to copy the shape in a ring or a row.', 'Add ▸ Repeater skopíruje tvar do kruhu alebo radu.') }
    ],
    tips: [
      T('Animate Offset in Trim Paths to make a dash run around a shape forever.', 'Animuj Offset v Trim Paths a čiarka bude donekonečna behať okolo tvaru.'),
      T('Round Corners and Wiggle Paths in the Add menu give instant character.', 'Round Corners a Wiggle Paths v menu Add hneď dodajú charakter.')
    ],
    videos: [
      { t: 'Trim Paths in After Effects', q: 'After Effects trim paths tutorial' },
      { t: 'Shape layer basics', q: 'After Effects shape layers for beginners 2026' },
      { t: 'Repeater tricks', q: 'After Effects repeater shape layer motion graphics' }
    ],
    test: 't-shapes', exercise: 'e-loader'
  },
  {
    id: 'ae-parent', goals: ['mg', 'fbf'], title: T('Parenting and nulls', 'Parenting a nully'), mins: 14,
    intro: T('Link layers so one controls many. A single null can move a whole UI card or a character\'s arm.', 'Prepoj vrstvy, aby jedna ovládala mnohé. Jeden null pohne celou UI kartou alebo rukou postavy.'),
    steps: [
      { t: T('Create a null object.', 'Vytvor null objekt.'), k: 'Ctrl + Alt + Shift + Y|Cmd + Opt + Shift + Y' },
      { t: T('Drag the pick whip (spiral icon) of a layer onto the null.', 'Pretiahni pick whip (špirálu) vrstvy na null.') },
      { t: T('Move, scale or rotate the null: the children follow.', 'Posuň, zväčši alebo otoč null: deti ho nasledujú.'), k: 'P' },
      { t: T('Chain parents: hand → forearm → upper arm.', 'Reťaz rodičov: dlaň → predlaktie → rameno.') },
      { t: T('Put each anchor point on its joint so it rotates naturally.', 'Anchor point daj do kĺbu, aby sa otáčal prirodzene.'), k: 'Y' },
      { t: T('Offset children by a few frames for overlapping motion.', 'Posuň deti o pár snímok pre prekrývajúci sa pohyb.') }
    ],
    tips: [
      T('Children keep their own Opacity: parenting only passes on Position, Scale and Rotation.', 'Deti si nechajú vlastné Opacity: parenting odovzdáva len Position, Scale a Rotation.'),
      T('Name your nulls (“CTRL card”, “CTRL arm”) or the Timeline gets confusing.', 'Pomenuj nully („CTRL karta“, „CTRL ruka“), inak sa Timeline zamotá.')
    ],
    videos: [
      { t: 'Parenting explained', q: 'After Effects parenting null object tutorial' },
      { t: 'UI animation with nulls', q: 'After Effects UI animation tutorial app' }
    ],
    test: 't-shapes', exercise: 'e-ui'
  },
  {
    id: 'ae-expr', goals: ['mg', 'kt'], title: T('First expressions', 'Prvé expressions'), mins: 16,
    intro: T('Three tiny lines of code replace hundreds of keyframes: wiggle, loopOut and time.', 'Tri krátke riadky kódu nahradia stovky keyframov: wiggle, loopOut a time.'),
    steps: [
      { t: T('Alt-click (Mac: Opt-click) the stopwatch of Position to add an expression.', 'Alt+klik (Mac: Opt+klik) na stopky Position pridá expression.') },
      { t: T('Type wiggle(2, 30): two shakes a second, up to 30 px.', 'Napíš wiggle(2, 30): dve zatrasenia za sekundu, do 30 px.') },
      { t: T('On Rotation type time * 90: it spins 90° every second.', 'Do Rotation napíš time * 90: otočí sa o 90° každú sekundu.') },
      { t: T('Keyframe a short bounce, then add loopOut("cycle") to repeat it.', 'Sprav krátky skok a pridaj loopOut("cycle"), aby sa opakoval.') },
      { t: T('Show every expression in the comp.', 'Ukáž všetky expressions v kompozícii.'), k: 'E E' },
      { t: T('Add Effect ▸ Expression Controls ▸ Slider Control and pick-whip wiggle to it.', 'Pridaj Effect ▸ Expression Controls ▸ Slider Control a prepoj wiggle naň.') }
    ],
    tips: [
      T('The expression editor autocompletes. Errors show as a yellow bar: read it, it says the line.', 'Editor expressions dopĺňa slová. Chyba je žltý pruh: prečítaj ho, povie riadok.'),
      T('loopOut("pingpong") plays forward then backward, great for breathing UI.', 'loopOut("pingpong") hrá dopredu a späť, ideálne na „dýchajúce“ UI.')
    ],
    videos: [
      { t: 'Wiggle, loopOut and time', q: 'After Effects expressions for beginners wiggle loopOut' },
      { t: 'Expression controls', q: 'After Effects slider control expression tutorial' }
    ],
    test: 't-expr', exercise: 'e-ui'
  },
  {
    id: 'ae-kinetic', goals: ['kt'], title: T('Kinetic typography', 'Kinetická typografia'), mins: 20,
    intro: T('Make words move with meaning: per-word animators, scale punches and camera moves.', 'Rozpohybuj slová s významom: animátory po slovách, údery mierkou a pohyb kamery.'),
    steps: [
      { t: T('Make a text layer and type one short line.', 'Vytvor textovú vrstvu a napíš jeden krátky riadok.'), k: 'Ctrl + Alt + Shift + T|Cmd + Opt + Shift + T' },
      { t: T('Text ▸ Animate ▸ Position, set Y to 100 so letters start lower.', 'Text ▸ Animate ▸ Position, nastav Y na 100, nech písmená začnú nižšie.') },
      { t: T('Add Opacity to the same animator (Add ▸ Property) and set it to 0 %.', 'Do toho istého animátora pridaj Opacity (Add ▸ Property) a daj 0 %.') },
      { t: T('In the Range Selector set Advanced ▸ Based On to Words, then keyframe Offset.', 'V Range Selectore nastav Advanced ▸ Based On na Words a animuj Offset.') },
      { t: T('Split long lines into separate layers and stagger them by a few frames.', 'Dlhé riadky rozdeľ do samostatných vrstiev a posuň ich o pár snímok.') },
      { t: T('Punch key words: scale them from 120 % to 100 % with a fast ease.', 'Zdôrazni kľúčové slová: Scale zo 120 % na 100 % s rýchlym ease.'), k: 'S' }
    ],
    tips: [
      T('One idea per screen. If you can\'t read it twice in its time, it\'s too long.', 'Jedna myšlienka na obrazovku. Ak sa to nedá prečítať dvakrát, je to dlhé.'),
      T('Set Range Selector ▸ Shape to Ramp Up for a smooth wave instead of a hard edge.', 'Range Selector ▸ Shape na Ramp Up dá plynulú vlnu namiesto ostrej hrany.')
    ],
    videos: [
      { t: 'Kinetic typography from scratch', q: 'After Effects kinetic typography tutorial 2026' },
      { t: 'Text animators deep dive', q: 'After Effects text animator range selector words' }
    ],
    test: 't-kinetic', exercise: 'e-kinetic'
  },
  {
    id: 'ae-lyric', goals: ['kt'], title: T('Lyric video on the beat', 'Lyric video do rytmu'), mins: 18,
    intro: T('Mark the beats, then hang every line of text on them.', 'Označ údery a na ne zaves každý riadok textu.'),
    steps: [
      { t: T('Import the song and drop it into the comp.', 'Importuj pesničku a daj ju do kompozície.'), k: 'Ctrl + I|Cmd + I' },
      { t: T('Show the waveform to see the kicks.', 'Ukáž waveform, uvidíš kopáky.'), k: 'L L' },
      { t: T('Play and tap * on the numpad on every beat to drop markers.', 'Prehrávaj a na každý úder ťukni * na numerickej klávesnici, vzniknú markery.'), k: '* (numpad)' },
      { t: T('Trim each text layer to start on a marker.', 'Každú textovú vrstvu oreži, nech začína na markeri.'), k: 'Alt + [|Opt + [' },
      { t: T('Right-click the audio ▸ Keyframe Assistant ▸ Convert Audio to Keyframes.', 'Pravý klik na audio ▸ Keyframe Assistant ▸ Convert Audio to Keyframes.') },
      { t: T('Pick-whip Scale of a title to the new Both Channels slider for a pulse.', 'Prepoj Scale titulku so sliderom Both Channels, bude pulzovať.') }
    ],
    tips: [
      T('Double-click a marker to add a comment, like the lyric line it belongs to.', 'Dvojklik na marker pridá komentár, napríklad riadok textu.'),
      T('Keep text 1–2 frames before the beat: the eye needs a moment to catch up.', 'Text daj 1–2 snímky pred úder: oko potrebuje chvíľu.')
    ],
    videos: [
      { t: 'Lyric video in After Effects', q: 'After Effects lyric video tutorial' },
      { t: 'Convert audio to keyframes', q: 'After Effects convert audio to keyframes beat sync' }
    ],
    test: 't-kinetic', exercise: 'e-kinetic'
  },
  {
    id: 'ae-fbf', goals: ['fbf'], title: T('Frame by frame in After Effects', 'Snímka po snímke v After Effects'), mins: 20,
    intro: T('Paint straight onto layers, hold keyframes and shoot “on twos” for a hand-made feel.', 'Maľuj priamo na vrstvy, drž keyframy a animuj „po dvojkách“ pre ručný pocit.'),
    steps: [
      { t: T('Make a solid, double-click it to open the Layer panel.', 'Vytvor solid a dvojklikom ho otvor v paneli Layer.'), k: 'Ctrl + Y|Cmd + Y' },
      { t: T('Pick the Brush tool and in the Paint panel set Duration to Single Frame.', 'Vyber Brush a v paneli Paint nastav Duration na Single Frame.'), k: 'Ctrl + B|Cmd + B' },
      { t: T('Draw, step two frames forward, draw the next pose.', 'Nakresli, posuň sa o dve snímky, nakresli ďalšiu pózu.'), k: 'Ctrl + →|Cmd + →' },
      { t: T('Turn keyframes into holds so poses snap instead of sliding.', 'Zmeň keyframy na hold, aby pózy skákali, nie kĺzali.'), k: 'Ctrl + Alt + H|Cmd + Opt + H' },
      { t: T('Add Effect ▸ Time ▸ Posterize Time at 12 fps to put smooth motion on twos.', 'Pridaj Effect ▸ Time ▸ Posterize Time na 12 fps, plynulý pohyb pôjde po dvojkách.') },
      { t: T('Add Turbulent Displace with a wiggled Evolution for a “boiling” line.', 'Pridaj Turbulent Displace s wiggle na Evolution pre „vrúcu“ čiaru.') }
    ],
    tips: [
      T('Onion skin: duplicate the layer, lower its opacity and offset it a frame back.', 'Onion skin: duplikuj vrstvu, zníž opacity a posuň ju o snímku späť.'),
      T('Draw the key poses first, then the in-betweens.', 'Najprv nakresli kľúčové pózy, potom medzifázy.')
    ],
    videos: [
      { t: 'Frame by frame in After Effects', q: 'After Effects frame by frame animation brush tool' },
      { t: 'Hand-drawn boil effect', q: 'After Effects boil effect hand drawn look' }
    ],
    test: 't-fbf', exercise: 'e-flame'
  },
  {
    id: 'ae-puppet', goals: ['fbf', 'mg'], title: T('Puppet pins and simple rigs', 'Puppet piny a jednoduché rigy'), mins: 16,
    intro: T('Bend a flat drawing like rubber: put pins on joints and move them.', 'Ohni plochú kresbu ako gumu: daj piny do kĺbov a hýb nimi.'),
    steps: [
      { t: T('Import a character drawn on separate layers (PNG or AI).', 'Importuj postavičku nakreslenú na samostatných vrstvách (PNG alebo AI).'), k: 'Ctrl + I|Cmd + I' },
      { t: T('Pick the Puppet Position Pin tool.', 'Vyber nástroj Puppet Position Pin.'), k: 'Ctrl + P|Cmd + P' },
      { t: T('Click pins on shoulder, elbow and hand.', 'Klikni piny na rameno, lakeť a dlaň.') },
      { t: T('Move the hand pin at different times: keyframes appear automatically.', 'Posúvaj pin dlane v rôznych časoch: keyframy vzniknú samy.') },
      { t: T('Add Starch pins where it must stay stiff.', 'Kde má ostať tuhé, pridaj Starch piny.') },
      { t: T('Parent the pinned limb to the body so it travels with it.', 'Končatinu s pinmi prepoj na telo, nech sa hýbe s ním.') }
    ],
    tips: [
      T('Hold Ctrl (Mac: Cmd) while dragging a pin to record it live in real time.', 'Drž Ctrl (Mac: Cmd) pri ťahaní pinu a nahráš pohyb naživo.'),
      T('Fewer pins bend more smoothly than many.', 'Menej pinov ohýba plynulejšie než veľa.')
    ],
    videos: [
      { t: 'Puppet tool basics', q: 'After Effects puppet pin tool tutorial' },
      { t: 'Character rig for beginners', q: 'After Effects simple character rig tutorial' }
    ],
    test: 't-fbf', exercise: 'e-wave'
  },
  {
    id: 'ae-track', goals: ['vfx'], title: T('Tracking: put things into footage', 'Tracking: vlož veci do záberu'), mins: 18,
    intro: T('Let After Effects follow the camera so your text or graphics stick to the real scene.', 'Nechaj After Effects sledovať kameru, aby text a grafika držali v reálnej scéne.'),
    steps: [
      { t: T('Select a handheld clip and choose Animation ▸ Track Camera.', 'Vyber záber z ruky a zvoľ Animation ▸ Track Camera.') },
      { t: T('Wait for analysis, then hover to see the coloured track points.', 'Počkaj na analýzu a ukáž myšou farebné body.') },
      { t: T('Select 3 or more points on a flat surface (floor, wall).', 'Označ 3 a viac bodov na rovnej ploche (podlaha, stena).') },
      { t: T('Right-click ▸ Create Text and Camera.', 'Pravý klik ▸ Create Text and Camera.') },
      { t: T('For a 2D track open Window ▸ Tracker ▸ Track Motion and follow one high-contrast spot.', 'Pre 2D tracking otvor Window ▸ Tracker ▸ Track Motion a sleduj jeden kontrastný bod.') },
      { t: T('Apply the track to a null and parent your graphics to it.', 'Track aplikuj na null a grafiku naň prepoj.'), k: 'Ctrl + Alt + Shift + Y|Cmd + Opt + Shift + Y' }
    ],
    tips: [
      T('Sharp footage with texture tracks best. Blurry, smooth walls fail.', 'Ostrý záber s textúrou sa trackuje najlepšie. Rozmazané hladké steny zlyhajú.'),
      T('Match the grain and light of the shot or the graphic will look pasted on.', 'Prispôsob zrno a svetlo záberu, inak grafika pôsobí nalepená.')
    ],
    videos: [
      { t: '3D Camera Tracker', q: 'After Effects 3D camera tracker tutorial' },
      { t: 'Track Motion and nulls', q: 'After Effects motion tracking null object tutorial' }
    ],
    test: 't-vfx', exercise: 'e-track'
  },
  {
    id: 'ae-key', goals: ['vfx'], title: T('Green screen and Roto Brush', 'Green screen a Roto Brush'), mins: 20,
    intro: T('Cut people out of the background: Keylight for green screens, Roto Brush for everything else.', 'Vystrihni ľudí z pozadia: Keylight na green screen, Roto Brush na všetko ostatné.'),
    steps: [
      { t: T('Apply Effect ▸ Keying ▸ Keylight (1.2) to the green-screen clip.', 'Na green-screen záber daj Effect ▸ Keying ▸ Keylight (1.2).'), k: 'F3' },
      { t: T('Pick Screen Colour with the eyedropper on the green.', 'Kvapkadlom vyber Screen Colour na zelenej.') },
      { t: T('Switch View to Screen Matte and raise Clip Black / lower Clip White until it\'s pure black and white.', 'Prepni View na Screen Matte a uprav Clip Black / Clip White, kým je čisto čierno-biely.') },
      { t: T('For footage without a green screen, double-click the clip and pick Roto Brush.', 'Pri zábere bez green screenu dvojklikni klip a vyber Roto Brush.'), k: 'Alt + W|Opt + W' },
      { t: T('Paint over the subject; Alt-paint (Mac: Opt) to remove areas. Let it propagate.', 'Premaľuj objekt; s Alt (Mac: Opt) odoberáš. Nechaj ho prepočítať ďalšie snímky.') },
      { t: T('Freeze the result, then put a new background layer underneath.', 'Výsledok zmraz (Freeze) a pod neho daj nové pozadie.') }
    ],
    tips: [
      T('Add Advanced Spill Suppressor to remove green edges on hair and skin.', 'Advanced Spill Suppressor odstráni zelené okraje na vlasoch a koži.'),
      T('Light the green screen evenly when shooting: fixing it later costs hours.', 'Green screen pri natáčaní nasvieť rovnomerne: oprava neskôr stojí hodiny.')
    ],
    videos: [
      { t: 'Keylight step by step', q: 'After Effects keylight green screen tutorial' },
      { t: 'Roto Brush in After Effects', q: 'After Effects roto brush tutorial 2026' }
    ],
    test: 't-vfx', exercise: 'e-key'
  },
  {
    id: 'ae-3d', goals: ['vfx', 'mg'], title: T('3D layers, camera and lights', '3D vrstvy, kamera a svetlá'), mins: 18,
    intro: T('Turn flat layers into a 3D scene, fly a camera through it and light it.', 'Z plochých vrstiev sprav 3D scénu, preleť ňou kamerou a nasvieť ju.'),
    steps: [
      { t: T('Tick the 3D cube switch on a few layers and spread them in Z.', 'Zaškrtni 3D kocku na pár vrstvách a rozlož ich v osi Z.'), k: 'P' },
      { t: T('Add a camera (2-node is easiest).', 'Pridaj kameru (2-node je najjednoduchšia).'), k: 'Ctrl + Alt + Shift + C|Cmd + Opt + Shift + C' },
      { t: T('Orbit and pan with the camera tools.', 'Kameru otáčaj a posúvaj kamerovými nástrojmi.'), k: 'C' },
      { t: T('Keyframe the camera\'s Position for a slow push in.', 'Animuj Position kamery pre pomalý nájazd.') },
      { t: T('Add a light and turn on shadows on the layers (Material Options ▸ Casts Shadows).', 'Pridaj svetlo a zapni tiene (Material Options ▸ Casts Shadows).'), k: 'Ctrl + Alt + Shift + L|Cmd + Opt + Shift + L' },
      { t: T('Try importing a 3D model (GLB or OBJ) with the Advanced 3D renderer.', 'Skús importovať 3D model (GLB alebo OBJ) s rendererom Advanced 3D.'), k: 'Ctrl + I|Cmd + I' }
    ],
    tips: [
      T('Turn on Depth of Field on the camera for instant cinematic depth.', 'Zapni na kamere Depth of Field a hneď to vyzerá filmovo.'),
      T('Keep the camera moving slowly. Fast 3D moves feel cheap.', 'Kamerou hýb pomaly. Rýchle 3D pohyby pôsobia lacno.')
    ],
    videos: [
      { t: '3D camera basics', q: 'After Effects 3D camera tutorial beginners' },
      { t: '3D models in After Effects', q: 'After Effects import 3D model GLB advanced 3D' }
    ],
    test: 't-vfx', exercise: 'e-track'
  },
  {
    id: 'ae-render', title: T('Render and deliver', 'Render a odovzdanie'), mins: 12,
    intro: T('Pick the right file for each place: social, client, or an editor in Premiere.', 'Vyber správny súbor pre každé miesto: sociálne siete, klient alebo strihač v Premiere.'),
    steps: [
      { t: T('Set the work area to what you want to render.', 'Nastav work area na časť, ktorú chceš renderovať.'), k: 'B / N' },
      { t: T('For a quick MP4: Add to Render Queue and choose H.264.', 'Rýchle MP4: Add to Render Queue a zvoľ H.264.'), k: 'Ctrl + M|Cmd + Ctrl + M' },
      { t: T('For many formats at once send it to Media Encoder.', 'Viac formátov naraz pošli do Media Encoderu.'), k: 'Ctrl + Alt + M|Cmd + Opt + M' },
      { t: T('Need transparency? Use ProRes 4444 with RGB + Alpha.', 'Potrebuješ priehľadnosť? ProRes 4444 s RGB + Alpha.') },
      { t: T('Check the file: right length, sound, no black frames.', 'Skontroluj súbor: dĺžka, zvuk, žiadne čierne snímky.') },
      { t: T('Collect Files before sending a project so nothing goes missing.', 'Pred odoslaním projektu použi Collect Files, nič nebude chýbať.') }
    ],
    tips: [
      T('Render a short test of the hardest part before the whole thing.', 'Najprv vyrenderuj krátky test najťažšej časti.'),
      T('Social apps re-compress: a high bitrate source survives better.', 'Sociálne siete znovu komprimujú: zdroj s vyšším bitrate to prežije lepšie.')
    ],
    videos: [
      { t: 'Export from After Effects', q: 'After Effects export mp4 render queue media encoder' },
      { t: 'Transparent video export', q: 'After Effects export with alpha prores 4444' }
    ],
    test: 't-text', exercise: 'e-logo'
  }
];

export const shortcuts = [
  [T('Effect Controls', 'Effect Controls'), 'F3', 'F3', G.props],
  [T('Show effects', 'Ukázať efekty'), 'E', 'E', G.props],
  [T('Show expressions', 'Ukázať expressions'), 'E E', 'E E', G.props],
  [T('Audio waveform', 'Waveform zvuku'), 'L L', 'L L', G.props],
  [T('Mask feather', 'Mäkkosť masky'), 'F', 'F', G.props],
  [T('Easy Ease In', 'Easy Ease In'), 'Shift + F9', 'Shift + F9', G.time],
  [T('Easy Ease Out', 'Easy Ease Out'), 'Ctrl + Shift + F9', 'Cmd + Shift + F9', G.time],
  [T('Keyframe velocity', 'Rýchlosť keyframu'), 'Ctrl + Shift + K', 'Cmd + Shift + K', G.time],
  [T('Toggle hold keyframe', 'Hold keyframe zap/vyp'), 'Ctrl + Alt + H', 'Cmd + Opt + H', G.time],
  [T('Next / previous frame', 'Ďalšia / predošlá snímka'), 'Ctrl + → / Ctrl + ←', 'Cmd + → / Cmd + ←', G.time],
  [T('Go to time', 'Prejsť na čas'), 'Alt + Shift + J', 'Opt + Shift + J', G.time],
  [T('Add marker', 'Pridať marker'), '* (numpad)', '* (numpad)', G.time],
  [T('Time remapping', 'Time remapping'), 'Ctrl + Alt + T', 'Cmd + Opt + T', G.layers],
  [T('Time-reverse layer', 'Prehrať vrstvu odzadu'), 'Ctrl + Alt + R', 'Cmd + Opt + R', G.layers],
  [T('New adjustment layer', 'Nová adjustment vrstva'), 'Ctrl + Alt + Y', 'Cmd + Opt + Y', G.layers],
  [T('New text layer', 'Nová textová vrstva'), 'Ctrl + Alt + Shift + T', 'Cmd + Opt + Shift + T', G.layers],
  [T('New camera', 'Nová kamera'), 'Ctrl + Alt + Shift + C', 'Cmd + Opt + Shift + C', G.layers],
  [T('New light', 'Nové svetlo'), 'Ctrl + Alt + Shift + L', 'Cmd + Opt + Shift + L', G.layers],
  [T('New mask', 'Nová maska'), 'Ctrl + Shift + N', 'Cmd + Shift + N', G.layers],
  [T('Lock layer', 'Zamknúť vrstvu'), 'Ctrl + L', 'Cmd + L', G.layers],
  [T('Centre anchor point', 'Anchor point do stredu'), 'Ctrl + Alt + Home', 'Cmd + Opt + Home', G.layers],
  [T('Centre layer in comp', 'Vrstvu do stredu kompozície'), 'Ctrl + Home', 'Cmd + Home', G.layers],
  [T('Brush / Clone / Eraser', 'Štetec / Klon / Guma'), 'Ctrl + B', 'Cmd + B', G.tools],
  [T('Puppet tools', 'Puppet nástroje'), 'Ctrl + P', 'Cmd + P', G.tools],
  [T('Roto Brush', 'Roto Brush'), 'Alt + W', 'Opt + W', G.tools],
  [T('Camera tools', 'Kamerové nástroje'), 'C', 'C', G.tools],
  [T('Half / full resolution', 'Polovičné / plné rozlíšenie'), 'Ctrl + Shift + J / Ctrl + J', 'Cmd + Shift + J / Cmd + J', G.project],
  [T('Send to Media Encoder', 'Poslať do Media Encoderu'), 'Ctrl + Alt + M', 'Cmd + Opt + M', G.project],
  [T('Take snapshot', 'Snímka porovnania'), 'Shift + F5', 'Shift + F5', G.project]
].map(([a, w, m, group], i) => ({ id: 'ae-x' + (i + 1), a, w, m, group }));

export const tests = [
  {
    id: 't-shapes', goals: ['mg'], title: T('Shapes, Trim Paths and parenting', 'Tvary, Trim Paths a parenting'), lesson: 'ae-shapes',
    questions: [
      { type: 'keys', q: T('Press the key for the Shape tools.', 'Stlač kláves pre Shape nástroje.'), w: 'Q', m: 'Q', why: T('Q cycles rectangle, rounded rectangle, ellipse, polygon, star.', 'Q prepína obdĺžnik, zaoblený obdĺžnik, elipsu, polygón, hviezdu.') },
      { type: 'choice', q: T('Which property draws a stroke on?', 'Ktorá vlastnosť „nakreslí“ čiaru?'), opts: ['Trim Paths ▸ End', 'Stroke Width', 'Opacity', 'Repeater ▸ Copies'], a: 0, why: T('Animate End (or Start) from 0 to 100 %.', 'Animuj End (alebo Start) z 0 na 100 %.') },
      { type: 'choice', q: T('What does a child layer NOT inherit from its parent?', 'Čo dieťa NEzdedí od rodiča?'), opts: ['Position', 'Rotation', 'Scale', 'Opacity'], a: 3, why: T('Opacity stays on each layer.', 'Opacity zostáva na každej vrstve.') },
      { type: 'keys', q: T('Press the shortcut for a new null object.', 'Stlač skratku pre nový null.'), w: 'Ctrl + Alt + Shift + Y', m: 'Cmd + Opt + Shift + Y', why: T('Nulls are invisible controllers.', 'Nully sú neviditeľné ovládače.') },
      { type: 'choice', q: T('Repeater copies a shape and…', 'Repeater skopíruje tvar a…'), opts: [T('offsets each copy by a Transform', 'každú kópiu posunie cez Transform'), T('exports it', 'exportuje ho'), T('turns it 3D', 'spraví ho 3D'), T('tracks it', 'trackuje ho')], a: 0, why: T('Position, Rotation and Scale in Repeater ▸ Transform add up per copy.', 'Position, Rotation a Scale v Repeater ▸ Transform sa sčítavajú pre každú kópiu.') },
      { type: 'order', q: T('Order a line draw-on.', 'Zoraď nakreslenie čiary.'), items: [T('Draw a path with the Pen', 'Nakresli cestu perom'), T('Fill off, stroke on', 'Fill vypnúť, stroke zapnúť'), T('Add Trim Paths', 'Pridaj Trim Paths'), T('Keyframe End', 'Animuj End'), T('Ease the curve', 'Uhlaď krivku')], why: T('Path, style, trim, animate, polish.', 'Cesta, štýl, trim, animácia, doladenie.') }
    ]
  },
  {
    id: 't-expr', goals: ['mg', 'kt'], title: T('Expressions', 'Expressions'), lesson: 'ae-expr',
    questions: [
      { type: 'choice', q: T('wiggle(2, 30) means…', 'wiggle(2, 30) znamená…'), opts: [T('2 shakes a second, up to 30 units', '2 zatrasenia za sekundu, do 30 jednotiek'), T('30 shakes, 2 px', '30 zatrasení, 2 px'), T('wait 2 s, then 30 frames', 'čakaj 2 s, potom 30 snímok'), T('2 copies 30 px apart', '2 kópie 30 px od seba')], a: 0, why: T('Frequency first, amplitude second.', 'Najprv frekvencia, potom amplitúda.') },
      { type: 'choice', q: T('How do you add an expression?', 'Ako pridáš expression?'), opts: [T('Alt-click the stopwatch', 'Alt+klik na stopky'), T('Double-click the layer', 'Dvojklik na vrstvu'), T('Press F9', 'Stlač F9'), T('Effect ▸ Text', 'Effect ▸ Text')], a: 0, why: T('Mac: Opt-click.', 'Mac: Opt+klik.') },
      { type: 'choice', q: T('Which expression repeats your keyframes forever?', 'Ktorá expression opakuje keyframy donekonečna?'), opts: ['loopOut("cycle")', 'wiggle(1,1)', 'time', 'random()'], a: 0, why: T('"pingpong" goes back and forth instead.', '"pingpong" ide tam a späť.') },
      { type: 'choice', q: T('time * 360 on Rotation gives…', 'time * 360 na Rotation dá…'), opts: [T('one full turn a second', 'jednu celú otáčku za sekundu'), T('360 turns a second', '360 otáčok za sekundu'), T('a random angle', 'náhodný uhol'), T('nothing', 'nič')], a: 0, why: T('time counts seconds.', 'time počíta sekundy.') },
      { type: 'keys', q: T('Press the keys that show only expressions.', 'Stlač klávesy, ktoré ukážu len expressions.'), w: 'E E', m: 'E E', why: T('E twice, fast.', 'Dvakrát rýchlo E.') }
    ]
  },
  {
    id: 't-kinetic', goals: ['kt'], title: T('Kinetic type and lyric videos', 'Kinetický text a lyric videá'), lesson: 'ae-kinetic',
    questions: [
      { type: 'choice', q: T('To animate whole words instead of letters, change…', 'Aby sa animovali celé slová, nie písmená, zmeň…'), opts: [T('Range Selector ▸ Advanced ▸ Based On', 'Range Selector ▸ Advanced ▸ Based On'), T('Font size', 'Veľkosť písma'), T('Composition fps', 'fps kompozície'), T('Paragraph alignment', 'Zarovnanie')], a: 0, why: T('Characters, Words or Lines.', 'Characters, Words alebo Lines.') },
      { type: 'keys', q: T('Press the keys that show the audio waveform.', 'Stlač klávesy pre waveform zvuku.'), w: 'L L', m: 'L L', why: T('L shows levels, LL the waveform.', 'L ukáže hlasitosť, LL waveform.') },
      { type: 'choice', q: T('How do you drop markers on the beat while playing?', 'Ako dáš markery na údery počas prehrávania?'), opts: [T('* on the numpad', '* na numerickej klávesnici'), T('Ctrl + D', 'Ctrl + D'), T('F9', 'F9'), T('Enter', 'Enter')], a: 0, why: T('Tap it on every beat.', 'Ťukni na každý úder.') },
      { type: 'choice', q: T('A good rule for text on screen:', 'Dobré pravidlo pre text na obrazovke:'), opts: [T('Readable twice in its time', 'Dá sa prečítať dvakrát'), T('As many words as fit', 'Čo najviac slov'), T('Always all caps', 'Vždy veľké písmená'), T('Change font per word', 'Iné písmo pre každé slovo')], a: 0, why: T('One idea per screen.', 'Jedna myšlienka na obrazovku.') },
      { type: 'choice', q: T('Convert Audio to Keyframes creates…', 'Convert Audio to Keyframes vytvorí…'), opts: [T('a null with volume sliders', 'null so slidermi hlasitosti'), T('subtitles', 'titulky'), T('a new comp', 'novú kompozíciu'), T('markers', 'markery')], a: 0, why: T('Link any property to the Both Channels slider.', 'Akúkoľvek vlastnosť prepoj so sliderom Both Channels.') }
    ]
  },
  {
    id: 't-fbf', goals: ['fbf'], title: T('Frame by frame and puppets', 'Snímka po snímke a puppety'), lesson: 'ae-fbf',
    questions: [
      { type: 'choice', q: T('“On twos” at 24 fps means a new drawing every…', '„Po dvojkách“ pri 24 fps znamená novú kresbu každé…'), opts: [T('2 frames', '2 snímky'), T('2 seconds', '2 sekundy'), T('frame', 'snímku'), T('12 frames', '12 snímok')], a: 0, why: T('12 drawings a second.', '12 kresieb za sekundu.') },
      { type: 'keys', q: T('Press the shortcut to toggle hold keyframes.', 'Stlač skratku pre hold keyframe.'), w: 'Ctrl + Alt + H', m: 'Cmd + Opt + H', why: T('Holds jump to the next value without in-betweens.', 'Hold skočí na ďalšiu hodnotu bez medzifáz.') },
      { type: 'choice', q: T('Which effect makes smooth motion look stepped?', 'Ktorý efekt spraví z plynulého pohybu trhaný?'), opts: ['Posterize Time', 'Gaussian Blur', 'Keylight', 'CC Toner'], a: 0, why: T('Set it to 12 fps for a hand-made feel.', 'Daj 12 fps pre ručný pocit.') },
      { type: 'keys', q: T('Press the shortcut for the Puppet tools.', 'Stlač skratku pre Puppet nástroje.'), w: 'Ctrl + P', m: 'Cmd + P', why: T('Then click pins on the joints.', 'Potom klikni piny do kĺbov.') },
      { type: 'choice', q: T('Which pin keeps an area stiff?', 'Ktorý pin drží oblasť tuhú?'), opts: ['Starch', 'Position', 'Bend', 'Overlap'], a: 0, why: T('Starch pins resist bending.', 'Starch piny bránia ohýbaniu.') }
    ]
  },
  {
    id: 't-vfx', goals: ['vfx'], title: T('Tracking, keying and 3D', 'Tracking, kľúčovanie a 3D'), lesson: 'ae-track',
    questions: [
      { type: 'choice', q: T('3D Camera Tracker needs at least how many points to make a plane?', 'Koľko bodov treba v 3D Camera Trackeri na rovinu?'), opts: ['3', '1', '2', '10'], a: 0, why: T('Three points define a plane.', 'Tri body určujú rovinu.') },
      { type: 'choice', q: T('Which view checks a key in Keylight?', 'Ktorým pohľadom skontroluješ kľúč v Keylighte?'), opts: ['Screen Matte', 'Final Result', 'Source', 'Wireframe'], a: 0, why: T('Aim for pure black background and pure white subject.', 'Cieľ: čisto čierne pozadie, čisto biely objekt.') },
      { type: 'keys', q: T('Press the shortcut for Roto Brush.', 'Stlač skratku pre Roto Brush.'), w: 'Alt + W', m: 'Opt + W', why: T('Paint the subject in the Layer panel.', 'Premaľuj objekt v paneli Layer.') },
      { type: 'keys', q: T('Press the shortcut for a new camera.', 'Stlač skratku pre novú kameru.'), w: 'Ctrl + Alt + Shift + C', m: 'Cmd + Opt + Shift + C', why: T('Only 3D layers react to it.', 'Reaguje na ňu len 3D vrstva.') },
      { type: 'choice', q: T('What removes green edges on hair?', 'Čo odstráni zelené okraje na vlasoch?'), opts: ['Advanced Spill Suppressor', 'Posterize Time', 'Trim Paths', 'Repeater'], a: 0, why: T('Spill is green light bouncing onto the subject.', 'Spill je zelené svetlo odrazené na objekt.') },
      { type: 'choice', q: T('Which footage tracks worst?', 'Ktorý záber sa trackuje najhoršie?'), opts: [T('Blurry, plain wall', 'Rozmazaná hladká stena'), T('Sharp brick wall', 'Ostrá tehlová stena'), T('Textured floor', 'Textúrovaná podlaha'), T('Street with signs', 'Ulica s tabuľami')], a: 0, why: T('Trackers need detail and contrast.', 'Tracker potrebuje detaily a kontrast.') }
    ]
  }
];

export const exercises = [
  {
    id: 'e-loader', goals: ['mg'], title: T('Loading animation', 'Načítavacia animácia'), mins: 25, lesson: 'ae-shapes', techniques: ['Shape layers', 'Trim Paths', 'loopOut'],
    brief: T('A circular loader that draws, spins and loops seamlessly. 512 × 512, 2 s loop.', 'Kruhový loader, ktorý sa nakreslí, otočí a plynulo opakuje. 512 × 512, slučka 2 s.'),
    hints: [T('Ellipse with stroke only, Trim Paths Start and End offset by a few frames.', 'Elipsa len so stroke, Trim Paths Start a End posunuté o pár snímok.'), T('Rotate the whole layer with time * 180.', 'Celú vrstvu otáčaj cez time * 180.')],
    checklist: [T('Loops without a jump', 'Opakuje sa bez skoku'), T('Eased draw-on', 'Uhladené kreslenie'), T('Clean round caps', 'Zaoblené konce čiary'), T('Centred', 'V strede'), T('Exported as .mp4 or GIF', 'Export .mp4 alebo GIF')]
  },
  {
    id: 'e-ui', goals: ['mg'], title: T('App screen animation', 'Animácia obrazovky aplikácie'), mins: 40, lesson: 'ae-parent', techniques: ['Nulls', 'Parenting', 'Graph Editor'],
    brief: T('A phone screen: a card slides up, three list items follow one by one, a button pops. 1080 × 1920, 4 s.', 'Obrazovka mobilu: karta vyjde zdola, tri položky zoznamu postupne za ňou, tlačidlo „pukne“. 1080 × 1920, 4 s.'),
    hints: [T('Parent each item to a null so you can move the group.', 'Každú položku prepoj na null, pohneš celou skupinou.'), T('Offset items by 3–4 frames; steep ease-out in the Graph Editor.', 'Položky posuň o 3–4 snímky; prudký ease-out v Graph Editore.')],
    checklist: [T('Card, list and button animate', 'Karta, zoznam aj tlačidlo sa hýbu'), T('Staggered timing', 'Postupné časovanie'), T('Snappy easing', 'Svižný ease'), T('Vertical 1080 × 1920', 'Na výšku 1080 × 1920'), T('Exported as .mp4', 'Export .mp4')]
  },
  {
    id: 'e-kinetic', goals: ['kt'], title: T('Kinetic quote', 'Kinetický citát'), mins: 40, lesson: 'ae-kinetic', techniques: ['Text animators', 'Markers', 'Scale punch'],
    brief: T('Animate a 10–15 word quote or lyric to music. Each phrase lands on a beat. 1920 × 1080, 10 s.', 'Animuj citát alebo text pesničky s 10–15 slovami na hudbu. Každá fráza dopadne na úder. 1920 × 1080, 10 s.'),
    hints: [T('Mark beats with * first, then place the text.', 'Najprv označ údery cez *, potom ukladaj text.'), T('Use at most two fonts.', 'Použi najviac dve písma.')],
    checklist: [T('Phrases on beats', 'Frázy na úderoch'), T('Key words emphasised', 'Kľúčové slová zvýraznené'), T('Readable timing', 'Čitateľné časovanie'), T('Two fonts or fewer', 'Najviac dve písma'), T('Exported with sound', 'Export so zvukom')]
  },
  {
    id: 'e-flame', goals: ['fbf'], title: T('Hand-drawn flame loop', 'Ručne kreslený plameň v slučke'), mins: 45, lesson: 'ae-fbf', techniques: ['Brush', 'On twos', 'Loop'],
    brief: T('Draw a flame in 6–8 frames on twos that loops forever. 1080 × 1080.', 'Nakresli plameň v 6–8 snímkach po dvojkách, ktorý sa donekonečna opakuje. 1080 × 1080.'),
    hints: [T('Single Frame brush strokes, two frames apart.', 'Ťahy štetcom so Single Frame, po dvoch snímkach.'), T('The last drawing should lead into the first.', 'Posledná kresba má nadväzovať na prvú.')],
    checklist: [T('6–8 drawings', '6–8 kresieb'), T('Seamless loop', 'Plynulá slučka'), T('On twos', 'Po dvojkách'), T('Two colours or more', 'Aspoň dve farby'), T('Exported as .mp4 or GIF', 'Export .mp4 alebo GIF')]
  },
  {
    id: 'e-wave', goals: ['fbf'], title: T('Waving character', 'Mávajúca postavička'), mins: 35, lesson: 'ae-puppet', techniques: ['Puppet pins', 'Parenting', 'Overlap'],
    brief: T('A simple character waves twice and blinks once. 1920 × 1080, 4 s.', 'Jednoduchá postavička dvakrát zamáva a raz žmurkne. 1920 × 1080, 4 s.'),
    hints: [T('Pins on shoulder, elbow, hand. Starch the body.', 'Piny na rameno, lakeť, dlaň. Telo Starch.'), T('The hand trails the elbow by 2 frames.', 'Dlaň mešká za lakťom o 2 snímky.')],
    checklist: [T('Two clear waves', 'Dve jasné zamávania'), T('Blink', 'Žmurknutie'), T('No rubbery body', 'Telo sa neohýba ako guma'), T('Overlapping motion', 'Prekrývajúci sa pohyb'), T('Exported as .mp4', 'Export .mp4')]
  },
  {
    id: 'e-track', goals: ['vfx'], title: T('Text in the street', 'Text v ulici'), mins: 35, lesson: 'ae-track', techniques: ['3D Camera Tracker', 'Shadows', 'Grain'],
    brief: T('Film 5–10 s with your phone while walking. Place a 3D title on the ground that stays put.', 'Natoč mobilom 5–10 s počas chôdze. Na zem polož 3D nápis, ktorý drží na mieste.'),
    hints: [T('Pick points on the floor, then Create Text and Camera.', 'Vyber body na podlahe a Create Text and Camera.'), T('Add a light with shadows and some noise to blend it.', 'Pridaj svetlo s tieňom a trochu šumu, nech splynie.')],
    checklist: [T('Text doesn\'t slide', 'Text sa nešmýka'), T('Correct perspective', 'Správna perspektíva'), T('Shadow or contact', 'Tieň alebo kontakt so zemou'), T('Matches the footage', 'Ladí so záberom'), T('Exported as .mp4', 'Export .mp4')]
  },
  {
    id: 'e-key', goals: ['vfx'], title: T('New background', 'Nové pozadie'), mins: 40, lesson: 'ae-key', techniques: ['Keylight', 'Roto Brush', 'Colour match'],
    brief: T('Cut a person out (green screen or Roto Brush) and place them in a new scene that matches.', 'Vystrihni osobu (green screen alebo Roto Brush) a vlož ju do novej scény, ktorá ladí.'),
    hints: [T('Check the matte in Screen Matte view.', 'Masku skontroluj v pohľade Screen Matte.'), T('Match colour with Lumetri or Curves; add a light wrap blur on edges.', 'Farbu zlaď cez Lumetri alebo Curves; okraje jemne rozmaž.')],
    checklist: [T('Clean edges', 'Čisté okraje'), T('No green spill', 'Bez zeleného odlesku'), T('Light direction matches', 'Smer svetla sedí'), T('Colours match', 'Farby ladia'), T('Exported as .mp4', 'Export .mp4')]
  }
];

export const challenges = [
  { t: T('Line that draws a word', 'Čiara, ktorá napíše slovo'), d: T('Write your name with one Pen path and Trim Paths.', 'Napíš svoje meno jednou cestou perom a Trim Paths.'), mins: 15, lesson: 'ae-shapes', goals: ['mg'] },
  { t: T('Toggle switch', 'Prepínač'), d: T('An iOS-style switch that flips on with a bounce.', 'Prepínač ako v iOS, ktorý sa zapne s odskokom.'), mins: 15, lesson: 'ae-parent', goals: ['mg'] },
  { t: T('Wiggle only', 'Iba wiggle'), d: T('A nervous logo using only expressions, zero keyframes.', 'Nervózne logo len cez expressions, nula keyframov.'), mins: 10, lesson: 'ae-expr', goals: ['mg', 'kt'] },
  { t: T('One word, five ways', 'Jedno slovo päťkrát'), d: T('Animate the same word in five different styles, 1 s each.', 'Rovnaké slovo animuj piatimi štýlmi, každý 1 s.'), mins: 20, lesson: 'ae-kinetic', goals: ['kt'] },
  { t: T('Chorus in 15', 'Refrén za 15'), d: T('First line of a chorus, synced to the beat, in 15 minutes.', 'Prvý riadok refrénu do rytmu za 15 minút.'), mins: 15, lesson: 'ae-lyric', goals: ['kt'] },
  { t: T('Bouncing drop', 'Skákajúca kvapka'), d: T('A water drop falls and splashes, drawn frame by frame.', 'Kvapka padne a špliechne, kreslená snímku po snímke.'), mins: 20, lesson: 'ae-fbf', goals: ['fbf'] },
  { t: T('Wobbly sticker', 'Kývajúca sa nálepka'), d: T('Make a sticker bend with three puppet pins.', 'Nálepku ohni tromi puppet pinmi.'), mins: 10, lesson: 'ae-puppet', goals: ['fbf'] },
  { t: T('Screen replacement', 'Výmena displeja'), d: T('Track a phone screen and put your own video on it.', 'Natrackuj displej mobilu a daj naň vlastné video.'), mins: 20, lesson: 'ae-track', goals: ['vfx'] },
  { t: T('Clone yourself', 'Naklonuj sa'), d: T('Two of you in one shot with a mask down the middle.', 'Dvaja ty v jednom zábere s maskou v strede.'), mins: 20, lesson: 'ae-key', goals: ['vfx'] },
  { t: T('Parallax photo', 'Parallax fotka'), d: T('Split a photo into 3 layers and push a 3D camera in.', 'Rozdeľ fotku na 3 vrstvy a nalet 3D kamerou.'), mins: 20, lesson: 'ae-3d', goals: ['vfx', 'mg'] }
];

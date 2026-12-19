// Premiere Pro: second wave of lessons, one track per goal (social, yt, film, music).
const T = (en, sk) => ({ en, sk });
const G = { file: T('Project', 'Projekt'), tools: T('Tools', 'Nástroje'), play: T('Playback', 'Prehrávanie'), edit: T('Editing', 'Strih') };

export const TAGS = {
  'pr-trim': ['music', 'yt'], 'pr-titulky': ['social', 'yt'], premiere: ['film'],
  'pr-e-rytmus': ['music'], 'pr-e-titulok': ['yt', 'social'], 'e-strih': ['music']
};

export const lessons = [
  {
    id: 'pr-vertical', goals: ['social'], title: T('Vertical video and Auto Reframe', 'Video na výšku a Auto Reframe'), mins: 14,
    intro: T('Turn a landscape edit into a 9:16 Reel, TikTok or Short without losing the action.', 'Zmeň video na šírku na 9:16 Reel, TikTok alebo Short a nestrať akciu.'),
    steps: [
      { t: T('New sequence: 1080 × 1920, your footage\'s frame rate.', 'Nová sekvencia: 1080 × 1920, fps podľa záberov.'), k: 'Ctrl + N|Cmd + N' },
      { t: T('Or right-click a finished sequence ▸ Auto Reframe Sequence ▸ 9:16.', 'Alebo pravý klik na hotovú sekvenciu ▸ Auto Reframe Sequence ▸ 9:16.') },
      { t: T('Check each shot: nudge Position in Effect Controls where the face is cut.', 'Skontroluj každý záber: kde je tvár orezaná, posuň Position v Effect Controls.') },
      { t: T('Keep text and faces inside the middle: apps cover the top and bottom.', 'Text a tváre drž v strede: aplikácie zakrývajú hore aj dole.') },
      { t: T('Hook in the first second: start on the most interesting moment.', 'Háčik v prvej sekunde: začni najzaujímavejším momentom.') },
      { t: T('Export H.264, 1080 × 1920, “Match Source – High bitrate”.', 'Export H.264, 1080 × 1920, „Match Source – High bitrate“.'), k: 'Ctrl + M|Cmd + M' }
    ],
    tips: [
      T('Most Reels and TikToks run 7–30 s. Cut everything that isn\'t the point.', 'Väčšina Reels a TikTokov má 7–30 s. Vystrihni všetko, čo nie je pointa.'),
      T('Shoot vertical when you can: reframing loses resolution.', 'Ak sa dá, natáčaj na výšku: reframe stráca rozlíšenie.')
    ],
    videos: [
      { t: 'Auto Reframe in Premiere', q: 'Premiere Pro auto reframe vertical video tutorial' },
      { t: 'Editing Reels and TikToks', q: 'Premiere Pro edit TikTok Reels vertical 2026' }
    ],
    test: 'pr-t-social', exercise: 'pr-e-reel'
  },
  {
    id: 'pr-captions', goals: ['social', 'yt'], title: T('Auto captions that pop', 'Automatické titulky, ktoré vynikajú'), mins: 16,
    intro: T('Generate captions from speech, then style them for social like the big creators.', 'Vygeneruj titulky z reči a nastyluj ich pre sociálne siete ako veľkí tvorcovia.'),
    steps: [
      { t: T('Open Window ▸ Text and click Transcribe sequence.', 'Otvor Window ▸ Text a klikni Transcribe sequence.') },
      { t: T('Fix wrong words in the transcript; they update everywhere.', 'Oprav zlé slová v prepise; zmenia sa všade.') },
      { t: T('Click Create captions: choose short lines (1–2 lines, few words).', 'Klikni Create captions: zvoľ krátke riadky (1–2 riadky, málo slov).') },
      { t: T('Style in Essential Graphics: bold font, outline or box, big size.', 'Štýl v Essential Graphics: hrubé písmo, obrys alebo box, veľká veľkosť.') },
      { t: T('Save it as a Track Style so every caption matches.', 'Ulož to ako Track Style, všetky titulky budú rovnaké.') },
      { t: T('Export captions burned in, or as an .srt for YouTube.', 'Exportuj titulky vpálené, alebo ako .srt pre YouTube.'), k: 'Ctrl + M|Cmd + M' }
    ],
    tips: [
      T('Most people watch social video muted. No captions, no message.', 'Väčšina ľudí pozerá sociálne videá bez zvuku. Bez titulkov niet odkazu.'),
      T('Recent versions can also translate captions into other languages.', 'Novšie verzie vedia titulky aj preložiť do iných jazykov.')
    ],
    videos: [
      { t: 'Speech to Text captions', q: 'Premiere Pro auto captions speech to text tutorial' },
      { t: 'Animated social captions', q: 'Premiere Pro animated captions TikTok style' }
    ],
    test: 'pr-t-social', exercise: 'pr-e-captions'
  },
  {
    id: 'pr-talking', goals: ['yt'], title: T('Talking head and Text-Based Editing', 'Rozprávanie do kamery a Text-Based Editing'), mins: 18,
    intro: T('Edit a talk like a document: delete words in the transcript and the video follows.', 'Strihaj reč ako dokument: zmaž slová v prepise a video sa prispôsobí.'),
    steps: [
      { t: T('Transcribe the clip in the Text panel.', 'Prepíš klip v paneli Text.') },
      { t: T('Use the … menu ▸ Pauses to find silences and delete them all at once.', 'V menu … ▸ Pauses nájdi ticho a zmaž ho naraz.') },
      { t: T('Search for filler words (“um”, “like”) and remove them.', 'Vyhľadaj výplňové slová („ehm“, „akože“) a odstráň ich.') },
      { t: T('Select a sentence in the transcript and press Delete: it\'s cut from the timeline.', 'Označ vetu v prepise a stlač Delete: vystrihne sa z timeline.') },
      { t: T('Hide jump cuts with a 110 % punch-in on every other clip.', 'Jump cuty skry zoomom na 110 % na každom druhom klipe.'), k: 'Ctrl + Alt + V|Cmd + Opt + V' },
      { t: T('Tighten any leftover gaps.', 'Doťahni zvyšné medzery.'), k: 'Shift + Delete' }
    ],
    tips: [
      T('Cut on the breath, not mid-word, or it sounds chopped.', 'Strihaj na nádych, nie v strede slova, inak to znie rozsekane.'),
      T('Paste Attributes copies your zoom to many clips at once.', 'Paste Attributes skopíruje zoom na veľa klipov naraz.')
    ],
    videos: [
      { t: 'Text-Based Editing', q: 'Premiere Pro text based editing tutorial' },
      { t: 'Faster talking head edits', q: 'Premiere Pro talking head editing tips jump cuts' }
    ],
    test: 'pr-t-yt', exercise: 'pr-e-talking'
  },
  {
    id: 'pr-broll', goals: ['yt', 'film'], title: T('B-roll, J-cuts and L-cuts', 'B-roll, J-cuty a L-cuty'), mins: 16,
    intro: T('Cover cuts with B-roll and let sound lead or trail the picture so edits feel smooth.', 'Strihy prekry B-rollom a nechaj zvuk predbiehať alebo dobiehať obraz, nech strih plynie.'),
    steps: [
      { t: T('Put your main talk on V1/A1 and B-roll on V2 above it.', 'Hlavnú reč daj na V1/A1 a B-roll na V2 nad ňu.') },
      { t: T('Mark the best part of a B-roll clip in the Source monitor.', 'V Source monitore označ najlepšiu časť B-rollu.'), k: 'I / O' },
      { t: T('Overwrite it into V2 at the playhead.', 'Vlož ho cez Overwrite na V2 na ukazovateľ.'), k: '.' },
      { t: T('J-cut: Alt-drag (Mac: Opt) the audio of the next clip so it starts earlier.', 'J-cut: s Alt (Mac: Opt) ťahaj zvuk ďalšieho klipu, nech začne skôr.') },
      { t: T('L-cut: let the audio continue under the next picture.', 'L-cut: nechaj zvuk pokračovať pod ďalším obrazom.') },
      { t: T('Use the Rolling Edit tool to slide a cut point.', 'Rolling Edit nástrojom posuň bod strihu.'), k: 'N' }
    ],
    tips: [
      T('Change shot whenever the viewer has “got it”: often 2–4 s.', 'Zmeň záber vždy, keď to divák „pochopil“: často po 2–4 s.'),
      T('Generative Extend (Firefly) can add a second or two to a clip that\'s too short.', 'Generative Extend (Firefly) vie pridať sekundu-dve klipu, ktorý je krátky.')
    ],
    videos: [
      { t: 'J-cuts and L-cuts', q: 'Premiere Pro J cut L cut tutorial' },
      { t: 'Using B-roll well', q: 'Premiere Pro b-roll editing tips youtube' }
    ],
    test: 'pr-t-yt', exercise: 'pr-e-talking'
  },
  {
    id: 'pr-audio', goals: ['yt', 'film'], title: T('Clean audio: Enhance Speech and ducking', 'Čistý zvuk: Enhance Speech a ducking'), mins: 14,
    intro: T('Bad sound loses viewers faster than bad picture. Fix voices and let music duck under them.', 'Zlý zvuk stratí divákov rýchlejšie ako zlý obraz. Oprav hlas a nechaj hudbu ustúpiť.'),
    steps: [
      { t: T('Select dialogue clips, open Essential Sound and tag them Dialogue.', 'Označ klipy s rečou, otvor Essential Sound a označ ich ako Dialogue.') },
      { t: T('Click Enhance (Enhance Speech) to remove noise and room echo.', 'Klikni Enhance (Enhance Speech), odstráni šum a ozvenu.') },
      { t: T('Tag the music as Music and turn on Ducking.', 'Hudbu označ ako Music a zapni Ducking.') },
      { t: T('Generate keyframes: music dips whenever someone talks.', 'Vygeneruj keyframy: hudba stíchne, keď niekto hovorí.') },
      { t: T('Use Audio Gain to set clip levels.', 'Hlasitosť klipov nastav cez Audio Gain.'), k: 'G' },
      { t: T('Aim for speech peaking around −6 dB on the meters.', 'Cieľ: reč so špičkami okolo −6 dB na metroch.') }
    ],
    tips: [
      T('Enhance Speech at 100 % can sound robotic. Try 60–80 % with the Mix slider.', 'Enhance Speech na 100 % môže znieť roboticky. Skús 60–80 % cez Mix.'),
      T('YouTube normalises loudness to about −14 LUFS, so very loud masters just get turned down.', 'YouTube normalizuje hlasitosť asi na −14 LUFS, príliš hlasné videá len stíši.')
    ],
    videos: [
      { t: 'Enhance Speech', q: 'Premiere Pro enhance speech tutorial' },
      { t: 'Auto ducking music', q: 'Premiere Pro essential sound auto ducking' }
    ],
    test: 'pr-t-yt', exercise: 'pr-e-talking'
  },
  {
    id: 'pr-color', goals: ['film'], title: T('Colour correction with Lumetri', 'Korekcia farieb cez Lumetri'), mins: 18,
    intro: T('Make shots look natural and match each other before you make them look stylish.', 'Najprv spraví zábery prirodzené a zladené, až potom štýlové.'),
    steps: [
      { t: T('Switch to the Color workspace and open Lumetri Color.', 'Prepni na workspace Color a otvor Lumetri Color.') },
      { t: T('Open Lumetri Scopes and look at the waveform.', 'Otvor Lumetri Scopes a pozri waveform.') },
      { t: T('Basic Correction: fix White Balance with the eyedropper on something white or grey.', 'Basic Correction: vyváž bielu kvapkadlom na niečom bielom alebo sivom.') },
      { t: T('Set Exposure, then Highlights/Shadows so nothing clips.', 'Nastav Exposure, potom Highlights/Shadows, nech nič nepresvieti.') },
      { t: T('Use Comparison View and Color Match to match two shots.', 'Comparison View a Color Match zladia dva zábery.') },
      { t: T('Copy a grade to other clips with Paste Attributes.', 'Grade skopíruj na ďalšie klipy cez Paste Attributes.'), k: 'Ctrl + Alt + V|Cmd + Opt + V' }
    ],
    tips: [
      T('Skin tones should sit on the skin-tone line in the Vectorscope.', 'Pleť má sedieť na čiare pleti vo Vectorscope.'),
      T('Correct first, grade second. A look on top of a bad balance stays bad.', 'Najprv korekcia, potom grade. Look na zlom vyvážení ostane zlý.')
    ],
    videos: [
      { t: 'Lumetri basics', q: 'Premiere Pro lumetri color correction beginners 2026' },
      { t: 'Reading scopes', q: 'Premiere Pro lumetri scopes waveform vectorscope explained' }
    ],
    test: 'pr-t-color', exercise: 'pr-e-grade'
  },
  {
    id: 'pr-grade', goals: ['film', 'music'], title: T('Creative looks and LUTs', 'Kreatívne looky a LUTy'), mins: 16,
    intro: T('Give the whole film one mood with an adjustment layer, curves and a LUT.', 'Daj celému filmu jednu náladu cez adjustment layer, krivky a LUT.'),
    steps: [
      { t: T('New Item ▸ Adjustment Layer, place it over the whole timeline.', 'New Item ▸ Adjustment Layer, polož ho nad celú timeline.') },
      { t: T('Lumetri ▸ Creative: try a Look, then lower Intensity.', 'Lumetri ▸ Creative: skús Look a zníž Intensity.') },
      { t: T('Curves: a gentle S-curve for contrast.', 'Curves: jemná S-krivka pre kontrast.') },
      { t: T('Hue vs Sat curve: pull down one colour you don\'t want.', 'Hue vs Sat: potlač farbu, ktorú nechceš.') },
      { t: T('Color Wheels: teal shadows, warm highlights for the classic film look.', 'Color Wheels: modrozelené tiene, teplé svetlá pre klasický filmový look.') },
      { t: T('Toggle the effect on/off to judge it honestly.', 'Zapni a vypni efekt, nech to posúdiš úprimne.') }
    ],
    tips: [
      T('Log footage needs a conversion LUT first (Input LUT), then your look.', 'Log zábery najprv potrebujú konverzný LUT (Input LUT), až potom look.'),
      T('Add a subtle vignette and grain for texture.', 'Jemná vinetácia a zrno dodajú textúru.')
    ],
    videos: [
      { t: 'Cinematic look in Premiere', q: 'Premiere Pro cinematic color grade tutorial' },
      { t: 'LUTs explained', q: 'Premiere Pro how to use LUTs log footage' }
    ],
    test: 'pr-t-color', exercise: 'pr-e-grade'
  },
  {
    id: 'pr-beat', goals: ['music'], title: T('Cutting on the beat', 'Strih do rytmu'), mins: 14,
    intro: T('Mark the beats of the song and snap every cut to them.', 'Označ údery pesničky a prichyť na ne každý strih.'),
    steps: [
      { t: T('Lay the song on A1 first.', 'Najprv polož pesničku na A1.') },
      { t: T('Play and press M on every beat to add markers.', 'Prehrávaj a na každý úder stlač M, pridáš markery.'), k: 'M' },
      { t: T('Turn snapping on so clips stick to markers.', 'Zapni snapping, klipy sa prichytia k markerom.'), k: 'S' },
      { t: T('Jump between markers and cut.', 'Skáč medzi markermi a strihaj.'), k: 'Shift + M' },
      { t: T('Change shots on strong beats, cut faster in the chorus.', 'Zábery meň na silné údery, v refréne strihaj rýchlejšie.') },
      { t: T('Use the Remix tool to make the song as long as your edit.', 'Remix nástrojom prispôsob dĺžku pesničky strihu.') }
    ],
    tips: [
      T('Cut a frame or two early: the eye reacts slower than the ear.', 'Strihaj o snímku-dve skôr: oko reaguje pomalšie ako ucho.'),
      T('Not every beat needs a cut. Vary it so it breathes.', 'Nie každý úder potrebuje strih. Striedaj, nech to dýcha.')
    ],
    videos: [
      { t: 'Editing to music', q: 'Premiere Pro edit to the beat markers tutorial' },
      { t: 'Remix tool', q: 'Premiere Pro remix tool music length' }
    ],
    test: 'pr-t-music', exercise: 'pr-e-beat'
  },
  {
    id: 'pr-ramp', goals: ['music', 'social'], title: T('Speed ramps', 'Speed rampy'), mins: 16,
    intro: T('Slow down into the moment, then snap back: the signature move of music edits.', 'Spomaľ do momentu a prudko zrýchli: typický pohyb hudobných editov.'),
    steps: [
      { t: T('Right-click the clip\'s fx badge ▸ Time Remapping ▸ Speed.', 'Pravý klik na fx odznak klipu ▸ Time Remapping ▸ Speed.') },
      { t: T('Make the track taller so you can see the speed line.', 'Zväčši stopu, uvidíš čiaru rýchlosti.') },
      { t: T('Ctrl-click (Mac: Cmd) the line to add speed keyframes.', 'Ctrl+klik (Mac: Cmd) na čiaru pridá keyframy rýchlosti.') },
      { t: T('Drag the line between keyframes up (faster) or down (slower).', 'Čiaru medzi keyframami ťahaj hore (rýchlejšie) alebo dole (pomalšie).') },
      { t: T('Split the keyframe and drag its halves apart for a smooth ramp.', 'Rozdeľ keyframe a jeho polovice roztiahni pre plynulý prechod.') },
      { t: T('Set Time Interpolation to Optical Flow for smoother slow motion.', 'Time Interpolation nastav na Optical Flow pre plynulejšie spomalenie.'), k: 'Ctrl + R|Cmd + R' }
    ],
    tips: [
      T('Footage shot at 50 or 60 fps slows down cleanly to 50 % in a 25 or 30 fps sequence.', 'Zábery v 50 alebo 60 fps sa čisto spomalia na 50 % v sekvencii 25 alebo 30 fps.'),
      T('Ramp into the beat drop, not after it.', 'Rampu sprav do dropu, nie po ňom.')
    ],
    videos: [
      { t: 'Speed ramping', q: 'Premiere Pro speed ramp time remapping tutorial' },
      { t: 'Smooth slow motion', q: 'Premiere Pro optical flow slow motion' }
    ],
    test: 'pr-t-music', exercise: 'pr-e-ramp'
  },
  {
    id: 'pr-trans', goals: ['music', 'social'], title: T('Transitions, nests and adjustment layers', 'Prechody, nesty a adjustment vrstvy'), mins: 14,
    intro: T('Use transitions with intent, and group effects so you change them in one place.', 'Prechody používaj s úmyslom a efekty zoskup, nech ich meníš na jednom mieste.'),
    steps: [
      { t: T('Add the default transition at a cut.', 'Na strih pridaj predvolený prechod.'), k: 'Ctrl + D|Cmd + D' },
      { t: T('Apply default transitions to all selected clips at once.', 'Predvolené prechody daj na všetky označené klipy naraz.'), k: 'Shift + D' },
      { t: T('Try a whip pan: a fast blur transition on movement.', 'Skús whip pan: rýchly rozmazaný prechod na pohybe.') },
      { t: T('Select clips, right-click ▸ Nest to treat them as one.', 'Označ klipy, pravý klik ▸ Nest, budú ako jeden.') },
      { t: T('Put a zoom or shake on an adjustment layer over several clips.', 'Zoom alebo trasenie daj na adjustment layer nad viac klipov.') },
      { t: T('Disable a clip to compare with and without.', 'Vypni klip a porovnaj s ním a bez neho.'), k: 'Shift + E' }
    ],
    tips: [
      T('A straight cut is still the best transition most of the time.', 'Obyčajný strih je stále väčšinou najlepší prechod.'),
      T('Match motion direction across cuts and the transition feels invisible.', 'Rovnaký smer pohybu cez strih spraví prechod neviditeľný.')
    ],
    videos: [
      { t: 'Smooth transitions', q: 'Premiere Pro smooth transitions tutorial no plugins' },
      { t: 'Nesting explained', q: 'Premiere Pro nest sequence adjustment layer explained' }
    ],
    test: 'pr-t-music', exercise: 'pr-e-beat'
  },
  {
    id: 'pr-ai', goals: ['yt', 'social'], title: T('AI helpers in Premiere', 'AI pomocníci v Premiere'), mins: 12,
    intro: T('The newest tools save hours: search your footage by what\'s in it, extend clips, translate captions.', 'Najnovšie nástroje ušetria hodiny: hľadaj v záberoch podľa obsahu, predĺž klipy, prelož titulky.'),
    steps: [
      { t: T('In the Project panel search for things like “dog on the beach”: media intelligence finds matching clips.', 'V paneli Project vyhľadaj napr. „pes na pláži“: media intelligence nájde zodpovedajúce klipy.'), k: 'Ctrl + F|Cmd + F' },
      { t: T('Drag the end of a short clip with Generative Extend to add a few frames.', 'Koniec krátkeho klipu natiahni cez Generative Extend, pridá pár snímok.') },
      { t: T('Transcribe and translate captions into another language.', 'Prepíš a prelož titulky do iného jazyka.') },
      { t: T('Use Scene Edit Detection to cut up a long single file at its cuts.', 'Scene Edit Detection rozstrihá dlhý súbor na pôvodné strihy.') },
      { t: T('Check every AI result: AI is a draft, you are the editor.', 'Každý AI výsledok skontroluj: AI je návrh, strihač si ty.') }
    ],
    tips: [
      T('Generative AI features use Adobe generative credits and need an internet connection.', 'Generatívne AI funkcie míňajú Adobe generatívne kredity a potrebujú internet.'),
      T('Features move fast: check What\'s New in the Home screen after each update.', 'Funkcie sa rýchlo menia: po aktualizácii pozri What\'s New na úvodnej obrazovke.')
    ],
    videos: [
      { t: 'New in Premiere Pro', q: 'Premiere Pro new features 2026' },
      { t: 'Generative Extend', q: 'Premiere Pro generative extend tutorial' }
    ],
    test: 'pr-t-yt', exercise: 'pr-e-captions'
  }
];

export const shortcuts = [
  [T('Pen tool', 'Pero'), 'P', 'P', G.tools],
  [T('Slide tool', 'Slide nástroj'), 'U', 'U', G.tools],
  [T('Track Select Backward', 'Výber stopy dozadu'), 'Shift + A', 'Shift + A', G.tools],
  [T('Zoom tool', 'Lupa'), 'Z', 'Z', G.tools],
  [T('Add marker', 'Pridať marker'), 'M', 'M', G.edit],
  [T('Next / previous marker', 'Ďalší / predošlý marker'), 'Shift + M / Ctrl + Shift + M', 'Shift + M / Cmd + Shift + M', G.play],
  [T('Mark clip', 'Označiť klip'), 'X', 'X', G.edit],
  [T('Clear In and Out', 'Zmazať In a Out'), 'Ctrl + Shift + X', 'Opt + X', G.edit],
  [T('Go to In / Out', 'Prejsť na In / Out'), 'Shift + I / Shift + O', 'Shift + I / Shift + O', G.play],
  [T('Select clip at playhead', 'Vybrať klip pod ukazovateľom'), 'D', 'D', G.edit],
  [T('Extend edit to playhead', 'Predĺžiť strih k ukazovateľu'), 'E', 'E', G.edit],
  [T('Enable / disable clip', 'Zapnúť / vypnúť klip'), 'Shift + E', 'Shift + E', G.edit],
  [T('Group / ungroup', 'Zoskupiť / rozdeliť'), 'Ctrl + G / Ctrl + Shift + G', 'Cmd + G / Cmd + Shift + G', G.edit],
  [T('Paste attributes', 'Vložiť atribúty'), 'Ctrl + Alt + V', 'Cmd + Opt + V', G.edit],
  [T('Paste insert', 'Vložiť s posunom'), 'Ctrl + Shift + V', 'Cmd + Shift + V', G.edit],
  [T('Nudge clip 1 frame', 'Posunúť klip o 1 snímku'), 'Alt + ← / Alt + →', 'Cmd + ← / Cmd + →', G.edit],
  [T('Apply default transitions to selection', 'Predvolené prechody na výber'), 'Shift + D', 'Shift + D', G.edit],
  [T('Audio gain', 'Zosilnenie zvuku'), 'G', 'G', G.edit],
  [T('Clip volume up / down', 'Hlasitosť klipu hore / dole'), '] / [', '] / [', G.edit],
  [T('Render effects in to out', 'Renderovať efekty In–Out'), 'Enter', 'Return', G.play],
  [T('Maximise panel', 'Maximalizovať panel'), '`', '`', G.play],
  [T('Step 5 frames', 'Posun o 5 snímok'), 'Shift + ← / Shift + →', 'Shift + ← / Shift + →', G.play],
  [T('Export frame', 'Exportovať snímku'), 'Ctrl + Shift + E', 'Shift + E', G.file],
  [T('Find in Project', 'Hľadať v projekte'), 'Ctrl + F', 'Cmd + F', G.file]
].map(([a, w, m, group], i) => ({ id: 'pr-x' + (i + 1), a, w, m, group }));

export const tests = [
  {
    id: 'pr-t-social', goals: ['social'], title: T('Short-form and captions', 'Krátke videá a titulky'), lesson: 'pr-vertical',
    questions: [
      { type: 'choice', q: T('Frame size for Reels, TikTok and Shorts?', 'Rozmer pre Reels, TikTok a Shorts?'), opts: ['1080 × 1920', '1920 × 1080', '1080 × 1080', '3840 × 2160'], a: 0, why: T('9:16, vertical.', '9:16, na výšku.') },
      { type: 'choice', q: T('What turns a 16:9 edit into 9:16 and follows the action?', 'Čo zmení strih 16:9 na 9:16 a sleduje akciu?'), opts: ['Auto Reframe', 'Scene Edit Detection', 'Nest', 'Warp Stabilizer'], a: 0, why: T('Right-click the sequence ▸ Auto Reframe Sequence.', 'Pravý klik na sekvenciu ▸ Auto Reframe Sequence.') },
      { type: 'choice', q: T('Why burn captions into social video?', 'Prečo vpáliť titulky do sociálneho videa?'), opts: [T('Most people watch muted', 'Väčšina pozerá bez zvuku'), T('Smaller file', 'Menší súbor'), T('Better colours', 'Lepšie farby'), T('Required by law', 'Vyžaduje to zákon')], a: 0, why: T('No sound, so the text carries it.', 'Bez zvuku to nesie text.') },
      { type: 'choice', q: T('Where is the transcript for captions?', 'Kde je prepis pre titulky?'), opts: [T('Window ▸ Text', 'Window ▸ Text'), T('Effects panel', 'Panel Effects'), T('Audio Track Mixer', 'Audio Track Mixer'), T('Program monitor', 'Program monitor')], a: 0, why: T('Transcribe, fix, then Create captions.', 'Prepis, oprava, potom Create captions.') },
      { type: 'choice', q: T('Where should text sit in a vertical video?', 'Kde má byť text vo videu na výšku?'), opts: [T('Middle area', 'V strednej časti'), T('Very bottom', 'Úplne dole'), T('Very top', 'Úplne hore'), T('Corners', 'V rohoch')], a: 0, why: T('App buttons and captions cover the edges.', 'Tlačidlá a popisy aplikácií zakrývajú okraje.') }
    ]
  },
  {
    id: 'pr-t-yt', goals: ['yt'], title: T('YouTube editing', 'Strih pre YouTube'), lesson: 'pr-talking',
    questions: [
      { type: 'choice', q: T('Text-Based Editing lets you…', 'Text-Based Editing ti dovolí…'), opts: [T('cut video by deleting words in the transcript', 'strihať video mazaním slov v prepise'), T('write titles', 'písať titulky'), T('translate thumbnails', 'prekladať náhľady'), T('render faster', 'rýchlejšie renderovať')], a: 0, why: T('Delete a sentence, the clip is cut.', 'Zmažeš vetu, klip sa vystrihne.') },
      { type: 'choice', q: T('In a J-cut…', 'Pri J-cute…'), opts: [T('the next audio starts before its picture', 'zvuk ďalšieho klipu začne pred obrazom'), T('the picture starts first', 'obraz začne skôr'), T('both cut together', 'oba sa strihnú naraz'), T('audio is muted', 'zvuk je stlmený')], a: 0, why: T('L-cut is the opposite: audio trails.', 'L-cut je opak: zvuk dobieha.') },
      { type: 'keys', q: T('Press the shortcut for Paste Attributes.', 'Stlač skratku pre Paste Attributes.'), w: 'Ctrl + Alt + V', m: 'Cmd + Opt + V', why: T('Copies effects like a zoom to many clips.', 'Skopíruje efekty ako zoom na viac klipov.') },
      { type: 'choice', q: T('What does Ducking do?', 'Čo robí Ducking?'), opts: [T('Lowers music under speech automatically', 'Automaticky stíši hudbu pod rečou'), T('Removes noise', 'Odstráni šum'), T('Adds echo', 'Pridá ozvenu'), T('Syncs clips', 'Synchronizuje klipy')], a: 0, why: T('Essential Sound ▸ Music ▸ Ducking.', 'Essential Sound ▸ Music ▸ Ducking.') },
      { type: 'keys', q: T('Press the key for Audio Gain.', 'Stlač kláves pre Audio Gain.'), w: 'G', m: 'G', why: T('Set clip level in dB.', 'Nastaví hlasitosť klipu v dB.') },
      { type: 'choice', q: T('Hide a jump cut by…', 'Jump cut skryješ…'), opts: [T('punching in ~110 % on the next clip', 'zoomom na ~110 % na ďalšom klipe'), T('adding silence', 'pridaním ticha'), T('lowering volume', 'stíšením'), T('rendering', 'renderovaním')], a: 0, why: T('Or cover it with B-roll.', 'Alebo ho prekry B-rollom.') }
    ]
  },
  {
    id: 'pr-t-color', goals: ['film'], title: T('Colour', 'Farba'), lesson: 'pr-color',
    questions: [
      { type: 'choice', q: T('What comes first?', 'Čo ide prvé?'), opts: [T('Correction (balance, exposure)', 'Korekcia (vyváženie, expozícia)'), T('Creative look', 'Kreatívny look'), T('Grain', 'Zrno'), T('Vignette', 'Vinetácia')], a: 0, why: T('Correct, then grade.', 'Korekcia, potom grade.') },
      { type: 'choice', q: T('Which scope shows brightness from black to white?', 'Ktorý scope ukazuje jas od čiernej po bielu?'), opts: ['Waveform', 'Vectorscope', 'Histogram of audio', 'Loudness meter'], a: 0, why: T('Bottom is black, top is white.', 'Dole čierna, hore biela.') },
      { type: 'choice', q: T('Skin tones in the Vectorscope should sit…', 'Pleť vo Vectorscope má sedieť…'), opts: [T('on the skin-tone line', 'na čiare pleti'), T('in the centre', 'v strede'), T('near blue', 'pri modrej'), T('anywhere', 'kdekoľvek')], a: 0, why: T('Whatever the ethnicity, the hue lands near that line.', 'Bez ohľadu na typ pleti je odtieň blízko tej čiary.') },
      { type: 'choice', q: T('Log footage needs…', 'Log zábery potrebujú…'), opts: [T('a conversion LUT first', 'najprv konverzný LUT'), T('more sharpening', 'viac doostrenia'), T('a nest', 'nest'), T('no changes', 'žiadne zmeny')], a: 0, why: T('Log looks flat until converted.', 'Log je plochý, kým sa neprevedie.') },
      { type: 'choice', q: T('Best way to grade a whole film at once?', 'Najlepší spôsob, ako gradovať celý film naraz?'), opts: [T('Lumetri on an adjustment layer', 'Lumetri na adjustment layeri'), T('Grade each clip separately', 'Každý klip zvlášť'), T('Export and re-import', 'Export a znovu import'), T('Change sequence settings', 'Zmeniť nastavenia sekvencie')], a: 0, why: T('One layer, one place to change it.', 'Jedna vrstva, jedno miesto na zmenu.') }
    ]
  },
  {
    id: 'pr-t-music', goals: ['music'], title: T('Music edits', 'Hudobné edity'), lesson: 'pr-beat',
    questions: [
      { type: 'keys', q: T('Press the key to add a marker.', 'Stlač kláves pre marker.'), w: 'M', m: 'M', why: T('Tap it on every beat while playing.', 'Ťukaj ho na každý úder počas prehrávania.') },
      { type: 'keys', q: T('Press the key that toggles snapping.', 'Stlač kláves pre snapping.'), w: 'S', m: 'S', why: T('Clips stick to markers and edits.', 'Klipy sa prichytia k markerom a strihom.') },
      { type: 'choice', q: T('Which tool fits a song to your edit length?', 'Ktorý nástroj prispôsobí pesničku dĺžke strihu?'), opts: ['Remix', 'Razor', 'Slip', 'Rate Stretch'], a: 0, why: T('It rearranges the music in musical sections.', 'Preskladá hudbu po hudobných častiach.') },
      { type: 'choice', q: T('Where do speed ramps live?', 'Kde sú speed rampy?'), opts: [T('fx badge ▸ Time Remapping ▸ Speed', 'fx odznak ▸ Time Remapping ▸ Speed'), T('Lumetri', 'Lumetri'), T('Essential Sound', 'Essential Sound'), T('Export settings', 'Nastavenia exportu')], a: 0, why: T('Ctrl-click (Mac: Cmd) the line to add keyframes.', 'Ctrl+klik (Mac: Cmd) na čiaru pridá keyframy.') },
      { type: 'choice', q: T('Smoothest slow motion from 25 fps footage?', 'Najplynulejšie spomalenie z 25 fps záberov?'), opts: ['Optical Flow', 'Frame Sampling', 'Nest', 'Scale to Frame Size'], a: 0, why: T('It invents in-between frames. Better still: shoot 50/60 fps.', 'Dopočíta medzisnímky. Ešte lepšie: natáčaj v 50/60 fps.') },
      { type: 'keys', q: T('Press the shortcut to apply default transitions to the selection.', 'Stlač skratku pre predvolené prechody na výber.'), w: 'Shift + D', m: 'Shift + D', why: T('Fast for photo slideshows.', 'Rýchle pri slideshow z fotiek.') }
    ]
  }
];

export const exercises = [
  {
    id: 'pr-e-reel', goals: ['social'], title: T('15-second Reel', '15-sekundový Reel'), mins: 30, lesson: 'pr-vertical', techniques: ['9:16', 'Hook', 'Auto Reframe'],
    brief: T('A vertical 15 s video about your day, with a hook in the first second. 1080 × 1920.', 'Video na výšku o tvojom dni, 15 s, s háčikom v prvej sekunde. 1080 × 1920.'),
    hints: [T('Start with your best shot, not the beginning of the day.', 'Začni najlepším záberom, nie začiatkom dňa.'), T('Cuts every 1–2 s.', 'Strih každé 1–2 s.')],
    checklist: [T('1080 × 1920', '1080 × 1920'), T('Hook in second one', 'Háčik v prvej sekunde'), T('Faces not cropped', 'Tváre nie sú orezané'), T('Text in safe middle', 'Text v bezpečnom strede'), T('Exported as H.264', 'Export H.264')]
  },
  {
    id: 'pr-e-captions', goals: ['social', 'yt'], title: T('Captioned clip', 'Klip s titulkami'), mins: 25, lesson: 'pr-captions', techniques: ['Transcribe', 'Captions', 'Track Style'],
    brief: T('Record yourself talking for 30 s. Add styled auto captions with no typos.', 'Nahraj sa, ako 30 s rozprávaš. Pridaj nastylované automatické titulky bez preklepov.'),
    hints: [T('Fix the transcript before creating captions.', 'Prepis oprav pred vytvorením titulkov.'), T('Short lines, big bold text.', 'Krátke riadky, veľké hrubé písmo.')],
    checklist: [T('Every word correct', 'Každé slovo správne'), T('Readable size', 'Čitateľná veľkosť'), T('Consistent style', 'Jednotný štýl'), T('Synced to speech', 'Sedí s rečou'), T('Exported', 'Exportované')]
  },
  {
    id: 'pr-e-talking', goals: ['yt'], title: T('One-minute YouTube intro', 'Minútové YouTube intro'), mins: 45, lesson: 'pr-talking', techniques: ['Text-Based Editing', 'B-roll', 'Ducking'],
    brief: T('Record 2–3 minutes talking, cut it down to 60 s, cover cuts with B-roll, music ducked under you.', 'Nahraj 2–3 minúty reči, skráť na 60 s, strihy prekry B-rollom, hudba stíchne pod tebou.'),
    hints: [T('Remove pauses first, then filler words.', 'Najprv odstráň pauzy, potom výplňové slová.'), T('Enhance Speech at 70 %.', 'Enhance Speech na 70 %.')],
    checklist: [T('About 60 s', 'Asi 60 s'), T('No long pauses', 'Bez dlhých páuz'), T('At least 3 B-roll shots', 'Aspoň 3 B-roll zábery'), T('Clear voice', 'Čistý hlas'), T('Music ducks', 'Hudba ustupuje')]
  },
  {
    id: 'pr-e-grade', goals: ['film'], title: T('Match and grade', 'Zlaď a gradeuj'), mins: 35, lesson: 'pr-color', techniques: ['Scopes', 'Color Match', 'Adjustment layer'],
    brief: T('Take 4 shots filmed at different times. Correct them to match, then add one look on top.', 'Vezmi 4 zábery natočené v rôznom čase. Zlaď ich korekciou a navrch daj jeden look.'),
    hints: [T('Balance white with the eyedropper.', 'Bielu vyváž kvapkadlom.'), T('Look on an adjustment layer at 60–80 % intensity.', 'Look na adjustment layer s intenzitou 60–80 %.')],
    checklist: [T('Shots match', 'Zábery ladia'), T('Nothing clipped', 'Nič nepresvietené'), T('Natural skin', 'Prirodzená pleť'), T('One consistent look', 'Jeden jednotný look'), T('Exported', 'Exportované')]
  },
  {
    id: 'pr-e-beat', goals: ['music'], title: T('Beat-synced montage', 'Montáž do rytmu'), mins: 40, lesson: 'pr-beat', techniques: ['Markers', 'Snapping', 'Remix'],
    brief: T('A 20–30 s montage where every cut lands on a beat marker and the chorus is faster.', 'Montáž 20–30 s, kde každý strih dopadne na marker a refrén je rýchlejší.'),
    hints: [T('Markers first, footage second.', 'Najprv markery, potom zábery.'), T('Remix the song to fit exactly.', 'Pesničku prispôsob cez Remix.')],
    checklist: [T('Cuts on markers', 'Strihy na markeroch'), T('Faster in the chorus', 'Rýchlejšie v refréne'), T('Song ends cleanly', 'Pesnička čisto skončí'), T('No black frames', 'Bez čiernych snímok'), T('Exported', 'Exportované')]
  },
  {
    id: 'pr-e-ramp', goals: ['music', 'social'], title: T('Speed-ramp edit', 'Edit so speed rampami'), mins: 30, lesson: 'pr-ramp', techniques: ['Time Remapping', 'Optical Flow', 'Beat drop'],
    brief: T('A 10–15 s edit with at least three ramps, one landing exactly on the drop.', 'Edit 10–15 s s aspoň tromi rampami, jedna presne na drop.'),
    hints: [T('Split speed keyframes for smooth ramps.', 'Rozdeľ keyframy rýchlosti pre plynulé rampy.'), T('Use 50/60 fps footage if you have it.', 'Ak máš, použi zábery v 50/60 fps.')],
    checklist: [T('3+ ramps', '3+ rampy'), T('One on the drop', 'Jedna na drope'), T('Smooth slow motion', 'Plynulé spomalenie'), T('Music synced', 'Hudba sedí'), T('Exported', 'Exportované')]
  }
];

export const challenges = [
  { t: T('Hook in 1 second', 'Háčik za 1 sekundu'), d: T('Re-cut an old video so the first second makes you watch.', 'Prestrihaj staré video, nech prvá sekunda prinúti pozerať.'), mins: 10, lesson: 'pr-vertical', goals: ['social'] },
  { t: T('Silent story', 'Tichý príbeh'), d: T('A 10 s story that works with sound off, captions only.', 'Príbeh na 10 s, ktorý funguje bez zvuku, len s titulkami.'), mins: 15, lesson: 'pr-captions', goals: ['social'] },
  { t: T('No ums', 'Bez ehm'), d: T('Remove every filler word from a 1-minute talk using only the transcript.', 'Z minútovej reči odstráň všetky výplňové slová len cez prepis.'), mins: 10, lesson: 'pr-talking', goals: ['yt'] },
  { t: T('J-cut everything', 'Všade J-cut'), d: T('Five cuts, each one a J- or L-cut.', 'Päť strihov, každý J- alebo L-cut.'), mins: 15, lesson: 'pr-broll', goals: ['yt', 'film'] },
  { t: T('Day to night', 'Z dňa noc'), d: T('Grade a daylight shot to look like night.', 'Denný záber zgradeuj, nech vyzerá ako noc.'), mins: 15, lesson: 'pr-grade', goals: ['film'] },
  { t: T('One-take match', 'Zlaď jedným ťahom'), d: T('Match two shots with Color Match and one tweak.', 'Zlaď dva zábery cez Color Match a jednu úpravu.'), mins: 10, lesson: 'pr-color', goals: ['film'] },
  { t: T('8 cuts, 8 beats', '8 strihov, 8 úderov'), d: T('Eight shots on eight beats, no snapping off.', 'Osem záberov na osem úderov, snapping zapnutý.'), mins: 10, lesson: 'pr-beat', goals: ['music'] },
  { t: T('Ramp the drop', 'Rampa na drop'), d: T('One clip, one ramp, perfectly on the drop.', 'Jeden klip, jedna rampa, presne na drop.'), mins: 10, lesson: 'pr-ramp', goals: ['music', 'social'] },
  { t: T('Invisible transition', 'Neviditeľný prechod'), d: T('Hide a cut inside a whip pan or a passing object.', 'Skry strih do whip panu alebo prechádzajúceho objektu.'), mins: 15, lesson: 'pr-trans', goals: ['music', 'social'] },
  { t: T('Find it with AI', 'Nájdi to cez AI'), d: T('Find 5 shots in a big folder by searching what\'s in them.', 'Nájdi 5 záberov vo veľkom priečinku vyhľadaním obsahu.'), mins: 10, lesson: 'pr-ai', goals: ['yt'] }
];

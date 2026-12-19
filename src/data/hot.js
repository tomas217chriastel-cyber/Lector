// "Hot right now": questions about what's new and trending around the three apps.
// Written in December 2026; trends move fast, so each one says what it's about.
import { MORE_HOT } from './hot-more.js';
const T = (en, sk) => ({ en, sk });

export const HOT_ASOF = '2026-12';
export const HOT_CATS = [
  ['new', T('New features', 'Nové funkcie')], ['sound', T('Genres & sounds', 'Žánre a zvuky')],
  ['social', T('Social video', 'Sociálne video')], ['release', T('Release & business', 'Vydanie a biznis')]
];

export const HOT = [
  {
    app: 'fl', cat: 'new', tag: T('FL Studio', 'FL Studio'),
    q: T('FL Studio can now split a finished song into drums, bass, vocals and the rest. What is that called?', 'FL Studio vie rozdeliť hotovú skladbu na bicie, basu, vokály a zvyšok. Ako sa to volá?'),
    o: [T('Stem separation', 'Separácia stôp (stems)'), T('Bounce to audio', 'Bounce do audia'), T('Sidechain', 'Sidechain'), T('Consolidate', 'Consolidate')], a: 0,
    why: T('Since FL Studio 2024 you drag a song into the Playlist and pick Stem separation; great for remixes and sampling.', 'Od FL Studio 2024 pretiahneš skladbu do Playlistu a zvolíš Stem separation; ideálne na remixy a samplovanie.')
  },
  {
    app: 'fl', cat: 'new', tag: T('FL Studio', 'FL Studio'),
    q: T('What is Gopher in FL Studio?', 'Čo je Gopher vo FL Studiu?'),
    o: [T('A built-in AI assistant that answers FL questions', 'Vstavaný AI asistent, ktorý odpovedá na otázky o FL'), T('A drum plugin', 'Bicí plugin'), T('A file format', 'Formát súboru'), T('A mastering preset', 'Mastering preset')], a: 0,
    why: T('Gopher arrived with FL Studio 2025: ask it how to do something and it explains inside the app.', 'Gopher prišiel s FL Studio 2025: opýtaš sa ho, ako niečo urobiť, a vysvetlí ti to priamo v programe.')
  },
  {
    app: 'fl', cat: 'sound', tag: T('Genres', 'Žánre'),
    q: T('Amapiano is everywhere. What sound defines it?', 'Amapiano je všade. Aký zvuk ho definuje?'),
    o: [T('The log drum, a deep pitched percussive bass', 'Log drum, hlboká ladená perkusívna basa'), T('Distorted 808 slides', 'Skreslené 808 slidy'), T('Supersaw chords', 'Supersaw akordy'), T('Breakbeats at 170 BPM', 'Breakbeaty na 170 BPM')], a: 0,
    why: T('Amapiano sits around 110–115 BPM with shakers, airy pads and the log drum bass.', 'Amapiano je okolo 110–115 BPM, so shakermi, vzdušnými padmi a log drum basou.')
  },
  {
    app: 'fl', cat: 'sound', tag: T('Genres', 'Žánre'),
    q: T('Jersey club is known for its bouncy kick pattern. Around what tempo?', 'Jersey club je známy skákavým rytmom kopáka. Okolo akého tempa?'),
    o: [T('About 140 BPM', 'Asi 140 BPM'), T('About 90 BPM', 'Asi 90 BPM'), T('About 174 BPM', 'Asi 174 BPM'), T('About 70 BPM', 'Asi 70 BPM')], a: 0,
    why: T('Roughly 135–145 BPM, with the signature kick triplet and chopped vocal samples. Try the Tempo meter on one.', 'Zhruba 135–145 BPM, s typickým triolovým kopákom a nasekanými vokálmi. Skús na ňom Merač tempa.')
  },
  {
    app: 'fl', cat: 'release', tag: T('Release', 'Vydanie'),
    q: T('You release on Spotify. Which loudness does it normalise to?', 'Vydávaš na Spotify. Na akú hlasitosť normalizuje?'),
    o: ['−14 LUFS', '−6 LUFS', '−23 LUFS', '0 dBFS'], a: 0,
    why: T('Spotify plays songs at about −14 LUFS integrated; louder masters just get turned down. Check yours with the Loudness meter.', 'Spotify prehráva skladby okolo −14 LUFS; hlasnejší master len stíši. Over si svoj Meračom hlasitosti.')
  },
  {
    app: 'pr', cat: 'new', tag: T('Premiere Pro', 'Premiere Pro'),
    q: T('A clip is two seconds too short. Which Premiere Pro feature can create the missing frames?', 'Klip je o dve sekundy kratší. Ktorá funkcia Premiere Pro vie dorobiť chýbajúce snímky?'),
    o: [T('Generative Extend', 'Generative Extend'), T('Time Remapping', 'Time Remapping'), T('Morph Cut', 'Morph Cut'), T('Frame Hold', 'Frame Hold')], a: 0,
    why: T('Generative Extend (Adobe Firefly) adds new frames at the start or end of a clip, and can extend room tone too.', 'Generative Extend (Adobe Firefly) pridá nové snímky na začiatok alebo koniec klipu a vie predĺžiť aj ruch miestnosti.')
  },
  {
    app: 'pr', cat: 'new', tag: T('Premiere Pro', 'Premiere Pro'),
    q: T('How do you find “the shot with the red car” in hours of footage in Premiere Pro?', 'Ako nájdeš v hodinách záznamu „zábery s červeným autom“ v Premiere Pro?'),
    o: [T('Type it into the search: Media Intelligence finds it by what’s in the picture', 'Napíšeš to do hľadania: Media Intelligence ho nájde podľa obsahu obrazu'), T('Only by markers you set before', 'Len cez značky, ktoré si dal vopred'), T('By file name only', 'Len podľa názvu súboru'), T('It can’t', 'Nedá sa')], a: 0,
    why: T('Media Intelligence analyses clips on your computer so you can search by objects, places, words spoken and more.', 'Media Intelligence analyzuje klipy u teba v počítači, takže hľadáš podľa predmetov, miest, vyslovených slov a ďalšieho.')
  },
  {
    app: 'pr', cat: 'social', tag: T('Short video', 'Krátke video'),
    q: T('What is the frame size for Reels, TikTok and YouTube Shorts?', 'Aký je rozmer obrazu pre Reels, TikTok a YouTube Shorts?'),
    o: ['1080 × 1920 (9:16)', '1920 × 1080 (16:9)', '1080 × 1080 (1:1)', '1440 × 1080 (4:3)'], a: 0,
    why: T('Vertical 9:16. Keep text out of the bottom fifth and the right edge, where the app’s buttons sit.', 'Na výšku 9:16. Text nedávaj do spodnej pätiny a k pravému okraju, kde sú tlačidlá aplikácie.')
  },
  {
    app: 'pr', cat: 'social', tag: T('Short video', 'Krátke video'),
    q: T('How long can a YouTube Short be now?', 'Aké dlhé môže byť YouTube Short teraz?'),
    o: [T('Up to 3 minutes', 'Do 3 minút'), T('Up to 60 seconds', 'Do 60 sekúnd'), T('Up to 15 seconds', 'Do 15 sekúnd'), T('Up to 10 minutes', 'Do 10 minút')], a: 0,
    why: T('Since October 2024 square or vertical videos up to three minutes count as Shorts.', 'Od októbra 2024 sa za Shorts rátajú štvorcové alebo vertikálne videá do troch minút.')
  },
  {
    app: 'pr', cat: 'new', tag: T('Captions', 'Titulky'),
    q: T('Your video has English captions. Can Premiere Pro make Slovak ones for you?', 'Video má anglické titulky. Vie ti Premiere Pro urobiť slovenské?'),
    o: [T('Yes, caption translation creates a new track per language', 'Áno, preklad titulkov vytvorí novú stopu pre každý jazyk'), T('Only with a plugin', 'Len s pluginom'), T('Only in After Effects', 'Len v After Effects'), T('No', 'Nie')], a: 0,
    why: T('Caption translation turns a caption track into other languages; you then fix names and slang by hand.', 'Preklad titulkov prevedie stopu do iných jazykov; mená a slang potom opravíš ručne.')
  },
  {
    app: 'ae', cat: 'new', tag: T('After Effects', 'After Effects'),
    q: T('Which 3D model files can you drop straight into After Effects?', 'Ktoré 3D modely vieš pustiť priamo do After Effects?'),
    o: ['GLB / glTF / OBJ', T('Only .c4d', 'Len .c4d'), T('Only .fbx', 'Len .fbx'), T('None, you need a plugin', 'Žiadne, treba plugin')], a: 0,
    why: T('With the Advanced 3D renderer AE imports GLB, glTF and OBJ models and lights them with your scene.', 'S rendererom Advanced 3D AE importuje modely GLB, glTF a OBJ a osvetlí ich spolu so scénou.')
  },
  {
    app: 'ae', cat: 'social', tag: T('Motion trends', 'Trendy v animácii'),
    q: T('Kinetic type is still huge on social. Where do you animate letters one by one in After Effects?', 'Kinetická typografia je na sieťach stále hitom. Kde v After Effects animuješ písmená jedno po druhom?'),
    o: [T('Text layer → Animate → add an animator with a Range Selector', 'Textová vrstva → Animate → pridaj animator s Range Selectorom'), T('Effect → Blur', 'Effect → Blur'), T('Layer → Pre-compose', 'Layer → Pre-compose'), T('Composition settings', 'Nastavenia kompozície')], a: 0,
    why: T('Text animators move, scale or fade each character; animate the Range Selector’s Offset to sweep through the word.', 'Text animátory hýbu, škálujú či zatmievajú každý znak; animuj Offset Range Selectora a prejdeš cez celé slovo.')
  },
  {
    app: 'ae', cat: 'new', tag: T('AI in Adobe', 'AI v Adobe'),
    q: T('What is Adobe Firefly?', 'Čo je Adobe Firefly?'),
    o: [T('Adobe’s family of generative AI models for images, video and audio', 'Rodina generatívnych AI modelov Adobe na obrázky, video a zvuk'), T('A new After Effects renderer', 'Nový renderer v After Effects'), T('A font', 'Písmo'), T('A color grading LUT', 'LUT na farby')], a: 0,
    why: T('Firefly powers features like Generative Extend in Premiere Pro and Generative Fill in Photoshop.', 'Firefly poháňa funkcie ako Generative Extend v Premiere Pro a Generative Fill vo Photoshope.')
  },
  {
    app: 'ae', cat: 'social', tag: T('Motion trends', 'Trendy v animácii'),
    q: T('The “text behind the subject” look (a title sitting behind a person) is all over Reels. What do you need in After Effects?', 'Efekt „text za postavou“ (titulok za človekom) je všade na Reels. Čo na to potrebuješ v After Effects?'),
    o: [T('A matte of the person: Roto Brush, then put the text layer under the cut-out', 'Masku postavy: Roto Brush a textovú vrstvu daj pod vystrihnutú postavu'), T('Just a drop shadow', 'Len tieň'), T('A 3D camera', '3D kameru'), T('Warp Stabilizer', 'Warp Stabilizer')], a: 0,
    why: T('Duplicate the footage, rotoscope the person on the top copy (Roto Brush), and sandwich the text between the two.', 'Zduplikuj záber, na hornej kópii vyrotoskopuj postavu (Roto Brush) a text vlož medzi tie dve vrstvy.')
  },
  {
    app: 'ae', cat: 'social', tag: T('Motion trends', 'Trendy v animácii'),
    q: T('Which easing gives modern UI and logo animations their snappy “fast start, soft landing” feel?', 'Ktorý easing dáva moderným UI a logo animáciám ten svižný pocit „rýchly štart, mäkké pristátie“?'),
    o: [T('A steep ease-out made in the Graph Editor', 'Strmý ease-out urobený v Graph Editore'), T('Linear keyframes', 'Lineárne kľúčové snímky'), T('Hold keyframes', 'Hold kľúčové snímky'), T('Default Easy Ease only', 'Len predvolený Easy Ease')], a: 0,
    why: T('Pull the outgoing influence high in the Speed Graph so motion starts fast and settles gently; that curve is the modern look.', 'V Speed Graph potiahni výstupný vplyv vysoko, pohyb začne rýchlo a jemne dosadne; táto krivka je moderný vzhľad.')
  },
  {
    app: 'pr', cat: 'social', tag: T('Short video', 'Krátke video'),
    q: T('Which frame size suits a vertical-ish Instagram feed post best?', 'Aký rozmer sa najlepšie hodí na príspevok do Instagram feedu?'),
    o: ['1080 × 1350 (4:5)', '1920 × 1080 (16:9)', '720 × 720 (1:1)', '2160 × 1080 (2:1)'], a: 0,
    why: T('4:5 takes the most room in the feed without being cropped; keep 9:16 for Reels and Stories.', '4:5 zaberie vo feede najviac miesta bez orezania; 9:16 nechaj na Reels a Stories.')
  },
  {
    app: 'fl', cat: 'release', tag: T('Release', 'Vydanie'),
    q: T('How does your song get onto Spotify and Apple Music?', 'Ako sa tvoja skladba dostane na Spotify a Apple Music?'),
    o: [T('Through a distributor (DistroKid, TuneCore, Amuse…)', 'Cez distribútora (DistroKid, TuneCore, Amuse…)'), T('Email the file to Spotify', 'Pošleš súbor e-mailom na Spotify'), T('Upload it in the Spotify app', 'Nahráš ho v aplikácii Spotify'), T('Export from FL Studio straight to Spotify', 'Exportuješ z FL Studia priamo na Spotify')], a: 0,
    why: T('A distributor delivers the audio and cover art to every store and collects your royalties.', 'Distribútor doručí zvuk a obal do všetkých obchodov a vyberá za teba poplatky.')
  },
  {
    app: 'fl', cat: 'release', tag: T('Release', 'Vydanie'),
    q: T('Spotify Canvas, the looping visual behind a song, should be…', 'Spotify Canvas, slučka videa za skladbou, má byť…'),
    o: [T('Vertical 9:16, 3–8 seconds, no text or logos', 'Na výšku 9:16, 3–8 sekúnd, bez textu a log'), T('16:9, 30 seconds', '16:9, 30 sekúnd'), T('A square GIF', 'Štvorcový GIF'), T('The full music video', 'Celý videoklip')], a: 0,
    why: T('A short vertical loop. A perfect job for an After Effects loop: start and end on the same frame.', 'Krátka vertikálna slučka. Ideálna úloha pre slučku v After Effects: začni a skonči na rovnakej snímke.')
  },
  {
    app: 'ae', cat: 'release', tag: T('Business', 'Biznis'),
    q: T('A client asks for “a few changes” forever. What should your quote say up front?', 'Klient chce donekonečna „pár zmien“. Čo má byť vopred v tvojej cenovej ponuke?'),
    o: [T('How many revision rounds are included, and the price of extra ones', 'Koľko kôl úprav je v cene a koľko stoja ďalšie'), T('Nothing, it scares clients', 'Nič, odplaší to klientov'), T('Only the deadline', 'Len termín'), T('Only the file format', 'Len formát súboru')], a: 0,
    why: T('Two or three rounds is common. Also state what you deliver (renders, project files or not) and when you get paid.', 'Bežné sú dve až tri kolá. Napíš aj, čo odovzdáš (rendery, projektové súbory či nie) a kedy dostaneš zaplatené.')
  },
  {
    app: 'ae', cat: 'release', tag: T('Export', 'Export'),
    q: T('You deliver a motion piece for social. Which export is the safe default?', 'Odovzdávaš animáciu na sociálne siete. Ktorý export je bezpečný štandard?'),
    o: [T('H.264 MP4 via Media Encoder, matching the comp frame rate', 'H.264 MP4 cez Media Encoder, so snímkovou frekvenciou kompozície'), T('Uncompressed AVI', 'Nekomprimované AVI'), T('An image sequence of PNGs', 'Sekvenciu PNG obrázkov'), T('GIF', 'GIF')], a: 0,
    why: T('H.264 plays everywhere and uploads fast. Keep a ProRes master for yourself; check size with the Export size tool.', 'H.264 hrá všade a rýchlo sa nahráva. Pre seba si nechaj ProRes master; veľkosť over nástrojom Veľkosť exportu.')
  }
];
HOT.push(...MORE_HOT);

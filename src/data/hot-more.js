// More "Hot right now" questions (December 2026). Trends move fast: answers
// stick to what is broadly true and the "why" says what to check.
const T = (en, sk) => ({ en, sk });

export const MORE_HOT = [
  {
    app: 'ae', cat: 'new', tag: T('After Effects', 'After Effects'),
    q: T('You want a word to get bolder as it grows, smoothly. What does that need in recent After Effects?', 'Chceš, aby slovo pri raste plynulo hrubo. Čo na to treba v novom After Effects?'),
    o: [T('A variable font, animating its weight axis', 'Variabilné písmo a animácia osi hrúbky'), T('Two text layers crossfading', 'Dve textové vrstvy s prelínaním'), T('Faux Bold keyframes', 'Keyframy Faux Bold'), T('A stroke effect', 'Efekt Stroke')], a: 0,
    why: T('Variable fonts have axes like weight or width. Recent versions let you animate them for very smooth kinetic type.', 'Variabilné písma majú osi ako hrúbka či šírka. Novšie verzie ich vedia animovať, kinetický text je potom veľmi plynulý.')
  },
  {
    app: 'ae', cat: 'social', tag: T('Trend', 'Trend'),
    q: T('The “liquid glass” UI look took over app and motion design. What makes it?', 'Štýl „liquid glass“ ovládol dizajn aplikácií aj motion. Čo ho tvorí?'),
    o: [T('A see-through shape that blurs and bends what\'s behind it, with bright edges', 'Priehľadný tvar, ktorý rozmaže a ohne to, čo je za ním, s jasnými okrajmi'), T('Flat solid colours', 'Ploché plné farby'), T('Pixel art', 'Pixel art'), T('Black and white film grain', 'Čiernobiele filmové zrno')], a: 0,
    why: T('It took off with Apple\'s 2025 redesign. In After Effects: blur and displace a copy of the background inside the shape, then add an edge highlight.', 'Rozbehol sa s redizajnom Apple v roku 2025. V After Effects: rozmaž a deformuj kópiu pozadia vo vnútri tvaru a pridaj svetlý okraj.')
  },
  {
    app: 'ae', cat: 'release', tag: T('Apps', 'Aplikácie'),
    q: T('A developer wants your animation as a tiny file their app plays live. What do you send?', 'Vývojár chce animáciu ako malý súbor, ktorý aplikácia prehrá naživo. Čo pošleš?'),
    o: [T('A Lottie file exported with a plugin', 'Lottie súbor exportovaný pluginom'), T('A 4K ProRes', '4K ProRes'), T('A GIF', 'GIF'), T('The .aep project', 'Projekt .aep')], a: 0,
    why: T('Lottie stores vector animation as data, so it stays sharp and light. Stick to shapes and simple effects; many effects don\'t export.', 'Lottie ukladá vektorovú animáciu ako dáta, ostane ostrá a ľahká. Drž sa tvarov a jednoduchých efektov; veľa efektov sa neexportuje.')
  },
  {
    app: 'ae', cat: 'social', tag: T('Export', 'Export'),
    q: T('Your smooth gradient shows ugly stripes after uploading. The quick fix?', 'Plynulý prechod má po nahratí škaredé pásy. Rýchla oprava?'),
    o: [T('Add a little noise or grain before export', 'Pred exportom pridaj trochu šumu alebo zrna'), T('Lower the resolution', 'Zníž rozlíšenie'), T('Export as GIF', 'Exportuj GIF'), T('Use more colours in the gradient', 'Použi viac farieb v prechode')], a: 0,
    why: T('Compression creates banding on flat gradients. A touch of grain or dither breaks it up.', 'Kompresia robí pásy na plochých prechodoch. Kúsok zrna alebo ditheringu ich rozbije.')
  },
  {
    app: 'ae', cat: 'release', tag: T('AI', 'AI'),
    q: T('What do Content Credentials attached to an export show?', 'Čo ukazujú Content Credentials pripojené k exportu?'),
    o: [T('Who made it and whether and how AI was used', 'Kto to vytvoril a či a ako sa použila AI'), T('The project password', 'Heslo projektu'), T('The render time', 'Čas renderu'), T('The client\'s budget', 'Rozpočet klienta')], a: 0,
    why: T('They\'re a tamper-evident label (C2PA standard) that more platforms read and display.', 'Je to štítok odolný voči úpravám (štandard C2PA), ktorý čoraz viac platforiem číta a zobrazuje.')
  },
  {
    app: 'pr', cat: 'new', tag: T('Premiere Pro', 'Premiere Pro'),
    q: T('Adobe brought Premiere to the iPhone. What is it?', 'Adobe priniesol Premiere na iPhone. Čo to je?'),
    o: [T('A mobile editing app with a multi-track timeline', 'Mobilná strihová aplikácia s viacstopovou timeline'), T('A remote control for desktop Premiere', 'Diaľkové ovládanie desktopového Premiere'), T('Only a file viewer', 'Len prehliadač súborov'), T('A camera filter', 'Filter do fotoaparátu')], a: 0,
    why: T('It launched in 2025 as a free download. Good for cutting on the go; check which features need a subscription.', 'Vyšla v roku 2025 zadarmo. Dobrá na strih na cestách; over si, ktoré funkcie chcú predplatné.')
  },
  {
    app: 'pr', cat: 'social', tag: T('Instagram', 'Instagram'),
    q: T('How long can an Instagram Reel be now?', 'Aký dlhý môže byť Instagram Reel?'),
    o: [T('Up to 3 minutes', 'Až 3 minúty'), T('15 seconds', '15 sekúnd'), T('30 seconds', '30 sekúnd'), T('10 minutes', '10 minút')], a: 0,
    why: T('Instagram raised the limit to 3 minutes in 2025. Shorter still usually keeps more viewers to the end.', 'Instagram zvýšil limit na 3 minúty v roku 2025. Kratšie video však zvyčajne udrží viac divákov do konca.')
  },
  {
    app: 'pr', cat: 'social', tag: T('Retention', 'Udržanie divákov'),
    q: T('What decides most whether people keep watching a Short?', 'Čo najviac rozhodne, či ľudia Short dopozerajú?'),
    o: [T('The first 1–3 seconds', 'Prvé 1–3 sekundy'), T('The end screen', 'Záverečná obrazovka'), T('The hashtags', 'Hashtagy'), T('The video title font', 'Písmo názvu')], a: 0,
    why: T('Start on the payoff or a question. Feeds decide in a swipe.', 'Začni pointou alebo otázkou. Vo feede sa rozhoduje jedným potiahnutím.')
  },
  {
    app: 'pr', cat: 'new', tag: T('Audio', 'Zvuk'),
    q: T('An interview was recorded in a noisy, echoey room. The fastest fix in Premiere?', 'Rozhovor je nahraný v hlučnej miestnosti s ozvenou. Najrýchlejšia oprava v Premiere?'),
    o: [T('Enhance Speech in Essential Sound', 'Enhance Speech v Essential Sound'), T('Turn the volume up', 'Zosilniť'), T('Add reverb', 'Pridať reverb'), T('Export as MP3', 'Export do MP3')], a: 0,
    why: T('AI speech enhancement removes noise and room sound. Blend it back (Mix) so it doesn\'t sound robotic.', 'AI vylepšenie reči odstráni šum aj zvuk miestnosti. Primiešaj originál (Mix), nech to neznie roboticky.')
  },
  {
    app: 'pr', cat: 'release', tag: T('Phones', 'Mobily'),
    q: T('iPhone footage looks washed out or too bright in your edit. A common cause?', 'Zábery z iPhonu vyzerajú v strihu vyblednuté alebo presvetlené. Častá príčina?'),
    o: [T('It was recorded in HDR (HLG) and the sequence is SDR', 'Natočené v HDR (HLG) a sekvencia je SDR'), T('The phone was dirty', 'Mobil bol špinavý'), T('Wrong audio sample rate', 'Zlá vzorkovacia frekvencia zvuku'), T('Too many tracks', 'Príliš veľa stôp')], a: 0,
    why: T('Phones record HDR by default. Convert it to Rec. 709 (or turn HDR off when filming) for normal SDR delivery.', 'Mobily natáčajú v HDR predvolene. Pre bežné SDR ho preveď na Rec. 709 (alebo HDR pri natáčaní vypni).')
  },
  {
    app: 'fl', cat: 'sound', tag: T('Genres', 'Žánre'),
    q: T('Drift phonk is known for which sound?', 'Drift phonk je známy akým zvukom?'),
    o: [T('Cowbell melodies over distorted 808s', 'Melódie z cowbellu nad skreslenými 808'), T('Acoustic guitar', 'Akustická gitara'), T('String quartet', 'Sláčikové kvarteto'), T('Clean piano ballads', 'Čisté klavírne balady')], a: 0,
    why: T('Add Memphis-style vocal chops and heavy saturation and you\'re there.', 'Pridaj vokálne útržky v štýle Memphis a silnú saturáciu a máš to.')
  },
  {
    app: 'fl', cat: 'sound', tag: T('Genres', 'Žánre'),
    q: T('Afrobeats grooves usually sit around which tempo?', 'Afrobeats groove býva okolo akého tempa?'),
    o: [T('About 95–115 BPM', 'Asi 95–115 BPM'), T('About 170 BPM', 'Asi 170 BPM'), T('About 60 BPM', 'Asi 60 BPM'), T('About 140 BPM with half-time', 'Asi 140 BPM s half-time')], a: 0,
    why: T('Syncopated percussion (shakers, congas, rims) carries it more than the kick does.', 'Nesie ho synkopovaná perkusia (shakery, kongy, rimy) viac než kopák.')
  },
  {
    app: 'fl', cat: 'new', tag: T('FL Studio', 'FL Studio'),
    q: T('What does an FL Cloud plan add to FL Studio?', 'Čo pridáva FL Cloud k FL Studiu?'),
    o: [T('Online sounds, mastering and release tools', 'Online zvuky, mastering a nástroje na vydanie'), T('A faster CPU', 'Rýchlejší procesor'), T('A free MIDI keyboard', 'Klávesy zadarmo'), T('Nothing, it\'s a backup only', 'Nič, je to len záloha')], a: 0,
    why: T('It\'s Image-Line\'s subscription inside FL: sample library, mastering and distribution. Plans and contents change, so check what yours includes.', 'Je to predplatné Image-Line priamo vo FL: knižnica samplov, mastering a distribúcia. Plány sa menia, over si, čo obsahuje tvoj.')
  },
  {
    app: 'fl', cat: 'release', tag: T('Samples', 'Samply'),
    q: T('You sampled a famous song. Before releasing it you should…', 'Použil si sampel zo slávnej pesničky. Pred vydaním by si mal…'),
    o: [T('Clear it (get permission) or replace it', 'Vybaviť povolenie alebo ho nahradiť'), T('Pitch it up so nobody notices', 'Zvýšiť ho, nech si nik nevšimne'), T('Credit the artist in the title and release', 'Uviesť interpreta v názve a vydať'), T('Use less than 10 seconds and release', 'Použiť menej ako 10 sekúnd a vydať')], a: 0,
    why: T('There\'s no safe length or pitch trick. Use royalty-free packs, replay it yourself or get it cleared.', 'Neexistuje bezpečná dĺžka ani trik s výškou. Použi royalty-free balíky, nahraj si to sám alebo získaj povolenie.')
  },
  {
    app: 'fl', cat: 'release', tag: T('Streaming', 'Streaming'),
    q: T('On Spotify, a track starts earning royalties after…', 'Na Spotify začne skladba zarábať po…'),
    o: [T('1,000 streams in the last 12 months', '1 000 streamoch za posledných 12 mesiacov'), T('the first stream', 'prvom streame'), T('1 million streams', '1 milióne streamov'), T('a playlist placement', 'zaradení do playlistu')], a: 0,
    why: T('Spotify set this minimum in 2024. Below it, the track plays but earns nothing.', 'Spotify toto minimum zaviedol v roku 2024. Pod ním sa skladba hrá, ale nezarába.')
  }
];

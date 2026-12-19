// FL Studio content (shortcuts from the Image-Line manual). Text is { en, sk }.
import * as more from './fl-more.js';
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
  },
  {
    id: 'fl-cloud', genre: 'cloud', title: T('Cloud rap and pluggnb', 'Cloud rap a pluggnb'), mins: 18, demo: 'genre',
    intro: T('Soft, dreamy and half-time. The 808 sings the bass line and the keys float on top.', 'Jemné, snové a v polovičnom čase. 808 spieva basovú linku a klávesy plávajú navrchu.'),
    steps: [
      { t: T('Set the tempo to 140–160 and think in half time: snare only on beat 3.', 'Nastav tempo 140–160 a mysli v polovičnom čase: snare iba na tretej dobe.') },
      { t: T('Load an 808 and draw a 2-note bass line in the Piano roll.', 'Nahraj 808 a v Piano rolle nakresli basovú linku z dvoch tónov.'), k: 'F7' },
      { t: T('Make one 808 glide: overlap two notes and turn on Slide.', 'Sprav jednu kĺzavú 808: prekry dve noty a zapni Slide.') },
      { t: T('Hats on 8ths, quiet off-beats, a soft roll at the end of the bar.', 'Hi-haty na osminy, tiché medzidoby, jemná rolka na konci taktu.') },
      { t: T('Plucks or bell keys from a minor 7 chord, with reverb on a send.', 'Plucky alebo zvonkové klávesy z mol septakordu, reverb cez send.') }
    ],
    tips: [T('Keep the drums quiet. Space is the sound.', 'Bicie drž potichu. Priestor je ten zvuk.'), T('Pitch the 808 into the key of the melody.', '808 nalaď do tóniny melódie.')],
    videos: [
      { t: 'Dreamiest pluggnb beats', id: 'lfUWHrFzBbk', by: 'Dillon XO' },
      { t: 'Cloud rap beat (stock plugins)', id: 'o49eo2_ACts', by: 'Slime Green Beats' },
      { t: 'Pluggnb type beats in FL Studio', id: 'fnCGz89dS2s', by: 'feezo' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-rage', genre: 'rage', title: T('Rage and digicore', 'Rage a digicore'), mins: 18, demo: 'genre',
    intro: T('Loud, bright and distorted, with a lead that sounds like a boss fight.', 'Hlasné, jasné a skreslené, s leadom ako zo súboja s bossom.'),
    steps: [
      { t: T('Tempo 150–170. Snare on beat 3, clap layered with it.', 'Tempo 150–170. Snare na tretej dobe, clap navrstvený s ním.') },
      { t: T('Distort the 808: Fruity Fast Dist or Distructor on its mixer track.', 'Skresli 808: Fruity Fast Dist alebo Distructor na jej stope mixera.'), k: 'F9' },
      { t: T('Supersaw lead: stack detuned saws (Sytrus or Serum) and play a short arpeggio.', 'Supersaw lead: navrstvi rozladené saw (Sytrus alebo Serum) a zahraj krátke arpeggio.') },
      { t: T('Hat triplet rolls: set snap to 1/6 step in the Piano roll.', 'Triolové rolky hi-hatov: v Piano rolle nastav snap na 1/6 kroku.') },
      { t: T('Sidechain the lead to the 808 so the low end punches.', 'Sidechainuj lead na 808, nech basy udierajú.') }
    ],
    tips: [T('Distortion makes things louder. Turn the track down after.', 'Skreslenie zvyšuje hlasitosť. Potom stopu stíš.'), T('Video-game sounds: square leads and fast arps.', 'Zvuky z videohier: square leady a rýchle arpeggiá.')],
    videos: [
      { t: 'Beats for slayr (stock plugins)', id: 'yPKHRqhXb78', by: 'OhMyGon!' },
      { t: 'Beats for slayr: melodies and bounce', id: '6D3D4OKpDKw', by: 'Ready' },
      { t: 'Beats for slayr (BLOODLUXE)', id: 'VP5ZTrp42J4', by: 'Akro' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-electroclash', genre: 'electroclash', title: T('Electroclash', 'Electroclash'), mins: 16, demo: 'genre',
    intro: T('Drum machine, dirty bass and attitude. Four on the floor at about 120–130 BPM.', 'Bicí automat, špinavá basa a postoj. Four on the floor okolo 120–130 BPM.'),
    steps: [
      { t: T('Tempo 124. Kick on every beat, clap on 2 and 4.', 'Tempo 124. Kopák na každú dobu, clap na 2 a 4.') },
      { t: T('Use 808/909-style samples from the FL browser.', 'Použi vzorky v štýle 808/909 z FL browsera.'), k: 'Alt + F8|Opt + F8' },
      { t: T('Saw bass on every 16th, jumping between octaves.', 'Saw basa na každú šestnástinu, skáče medzi oktávami.') },
      { t: T('Automate the bass filter cutoff for movement.', 'Automatizuj cutoff filtra basy pre pohyb.') },
      { t: T('Add grit: distortion on the bass, Vocodex on the vocal.', 'Pridaj špinu: skreslenie na basu, Vocodex na vokál.') }
    ],
    tips: [T('Ugly is allowed. Clip a little on purpose, then control it.', 'Škaredé je povolené. Trochu zámerne prebi, potom to skroť.'), T('Keep the arrangement simple and repetitive.', 'Aranžmán drž jednoduchý a opakujúci sa.')],
    videos: [
      { t: '7 iconic 909 beats', id: '6y0aoWUrH_o', by: "K's Music Lounge" },
      { t: '909 bassline in FL Studio', id: 'lSgdqRE2TsU', by: 'FL Studio Tutorials' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-chiptune', genre: 'chiptune', title: T('Chiptune', 'Chiptune'), mins: 16, demo: 'genre',
    intro: T('Music from simple waves: square, triangle and noise, like old game consoles.', 'Hudba z jednoduchých vĺn: square, triangle a šum, ako staré herné konzoly.'),
    steps: [
      { t: T('Load a basic synth (3x Osc or Magical 8bit) and choose a square wave.', 'Nahraj jednoduchý synth (3x Osc alebo Magical 8bit) a vyber square vlnu.') },
      { t: T('Fast arpeggio: one chord, notes on every 16th.', 'Rýchle arpeggio: jeden akord, noty na každú šestnástinu.') },
      { t: T('Triangle bass jumping by octaves.', 'Triangle basa skáče po oktávach.') },
      { t: T('Drums from noise: short for hats, longer for the snare.', 'Bicie zo šumu: krátky na hi-hat, dlhší na snare.') },
      { t: T('Add Fruity Squeeze or a bitcrusher on the master for grit.', 'Pridaj Fruity Squeeze alebo bitcrusher na master pre zrnitosť.') }
    ],
    tips: [T('Few voices at once. Limits make the style.', 'Málo hlasov naraz. Obmedzenia tvoria štýl.'), T('Vibrato and pitch slides make leads sing.', 'Vibrato a kĺzanie výšky rozospievajú leady.')],
    videos: [
      { t: '8-bit chiptune with a free NES VST', id: '8XyWqoV05dQ', by: 'Complete Producer' },
      { t: 'Chiptune blip in Sytrus', id: 'nAhdu1Dp5Cs', by: 'Beat School' },
      { t: 'Easy chiptunes', id: 'ZQrYJeaZIaI', by: 'boggo' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-ukug', genre: 'ukug', title: T('UK underground and jerk', 'UK underground a jerk'), mins: 18, demo: 'genre',
    intro: T('Bouncy jerk drums under dark, distorted melodies. The sound of the current UK scene.', 'Skákavé jerk bicie pod tmavými, skreslenými melódiami. Zvuk súčasnej UK scény.'),
    steps: [
      { t: T('Tempo about 145–160. Clap on 2 and 4 plus an extra clap before beat 3.', 'Tempo okolo 145–160. Clap na 2 a 4 a extra clap pred treťou dobou.') },
      { t: T('Short, punchy 808 that follows the kick.', 'Krátka, údernú 808, ktorá ide s kopákom.') },
      { t: T('Chop a sample with Slicex and replay the slices in a new order.', 'Rozstrihaj sample v Slicexe a slices zahraj v novom poradí.') },
      { t: T('Dark bell or pad lead, then distort and layer it.', 'Tmavý bell alebo pad lead, potom ho skresli a navrstvi.') },
      { t: T('Leave gaps: drop the drums for a bar before the hook.', 'Nechaj medzery: pred hookom na takt vyhoď bicie.') }
    ],
    tips: [T('Bounce comes from velocity: accents loud, ghosts quiet.', 'Groove robí velocity: akcenty nahlas, ghosty potichu.'), T('Lo-fi is fine. The vibe beats polish.', 'Lo-fi je v poriadku. Atmosféra je viac ako lesk.')],
    videos: [
      { t: 'UK underground beats (fakemink, EsDeeKid…)', id: '2mRAhXibzt8', by: 't0mc0mpt0n' },
      { t: 'Jerk UK underground beats from scratch', id: 'm9fVTMmb_xk', by: 'SlipperyHaze' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-hiphop', genre: 'hiphop', title: T('Hip-hop and boom bap', 'Hip-hop a boom bap'), mins: 16, demo: 'genre',
    intro: T('Swing, samples and a snare that cracks on 2 and 4. Around 85–95 BPM.', 'Swing, sample a snare, ktorý praská na 2 a 4. Okolo 85–95 BPM.'),
    steps: [
      { t: T('Tempo 90. Kick on 1 and a late kick before beat 3.', 'Tempo 90. Kopák na 1 a oneskorený kopák pred treťou dobou.') },
      { t: T('Turn up Swing in the Channel Rack (about 40–60 %).', 'Zvýš Swing v Channel Racku (asi 40–60 %).'), k: 'F6' },
      { t: T('Hats with a velocity curve: loud on beats, quiet between.', 'Hi-haty s velocity krivkou: nahlas na dobách, potichu medzi.') },
      { t: T('Chop a soul or jazz sample, or play warm keys.', 'Rozstrihaj soulový alebo jazzový sample, alebo zahraj teplé klávesy.') },
      { t: T('Humanize timing a little in the Piano roll.', 'V Piano rolle jemne humanizuj timing.') }
    ],
    tips: [T('Ghost snares at low velocity add groove.', 'Ghost snare s nízkou velocity pridajú groove.'), T('Filter the sample\'s low end so the kick has room.', 'Odfiltruj basy zo samplu, nech má kopák miesto.')],
    videos: [
      { t: 'Dark boom bap from scratch', id: 'UCA46BuoaZ0', by: 'Jay Cactus TV' },
      { t: 'Modern boom bap', id: 'coJDsEYi5rw', by: 'Dillon XO' }
    ],
    test: 'fl-t-zanre', exercise: 'fl-e-zaner'
  },
  {
    id: 'fl-vokal', title: T('Recording vocals', 'Nahrávanie vokálov'), mins: 15,
    intro: T('Set up the mic, arm a mixer track and record straight into the Playlist.', 'Nastav mikrofón, priprav stopu mixera a nahrávaj rovno do Playlistu.'),
    steps: [
      { t: T('Options › Audio settings: choose your interface or FL Studio ASIO.', 'Options › Audio settings: vyber zvukovku alebo FL Studio ASIO.'), k: 'F10' },
      { t: T('Set the buffer low (about 256 samples) to reduce latency.', 'Nastav buffer nízko (asi 256 vzoriek), nech je menšie oneskorenie.') },
      { t: T('In the Mixer pick a free track and select the mic as its input.', 'V Mixeri vyber voľnú stopu a nastav jej vstup na mikrofón.'), k: 'F9' },
      { t: T('Arm the track with its record button.', 'Priprav stopu tlačidlom nahrávania.') },
      { t: T('Press Record, choose Audio into the Playlist, then Play.', 'Stlač Record, vyber Audio do Playlistu a potom Play.'), k: 'R' },
      { t: T('Record several takes and keep the best parts.', 'Nahraj viac pokusov a nechaj najlepšie časti.') }
    ],
    tips: [T('Use headphones so the beat doesn\'t leak into the mic.', 'Používaj slúchadlá, nech beat neleze do mikrofónu.'), T('Peaks around -10 dB leave room for mixing.', 'Špičky okolo -10 dB nechajú miesto na mix.')],
    videos: [
      { t: 'Record vocals in FL Studio 2026', id: 'oK2zr3kLyF4', by: 'Key WAV' },
      { t: 'Complete beginner guide 2026', id: 'FF3_-xSeL38', by: 'MixedByLanur' },
      { t: 'Record vocals with FL Studio 26', id: 'SvuKX4aMyJo', by: 'All One Pro Studio' }
    ],
    test: 'fl-t-studio', exercise: 'fl-e-vokal'
  },
  {
    id: 'fl-nastavenia', title: T('Settings worth changing', 'Nastavenia, ktoré sa oplatí zmeniť'), mins: 10,
    intro: T('A few minutes in the settings saves hours later.', 'Pár minút v nastaveniach ušetrí neskôr hodiny.'),
    steps: [
      { t: T('Open the settings window.', 'Otvor okno nastavení.'), k: 'F10' },
      { t: T('Audio: pick an ASIO driver; low buffer for recording, higher for mixing.', 'Audio: vyber ASIO ovládač; nízky buffer na nahrávanie, vyšší na mix.') },
      { t: T('File: turn on auto-save backups.', 'File: zapni automatické zálohy.') },
      { t: T('General: turn on Auto zip empty channels and Auto name channels.', 'General: zapni Auto zip empty channels a Auto name channels.') },
      { t: T('Tools › Macros › Switch smart disable for all plugins to save CPU.', 'Tools › Macros › Switch smart disable for all plugins pre úsporu CPU.') },
      { t: T('Save versions as you go.', 'Priebežne ukladaj verzie.'), k: 'Ctrl + N|Cmd + N' }
    ],
    tips: [T('Crackles? Raise the buffer first.', 'Praská to? Najprv zvýš buffer.'), T('Set your MIDI keyboard once in MIDI settings.', 'MIDI klávesy nastav raz v MIDI settings.')],
    videos: [
      { t: 'Change these settings first', id: '1kC4LyHraSs', by: 'Larry Ohh' },
      { t: 'General settings explained', id: 'YlnPlVvGB2M', by: 'Scale Audio' },
      { t: '7 settings for better performance', id: 'Ilg6ibKjvpc', by: 'Techie Dialogue' }
    ],
    test: 'fl-t-studio', exercise: 'fl-e-vokal'
  },
  {
    id: 'fl-ikony', title: T('Toolbar icons', 'Ikony v hornej lište'), mins: 8, demo: 'toolbar',
    intro: T('What every button on the top bar does. Hover an icon in the demo.', 'Čo robí každé tlačidlo v hornej lište. Prejdi myšou po ikonách v demu.'),
    tools: [
      ['?', 'Hint bar', '', T('Shows what the control under the mouse does. Read it when unsure.', 'Ukáže, čo robí ovládač pod myšou. Pozri sem, keď si neistý.')],
      ['PAT', 'Pattern / Song', 'L', T('Play only the current pattern, or the whole Playlist.', 'Prehrá iba aktuálny pattern, alebo celý Playlist.')],
      ['▶', 'Play / pause', 'Space', T('Starts and pauses playback.', 'Spustí a pozastaví prehrávanie.')],
      ['■', 'Stop', '', T('Stops and returns to the start.', 'Zastaví a vráti sa na začiatok.')],
      ['●', 'Record', 'R', T('Opens recording options: audio, notes or automation.', 'Otvorí možnosti nahrávania: audio, noty alebo automatizáciu.')],
      ['BPM', 'Tempo', '', T('Drag or double-click to set the tempo.', 'Ťahaj alebo dvojklikni a nastav tempo.')],
      ['#', 'Pattern selector', 'F4', T('Choose or create the pattern you are editing.', 'Vyber alebo vytvor pattern, ktorý upravuješ.')],
      ['⌗', 'Snap', '', T('Global grid for the Playlist and Piano roll.', 'Globálna mriežka pre Playlist a Piano roll.')],
      ['♩', 'Metronome', 'Ctrl + M', T('Click track while recording or playing.', 'Klikanie pri nahrávaní alebo prehrávaní.')],
      ['⏳', 'Wait for input', '', T('Recording starts when you play the first note.', 'Nahrávanie začne, keď zahráš prvý tón.')],
      ['3·2·1', 'Countdown', '', T('A count-in before recording starts.', 'Odpočítanie pred začiatkom nahrávania.')],
      ['ST', 'Step edit', '', T('Enter notes one step at a time with a MIDI keyboard.', 'Zadávaj noty po krokoch cez MIDI klávesy.')],
      ['⌨', 'Typing keyboard to piano', 'Ctrl + T', T('Play notes with your computer keyboard.', 'Hraj noty na klávesnici počítača.')],
      ['CPU', 'CPU and memory', '', T('If it is high, raise the buffer or freeze tracks.', 'Ak je vysoké, zvýš buffer alebo zmrazuj stopy.')],
      ['F5', 'Playlist', 'F5', T('The song timeline.', 'Časová os skladby.')],
      ['F6', 'Channel Rack', 'F6', T('Instruments and the step sequencer.', 'Nástroje a step sequencer.')],
      ['F7', 'Piano roll', 'F7', T('Melodies, chords and velocities.', 'Melódie, akordy a velocity.')],
      ['F9', 'Mixer', 'F9', T('Levels, effects and routing.', 'Hlasitosť, efekty a smerovanie.')],
      ['⌕', 'Browser', 'Alt + F8', T('Samples, presets and plugins.', 'Vzorky, presety a pluginy.')]
    ],
    steps: [
      { t: T('Hover each toolbar button and read the hint bar.', 'Prejdi myšou po tlačidlách a čítaj hint bar.') },
      { t: T('Switch Pattern / Song mode.', 'Prepni Pattern / Song mód.'), k: 'L' },
      { t: T('Turn on the metronome.', 'Zapni metronóm.'), k: 'Ctrl + M|Cmd + M' },
      { t: T('Open the Browser.', 'Otvor Browser.'), k: 'Alt + F8|Opt + F8' }
    ],
    tips: [T('Right-click most buttons for extra options.', 'Na väčšinu tlačidiel sa dá kliknúť pravým pre ďalšie možnosti.'), T('You can rearrange the toolbar to fit your workflow.', 'Lištu si môžeš preusporiadať podľa seba.')],
    videos: [
      { t: 'Toolbar organization and key buttons', id: 'rVUgK4hJcSQ', by: 'Scale Audio' },
      { t: 'FL Studio for beginners (2026)', id: 'By3Io7wI8KE', by: 'Brandon Buhr' }
    ],
    test: 'fl-t-studio', exercise: 'fl-e-vokal'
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
  },
  {
    id: 'fl-t-zanre', title: T('Genres and drum patterns', 'Žánre a bicie patterny'), lesson: 'fl-cloud',
    questions: [
      { type: 'choice', q: T('Where does the snare usually sit in cloud rap at 150 BPM?', 'Kde zvyčajne je snare v cloud rape pri 150 BPM?'), opts: [T('On every beat', 'Na každej dobe'), T('Only on beat 3 (half time)', 'Iba na tretej dobe (polovičný čas)'), T('On every 16th', 'Na každej šestnástine'), T('Nowhere', 'Nikde')], a: 1, why: T('Half time makes a fast tempo feel slow and floaty.', 'Polovičný čas spraví z rýchleho tempa pomalý, plávajúci pocit.') },
      { type: 'choice', q: T('Which kick pattern is typical for electroclash?', 'Ktorý pattern kopáka je typický pre electroclash?'), opts: [T('Four on the floor', 'Four on the floor'), T('One kick per bar', 'Jeden kopák na takt'), T('Only triplets', 'Iba trioly'), T('No kick', 'Žiadny kopák')], a: 0, why: T('A drum-machine kick on every beat, around 120–130 BPM.', 'Kopák z automatu na každú dobu, okolo 120–130 BPM.') },
      { type: 'choice', q: T('Which waves make a classic chiptune sound?', 'Ktoré vlny tvoria klasický chiptune zvuk?'), opts: [T('Square, triangle and noise', 'Square, triangle a šum'), T('Recorded strings', 'Nahrané sláčiky'), T('Piano samples', 'Vzorky klavíra'), T('Vinyl crackle', 'Praskanie platne')], a: 0, why: T('Old consoles had only a few simple wave channels.', 'Staré konzoly mali iba pár jednoduchých vlnových kanálov.') },
      { type: 'choice', q: T('What gives UK underground jerk drums their bounce?', 'Čo dáva jerk bicím v UK undergrounde ich skákavosť?'), opts: [T('Extra claps and strong velocity accents', 'Extra clapy a silné velocity akcenty'), T('Only one hi-hat', 'Iba jeden hi-hat'), T('Very slow tempo', 'Veľmi pomalé tempo'), T('No kick at all', 'Žiadny kopák')], a: 0, why: T('Accents loud, ghosts quiet, and an extra clap pushing into the next beat.', 'Akcenty nahlas, ghosty potichu a extra clap tlačiaci do ďalšej doby.') },
      { type: 'choice', q: T('What is a velocity curve?', 'Čo je velocity krivka?'), opts: [T('How hard each note hits', 'Ako silno udrie každá nota'), T('The song tempo', 'Tempo skladby'), T('The pan position', 'Pozícia v stereu'), T('The file format', 'Formát súboru')], a: 0, why: T('Changing velocity across steps makes a pattern groove.', 'Meniaca sa velocity medzi krokmi dáva patternu groove.') },
      { type: 'choice', q: T('Which tempo fits boom bap best?', 'Ktoré tempo najviac sedí k boom bapu?'), opts: ['60', '90', '128', '170'], a: 1, why: T('About 85–95 BPM with swing.', 'Okolo 85–95 BPM so swingom.') },
      { type: 'choice', q: T('Which plugin is a quick way to distort an 808 in FL?', 'Ktorým pluginom rýchlo skreslíš 808 vo FL?'), opts: ['Fruity Fast Dist', 'Fruity Limiter', 'Edison', 'Fruity Balance'], a: 0, why: T('Fast Dist or Distructor add grit; rage beats lean on it.', 'Fast Dist alebo Distructor pridajú špinu; rage beaty na tom stoja.') },
      { type: 'choice', q: T('Hi-hat triplet rolls: which snap do you set in the Piano roll?', 'Triolové rolky hi-hatov: aký snap nastavíš v Piano rolle?'), opts: ['1/6 step', '1 bar', '1 beat', 'None'], a: 0, why: T('1/6 step gives triplets inside a 16th grid.', '1/6 kroku dá trioly v mriežke šestnástin.') },
      { type: 'order', q: T('Order a rage beat.', 'Zoraď rage beat.'), items: [T('Set tempo 160', 'Nastav tempo 160'), T('808 and snare on 3', '808 a snare na 3'), T('Distort the 808', 'Skresli 808'), T('Supersaw lead', 'Supersaw lead'), T('Hat rolls', 'Rolky hi-hatov')], why: T('Groove first, then colour.', 'Najprv groove, potom farba.') }
    ]
  },
  {
    id: 'fl-t-studio', title: T('Vocals, settings and toolbar', 'Vokály, nastavenia a lišta'), lesson: 'fl-vokal',
    questions: [
      { type: 'keys', q: T('Press the key that opens the settings.', 'Stlač kláves, ktorý otvorí nastavenia.'), w: 'F10', m: 'F10', why: T('F10 opens the settings window.', 'F10 otvorí okno nastavení.') },
      { type: 'choice', q: T('Your recording has delay (latency). What do you change?', 'Nahrávka má oneskorenie (latenciu). Čo zmeníš?'), opts: [T('Lower the buffer size', 'Znížiš buffer'), T('Raise the tempo', 'Zvýšiš tempo'), T('Turn off the Mixer', 'Vypneš Mixer'), T('Export to MP3', 'Exportuješ MP3')], a: 0, why: T('A smaller buffer means less delay but more CPU.', 'Menší buffer znamená menšie oneskorenie, ale viac CPU.') },
      { type: 'choice', q: T('Where do you choose the microphone input?', 'Kde vyberieš vstup mikrofónu?'), opts: [T('On a Mixer track', 'Na stope Mixera'), T('In the Piano roll', 'V Piano rolle'), T('In the Browser', 'V Browseri'), T('In Song info', 'V Song info')], a: 0, why: T('Each mixer track has an input selector.', 'Každá stopa mixera má výber vstupu.') },
      { type: 'keys', q: T('Press the key that starts recording.', 'Stlač kláves, ktorý spustí nahrávanie.'), w: 'R', m: 'R', why: T('R toggles recording; then press Play.', 'R zapne nahrávanie; potom stlač Play.') },
      { type: 'choice', q: T('Why record with headphones?', 'Prečo nahrávať so slúchadlami?'), opts: [T('So the beat doesn\'t leak into the mic', 'Aby beat neliezol do mikrofónu'), T('It is louder', 'Je to hlasnejšie'), T('FL needs it', 'FL to vyžaduje'), T('For the metronome only', 'Iba kvôli metronómu')], a: 0, why: T('Speakers bleed into the vocal take.', 'Reproduktory prenikajú do vokálu.') },
      { type: 'choice', q: T('What does the hint bar show?', 'Čo ukazuje hint bar?'), opts: [T('What the control under the mouse does', 'Čo robí ovládač pod myšou'), T('CPU load', 'Záťaž CPU'), T('The tempo', 'Tempo'), T('Your files', 'Tvoje súbory')], a: 0, why: T('Read it whenever you are unsure.', 'Pozri sa naň vždy, keď si neistý.') },
      { type: 'choice', q: T('Wait for input to start recording does what?', 'Čo robí Wait for input to start recording?'), opts: [T('Starts recording on your first note', 'Začne nahrávať pri prvej note'), T('Waits 10 seconds', 'Počká 10 sekúnd'), T('Records silence', 'Nahrá ticho'), T('Exports the song', 'Exportuje skladbu')], a: 0, why: T('No dead air at the start of the take.', 'Žiadne prázdne miesto na začiatku nahrávky.') },
      { type: 'keys', q: T('Press the shortcut that opens the Browser.', 'Stlač skratku, ktorá otvorí Browser.'), w: 'Alt + F8', m: 'Opt + F8', why: T('Alt + F8 shows or hides the Browser.', 'Alt + F8 ukáže alebo skryje Browser.') },
      { type: 'choice', q: T('The audio crackles while mixing. First fix?', 'Pri mixovaní zvuk praská. Prvá oprava?'), opts: [T('Raise the buffer', 'Zvýš buffer'), T('Lower the tempo', 'Zníž tempo'), T('Delete the 808', 'Zmaž 808'), T('Turn off snap', 'Vypni snap')], a: 0, why: T('A bigger buffer gives the CPU more time.', 'Väčší buffer dá procesoru viac času.') }
    ]
  }
];

export const exercises = [
  {
    id: 'fl-e-beat', title: T('Four-bar beat', 'Beat na štyri takty'), mins: 20, lesson: 'fl-beat', upload: 'audio', target: { bars: 4 }, techniques: ['Channel Rack', 'Kick', 'Hi-hat'],
    brief: T('Make a beat with kick, clap and hi-hat. Export it (Ctrl + R, WAV) and upload the file.', 'Sprav beat s kopákom, clapom a hi-hatom. Exportuj ho (Ctrl + R, WAV) a nahraj súbor.'),
    hints: [T('Kick on 1, 5, 9, 13 is a safe start.', 'Kopák na 1, 5, 9, 13 je istý začiatok.'), T('Try one extra kick just before step 13.', 'Skús jeden kopák navyše tesne pred krokom 13.')],
    checklist: [T('Kick, clap, hi-hat', 'Kopák, clap, hi-hat'), T('Steady tempo', 'Stabilné tempo'), T('One variation', 'Jedna variácia'), T('Not clipping', 'Bez skreslenia'), T('Track uploaded', 'Nahraná skladba')]
  },
  {
    id: 'fl-e-melodia', title: T('Eight-bar melody', 'Melódia na osem taktov'), mins: 25, lesson: 'fl-melodia', upload: 'audio', target: { bars: 8 }, techniques: ['Piano roll', 'Quantize'],
    brief: T('Write an 8-bar melody in one scale. Export it with a simple beat under it and upload the file.', 'Napíš 8-taktovú melódiu v jednej stupnici. Exportuj ju s jednoduchým beatom pod ňou a nahraj súbor.'),
    hints: [T('Repeat a 2-bar idea and change its ending.', 'Opakuj 2-taktový motív a zmeň mu koniec.'), T('Quantize with Alt + Q.', 'Kvantizuj cez Alt + Q.')],
    checklist: [T('8 bars', '8 taktov'), T('One scale', 'Jedna stupnica'), T('A repeating idea', 'Opakujúci sa motív'), T('Notes on the grid', 'Noty na mriežke'), T('Track uploaded', 'Nahraná skladba')]
  },
  {
    id: 'fl-e-song', title: T('Short song', 'Krátka skladba'), mins: 40, lesson: 'fl-playlist', upload: 'audio', target: { bars: 32 }, techniques: ['Playlist', 'Mixer', 'Export'],
    brief: T('Arrange intro, main part and ending (about 32 bars). Export the song and upload it.', 'Poskladaj úvod, hlavnú časť a koniec (asi 32 taktov). Exportuj skladbu a nahraj ju.'),
    hints: [T('Start with fewer instruments and add more.', 'Začni s menej nástrojmi a pridávaj.'), T('Export the MP3 with Ctrl + Shift + R.', 'MP3 exportuj cez Ctrl + Shift + R.')],
    checklist: [T('Intro, main, ending', 'Úvod, hlavná časť, koniec'), T('About 32 bars', 'Asi 32 taktov'), T('Named patterns', 'Pomenované patterny'), T('Master below 0 dB', 'Master pod 0 dB'), T('Track uploaded', 'Nahraná skladba')]
  },
  {
    id: 'fl-e-zaner', title: T('Beat in your genre', 'Beat v tvojom žánri'), mins: 30, lesson: 'fl-cloud', upload: 'audio', target: { bars: 8 }, techniques: ['Channel Rack', 'Velocity', '808'],
    brief: T('Pick cloud rap, rage, electroclash, chiptune or UK underground and make an 8-bar loop. Export the loop and upload it.', 'Vyber cloud rap, rage, electroclash, chiptune alebo UK underground a sprav 8-taktový loop. Exportuj loop a nahraj ho.'),
    hints: [T('Start from the pattern in the lesson demo.', 'Začni od patternu v demu lekcie.'), T('Draw a velocity curve on the hi-hats.', 'Nakresli velocity krivku na hi-haty.')],
    checklist: [T('Right tempo for the genre', 'Správne tempo pre žáner'), T('Velocity curve on hats', 'Velocity krivka na hi-hatoch'), T('808 or bass in key', '808 alebo basa v tónine'), T('One genre "spice"', 'Jedno „korenie“ žánru'), T('Track uploaded', 'Nahraná skladba')]
  },
  {
    id: 'fl-e-vokal', title: T('Record a verse', 'Nahraj sloku'), mins: 25, lesson: 'fl-vokal', upload: 'audio', target: { bars: 8 }, techniques: ['Audio settings', 'Mixer input', 'Record'],
    brief: T('Record 8 bars of vocals over a beat. Export vocals and beat together and upload the file.', 'Nahraj 8 taktov vokálu na beat. Exportuj vokál aj beat spolu a nahraj súbor.'),
    hints: [T('Low buffer while recording.', 'Pri nahrávaní nízky buffer.'), T('Keep peaks around -10 dB.', 'Špičky drž okolo -10 dB.')],
    checklist: [T('Mic set as mixer input', 'Mikrofón ako vstup mixera'), T('No clipping', 'Bez prebudenia'), T('Audio clip in the Playlist', 'Audio klip v Playliste'), T('Best take kept', 'Ponechaný najlepší pokus'), T('Track uploaded', 'Nahraná skladba')]
  }
];

export const challenges = [
  { t: T('Genre swap', 'Výmena žánru'), d: T('Turn your cloud rap loop into electroclash in 10 minutes.', 'Prerob cloud rap loop na electroclash za 10 minút.'), mins: 10, lesson: 'fl-electroclash' },
  { t: T('Velocity only', 'Iba velocity'), d: T('Make a flat hi-hat line groove by changing only velocities.', 'Rozhýb rovnú linku hi-hatov iba zmenou velocity.'), mins: 5, lesson: 'fl-ukug' },
  { t: T('Beat in 5 minutes', 'Beat za 5 minút'), d: T('Kick, clap, hi-hat. Stop the clock at 5.', 'Kopák, clap, hi-hat. Stopni čas na 5.'), mins: 5, lesson: 'fl-beat' },
  { t: T('Three-note melody', 'Melódia z troch tónov'), d: T('Make 4 bars using only three notes.', 'Sprav 4 takty iba z troch tónov.'), mins: 10, lesson: 'fl-melodia' },
  { t: T('Shortcut sprint', 'Šprint skratiek'), d: T('Pass the shortcut quiz without a mistake.', 'Prejdi kvíz skratiek bez chyby.'), mins: 5, test: 'keys-fl' },
  { t: T('Drop!', 'Drop!'), d: T('Remove the kick for 4 bars, then bring it back.', 'Na 4 takty vyhoď kopák a potom ho vráť.'), mins: 15, lesson: 'fl-playlist' },
  { t: T('Quiet mix', 'Tichý mix'), d: T('Balance a beat without touching the master.', 'Vyváž beat bez dotyku mastera.'), mins: 10, lesson: 'fl-mix' }
];

// second wave: new lessons and goal tags (see fl-more.js)
lessons.push(...more.lessons); shortcuts.push(...more.shortcuts); tests.push(...more.tests);
exercises.push(...more.exercises); challenges.push(...more.challenges);
for (const x of [...lessons, ...tests, ...exercises]) if (!x.goals && more.TAGS[x.id]) x.goals = more.TAGS[x.id];

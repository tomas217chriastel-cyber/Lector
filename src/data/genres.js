// Genre drum patterns for the FL Studio genre lessons.
// Each row is one Channel Rack channel: `s` = sound, `v` = velocity per step (0 = off, like FL's
// velocity graph), `p` = pitch per step in semitones for tonal rows, `r` = ratchets (step: hits) for rolls.
const T = (en, sk) => ({ en, sk });
const V = (str) => str.split(' ').map((x) => (x === '.' ? 0 : Number(x) / 9)); // '9 . 5 .' -> velocities 1, 0, .56, 0

export const GENRES = [
  {
    id: 'cloud', name: 'Cloud rap', bpm: 150, swing: 0.06, root: 6, fx: { drive: 0.15, space: 0.5 },
    artists: 'bronclair · Yung Lean · Bladee',
    spice: T('Dreamy plugg keys, a sliding 808 that carries the melody, half-time snare and soft hats that roll quietly into the next bar.',
      'Snové plugg klávesy, kĺzavá 808 nesie melódiu, snare v polovičnom čase a jemné hi-haty, ktoré sa potichu rolujú do ďalšieho taktu.'),
    rows: [
      { n: '808', s: '808', v: V('9 . . . . . . 6 . . 8 . . . . .'), p: [0, 0, 0, 0, 0, 0, 0, -2, 0, 0, 3, 0, 0, 0, 0, 0] },
      { n: 'Snare', s: 'snare', v: V('. . . . . . . . 9 . . . . . . 3') },
      { n: 'Hi-hat', s: 'hat', v: V('6 . 3 . 6 . 3 . 6 . 3 . 5 . 4 6'), r: { 14: 2, 15: 3 } },
      { n: 'Plugg keys', s: 'pluck', v: V('7 . . 5 . . 6 . . . 5 . 7 . . .'), p: [12, 0, 0, 19, 0, 0, 15, 0, 0, 0, 22, 0, 17, 0, 0, 0] },
      { n: 'Pad', s: 'pad', v: V('5 . . . . . . . . . . . . . . .'), p: [0] }
    ]
  },
  {
    id: 'rage', name: 'Rage / digicore', bpm: 160, swing: 0, root: 1, fx: { drive: 0.7, space: 0.25 },
    artists: 'slayr · Playboi Carti · Yeat',
    spice: T('Distorted 808 on almost every kick, a bright detuned supersaw lead with a video-game feel and fast hi-hat triplet rolls.',
      'Skreslená 808 takmer pri každom kopáku, jasný rozladený supersaw lead s pocitom videohry a rýchle triolové rolky hi-hatov.'),
    rows: [
      { n: '808', s: '808', v: V('9 . . 8 . . 9 . . . 9 . . 7 . .'), p: [0, 0, 0, 0, 0, 0, -2, 0, 0, 0, 0, 0, 0, 3, 0, 0] },
      { n: 'Snare', s: 'snare', v: V('. . . . . . . . 9 . . . . . . .') },
      { n: 'Clap', s: 'clap', v: V('. . . . . . . . 8 . . . . . . 4') },
      { n: 'Hi-hat', s: 'hat', v: V('7 . 7 . 7 . 6 6 7 . 7 . 7 . 6 6'), r: { 6: 3, 14: 3 } },
      { n: 'Supersaw', s: 'saw', v: V('9 . 6 . 8 . . 7 9 . 6 . 8 . 7 .'), p: [12, 0, 15, 0, 19, 0, 0, 17, 12, 0, 15, 0, 22, 0, 19, 0] }
    ]
  },
  {
    id: 'electroclash', name: 'Electroclash', bpm: 124, swing: 0, root: 4, fx: { drive: 0.45, space: 0.2 },
    artists: 'The Dare · Uffie · Boys Noize',
    spice: T('Four-on-the-floor drum machine kick, a dirty saw bass bouncing between octaves on every 16th and a cowbell that keeps it cheeky.',
      'Kopák z bicieho automatu na každú dobu, špinavá saw basa skáče medzi oktávami na každej šestnástine a cowbell to drží drzé.'),
    rows: [
      { n: 'Kick', s: 'kick', v: V('9 . . . 9 . . . 9 . . . 9 . . .') },
      { n: 'Clap', s: 'clap', v: V('. . . . 9 . . . . . . . 9 . . .') },
      { n: 'Hi-hat', s: 'hat', v: V('3 . 8 3 3 . 8 3 3 . 8 3 3 . 8 5') },
      { n: 'Cowbell', s: 'bell', v: V('. . . 6 . . . . . . . 6 . . 4 .') },
      { n: 'Saw bass', s: 'bass', v: V('9 6 9 6 9 6 9 6 9 6 9 6 9 6 9 6'), p: [0, 12, 0, 12, 0, 12, 0, 12, 3, 15, 3, 15, -2, 10, -2, 10] }
    ]
  },
  {
    id: 'chiptune', name: 'Chiptune', bpm: 150, swing: 0, root: 0, fx: { drive: 0.1, crush: 1, space: 0.1 },
    artists: 'Anamanaguchi · slayr (video-game side)',
    spice: T('Everything from simple waves: a pitch-dropping square kick, noise snare, a 16th-note arpeggio and a triangle bass like an old console.',
      'Všetko z jednoduchých vĺn: štvorcový kopák s padajúcou výškou, šumový snare, arpeggio na šestnástiny a triangle basa ako stará konzola.'),
    rows: [
      { n: 'Chip kick', s: 'chipkick', v: V('9 . . . . . 7 . 9 . 7 . . . . .') },
      { n: 'Noise snare', s: 'noise', v: V('. . . . 9 . . . . . . . 9 . . 5') },
      { n: 'Noise hat', s: 'tick', v: V('6 3 5 3 6 3 5 3 6 3 5 3 6 3 5 3') },
      { n: 'Arp', s: 'square', v: V('9 6 7 6 9 6 7 6 9 6 7 6 9 6 7 6'), p: [24, 28, 31, 36, 24, 28, 31, 36, 21, 24, 28, 33, 23, 26, 31, 35] },
      { n: 'Triangle bass', s: 'tri', v: V('9 . 7 . 9 . 7 . 9 . 7 . 9 . 7 .'), p: [0, 0, 12, 0, 0, 0, 12, 0, -3, 0, 9, 0, -1, 0, 11, 0] }
    ]
  },
  {
    id: 'ukug', name: 'UK underground (jerk)', bpm: 150, swing: 0.04, root: 6, fx: { drive: 0.55, space: 0.35 },
    artists: 'fakemink · EsDeeKid · halfadedd',
    spice: T('Bouncy jerk drums with an extra clap that pushes the groove, a short punchy distorted 808 and a dark, layered bell lead on top.',
      'Skákavé jerk bicie s extra clapom, ktorý tlačí groove, krátka údernú skreslená 808 a navrchu tmavý vrstvený bell lead.'),
    rows: [
      { n: 'Kick', s: 'kick', v: V('9 . . 7 . . 8 . . . 9 8 . . . .') },
      { n: '808', s: '808s', v: V('9 . . 7 . . 8 . . . 9 8 . . . .'), p: [0, 0, 0, 0, 0, 0, 3, 0, 0, 0, -2, 0, 0, 0, 0, 0] },
      { n: 'Clap', s: 'clap', v: V('. . . . 9 . . 5 . . . . 9 . . 6') },
      { n: 'Hi-hat', s: 'hat', v: V('8 . 4 . 8 . 4 . 8 . 4 . 8 . 4 .') },
      { n: 'Bell lead', s: 'bell2', v: V('8 . . . 6 . . 7 . . 8 . . . 5 .'), p: [24, 0, 0, 0, 27, 0, 0, 22, 0, 0, 24, 0, 0, 0, 19, 0] }
    ]
  },
  {
    id: 'hiphop', name: 'Hip-hop (boom bap)', bpm: 90, swing: 0.18, root: 9, fx: { drive: 0.2, space: 0.3 },
    artists: 'J Dilla · Madlib · Alchemist',
    spice: T('Heavy swing, a kick that drags behind the beat, a cracking snare on 2 and 4, ghost notes and warm Rhodes-style chords.',
      'Silný swing, kopák ťahajúci sa za dobou, praskavý snare na 2 a 4, ghost noty a teplé akordy v štýle Rhodes.'),
    rows: [
      { n: 'Kick', s: 'kick', v: V('9 . . . . . . 6 . . 8 . . . . .') },
      { n: 'Snare', s: 'snare', v: V('. . . . 9 . . . . . . . 9 . . 3') },
      { n: 'Hi-hat', s: 'hat', v: V('8 3 5 3 8 3 5 3 8 3 5 3 8 3 5 4') },
      { n: 'Rhodes', s: 'keys', v: V('6 . . . . . . 5 . . . . . . . .'), p: [12, 0, 0, 0, 0, 0, 0, 10, 0, 0, 0, 0, 0, 0, 0, 0] }
    ]
  }
];

// Velocity curves you can stamp onto a row (the same idea as drawing in FL's velocity graph).
export const CURVES = [
  { id: 'flat', n: T('Flat', 'Rovno'), f: () => 0.78 },
  { id: 'up', n: T('Ramp up', 'Rast'), f: (i) => 0.3 + 0.7 * (i / 15) },
  { id: 'down', n: T('Ramp down', 'Pokles'), f: (i) => 1 - 0.7 * (i / 15) },
  { id: 'accent', n: T('Accent', 'Akcent'), f: (i) => (i % 4 === 0 ? 1 : i % 2 === 0 ? 0.6 : 0.35) },
  { id: 'wave', n: T('Wave', 'Vlna'), f: (i) => 0.6 + 0.35 * Math.sin((i / 16) * Math.PI * 2) },
  { id: 'human', n: T('Humanize', 'Humanizovať'), f: (i, v) => Math.min(1, Math.max(0.2, v + (Math.random() - 0.5) * 0.25)) }
];

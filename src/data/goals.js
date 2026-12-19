// What a learner wants to make in each program. Lessons, tests, exercises and
// challenges carry `goals: [...]`; items without goals are basics for everyone.
const T = (en, sk) => ({ en, sk });

export const GOALS = {
  ae: [
    { id: 'mg', icon: '◐', t: T('Motion graphics & UI', 'Motion grafika a UI'), d: T('Shapes, logos, app and UI motion, explainers', 'Tvary, logá, animácia aplikácií a UI, explainery') },
    { id: 'kt', icon: 'Aa', t: T('Kinetic typography', 'Kinetická typografia'), d: T('Text animation, lyric videos, titles', 'Animácia textu, lyric videá, titulky') },
    { id: 'fbf', icon: '✎', t: T('Frame by frame & 2D', 'Snímka po snímke a 2D'), d: T('Hand-drawn look, character rigs, cel animation', 'Ručne kreslený štýl, rigy postáv, cel animácia') },
    { id: 'vfx', icon: '✦', t: T('VFX & compositing', 'VFX a kompozícia'), d: T('Tracking, keying, roto, 3D camera, particles', 'Tracking, kľúčovanie, roto, 3D kamera, častice') }
  ],
  pr: [
    { id: 'social', icon: '▯', t: T('Short-form & social', 'Krátke videá a sociálne siete'), d: T('Reels, TikTok, Shorts: vertical, fast, captioned', 'Reels, TikTok, Shorts: na výšku, rýchlo, s titulkami') },
    { id: 'yt', icon: '▶', t: T('YouTube & vlogs', 'YouTube a vlogy'), d: T('Talking heads, B-roll, pacing, thumbnails', 'Rozprávanie do kamery, B-roll, tempo, náhľady') },
    { id: 'film', icon: '◎', t: T('Film & colour', 'Film a farba'), d: T('Storytelling cuts, colour grading, sound design', 'Rozprávačský strih, color grading, zvuk') },
    { id: 'music', icon: '♫', t: T('Music videos & edits', 'Hudobné klipy a edity'), d: T('Cutting on the beat, speed ramps, transitions', 'Strih do rytmu, speed rampy, prechody') }
  ],
  fl: [
    { id: 'beats', icon: '▦', t: T('Hip-hop & trap beats', 'Hip-hop a trap beaty'), d: T('808s, hi-hat rolls, sampling, loops', '808, hi-hat rolls, samplovanie, slučky') },
    { id: 'edm', icon: '∿', t: T('Electronic & house', 'Elektronika a house'), d: T('Four-on-the-floor, drops, builds, sidechain', 'Rovný kopák, dropy, buildy, sidechain') },
    { id: 'mix', icon: '≡', t: T('Mixing & mastering', 'Mix a mastering'), d: T('EQ, compression, loudness, release-ready', 'EQ, kompresia, hlasitosť, pripravené na vydanie') },
    { id: 'sound', icon: '◇', t: T('Sound design & synths', 'Sound design a syntézy'), d: T('Synths, presets from scratch, FX, foley', 'Syntézy, vlastné zvuky, efekty, foley') }
  ]
};

export const goalOf = (app, id) => (GOALS[app] || []).find((g) => g.id === id);

// basics (no goals) and items matching a chosen goal come first, in their original order
export function forGoals(list, goalsByApp) {
  const mine = (x) => (goalsByApp[x._app] || []);
  const fits = (x) => !x.goals || !x.goals.length || x.goals.some((g) => mine(x).includes(g));
  const any = Object.values(goalsByApp).some((g) => g && g.length);
  if (!any) return { top: list, rest: [] };
  return { top: list.filter(fits), rest: list.filter((x) => !fits(x)) };
}

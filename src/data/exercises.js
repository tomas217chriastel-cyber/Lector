export const EXERCISES = [
  {
    id: 'e-lopta', level: 1, title: 'Skákajúca lopta', mins: 30, lesson: 'keyframy',
    techniques: ['Keyframy', 'Easy Ease', 'Squash a stretch'],
    brief: 'Lopta trikrát dopadne na zem a každý skok je nižší. Pri dopade sa stlačí (squash), vo vzduchu sa mierne natiahne (stretch). Kompozícia 1920 × 1080, 25 fps, 4 sekundy.',
    hints: [
      'Najprv animuj iba výšku (Position Y). Pri dopade daj lineárny keyframe, na vrchole Easy Ease.',
      'Squash: na snímke dopadu Scale napr. 120 / 80 %, o 2 snímky neskôr späť 100 / 100 %.',
      'Anchor point daj na spodok lopty, nech sa stláča k zemi.'
    ],
    checklist: ['Kompozícia 1920 × 1080, 25 fps', 'Tri skoky, každý nižší', 'Mäkké vrcholy (Easy Ease)', 'Squash pri dopade', 'Export do .mp4 (H.264)']
  },
  {
    id: 'e-logo', level: 1, title: 'Logo sa objaví', mins: 20, lesson: 'vrstvy',
    techniques: ['Opacity', 'Scale', 'Easy Ease'],
    brief: 'Vytvor jednoduché logo (tvar a text) a nechaj ho elegantne naskočiť: z 0 % priehľadnosti a 80 % veľkosti na 100 % za 1 sekundu. Na konci nech logo ostane 2 sekundy stáť.',
    hints: [
      'Použi T (Opacity) a S (Scale). Keyframy daj na rovnaké miesta.',
      'Na oba keyframy pridaj Easy Ease (F9) a v Graph Editore sprav výraznejší koniec.',
      'Tvar a text môžeš zoskupiť cez parenting alebo pre-compose.'
    ],
    checklist: ['Logo je v strede a čitateľné', 'Plynulý nástup bez trhania', 'Opacity aj Scale animované', 'Logo na konci chvíľu stojí', 'Export do .mp4 (H.264)']
  },
  {
    id: 'e-pisaci', level: 1, title: 'Písací stroj', mins: 25, lesson: 'text',
    techniques: ['Text', 'Typewriter preset', 'Text Animator'],
    brief: 'Napíš vetu „Učím sa After Effects“ efektom písacieho stroja. Pridaj blikajúci kurzor na konci textu. Dĺžka 5 sekúnd.',
    hints: [
      'Preset Typewriter nájdeš v Effects & Presets.',
      'Kurzor je samostatná textová vrstva „|“, blikanie spravíš keyframami Opacity alebo Hold keyframami.',
      'Zladenie rýchlosti: posuň druhý keyframe Range Selectora.'
    ],
    checklist: ['Text sa píše písmeno po písmene', 'Rovnomerné tempo písania', 'Blikajúci kurzor', 'Čitateľné písmo a dobrý kontrast', 'Export do .mp4 (H.264)']
  },
  {
    id: 'e-strih', level: 1, title: 'Prvý strih v Premiere', mins: 30, lesson: 'premiere',
    techniques: ['Razor', 'Strih na rytmus', 'Dynamic Link'],
    brief: 'Zostrihaj 3 až 5 záberov do 12 až 15 sekúnd. Strihaj na rytmus hudby a do jedného záberu vlož titulok z After Effects cez Dynamic Link. 1920 × 1080, 25 fps.',
    hints: [
      'Najprv polož hudbu, potom pridávaj zábery a strihaj Razorom (C) na údery.',
      'Na klipe, kde chceš titulok, použi Replace With After Effects Composition.',
      'Export: Ctrl + M (Mac: Cmd + M), H.264, Match Source.'
    ],
    checklist: ['Dĺžka 12 až 15 sekúnd', 'Aspoň 3 zábery', 'Strihy sedia na rytmus', 'Titulok z After Effects', 'Export 1920 × 1080, 25 fps, H.264']
  },
  { id: 'e-maska', level: 2, title: 'Text odhalený maskou', mins: 30, locked: true, techniques: ['Masky', 'Track Matte'] },
  { id: 'e-trim', level: 2, title: 'Čiara, ktorá sa kreslí', mins: 25, locked: true, techniques: ['Shape layers', 'Trim Paths'] },
  { id: 'e-roto', level: 3, title: 'Text za postavou', mins: 45, locked: true, techniques: ['Roto Brush', 'Vrstvy'] },
  { id: 'e-crystal', level: 4, title: 'Crystal Valley: kinematická scéna', mins: 90, locked: true, techniques: ['3D vrstvy', 'Kamera', 'Hĺbka ostrosti', 'Particles'] }
];

export const exerciseById = (id) => EXERCISES.find((e) => e.id === id);

// Daily challenges rotate by date; each is small (5–15 min).
export const CHALLENGES = [
  { t: 'Animuj 3 slová v rytme', d: 'Tri slová, každé nastúpi na iný úder. Max 3 sekundy.', mins: 10, lesson: 'text' },
  { t: 'Logo za 10 minút', d: 'Kruh a text, Opacity + Scale, Easy Ease. Stopni si čas.', mins: 10, lesson: 'vrstvy' },
  { t: 'Kyvadlo', d: 'Obdĺžnik sa kýve zo strany na stranu. Anchor point hore, Rotation, Easy Ease.', mins: 10, lesson: 'vrstvy' },
  { t: 'Najostrejšia krivka', d: 'Štvorec preletí cez obraz za 1 s. V Graph Editore sprav čo najprudší švih v strede.', mins: 10, lesson: 'graph' },
  { t: '20 skratiek na čas', d: 'Otvor kvíz skratiek a zvládni 10 otázok bez chyby.', mins: 5, test: 't-skratky' },
  { t: 'Pulzujúce srdce', d: 'Tvar srdca dvakrát rýchlo pulzne (Scale) a odpočinie. Opakuj 3×.', mins: 15, lesson: 'keyframy' },
  { t: 'Strih na 4 údery', d: 'V Premiere zostrihaj 4 zábery presne na 4 údery hudby.', mins: 15, lesson: 'premiere' }
];

export function challengeOf(dateStr) {
  const n = dateStr.split('-').reduce((a, b) => a * 31 + Number(b), 7);
  return CHALLENGES[n % CHALLENGES.length];
}

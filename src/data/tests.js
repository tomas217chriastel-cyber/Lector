// Question types:
//  choice: { q, opts, a (index), why }
//  keys:   { q, w, m, why }  the learner presses the shortcut (Windows / Mac)
//  order:  { q, items (in the right order), why }
export const TESTS = [
  {
    id: 't-rozhranie', level: 1, title: 'Rozhranie a vrstvy', lesson: 'rozhranie',
    questions: [
      { type: 'choice', q: 'V ktorom paneli sú všetky importované súbory projektu?', opts: ['Timeline', 'Project', 'Composition', 'Effects & Presets'], a: 1, why: 'Project je sklad súborov. Do Timeline ich pretiahneš, až keď ich chceš použiť v kompozícii.' },
      { type: 'choice', q: 'Zadanie chce 1920 × 1080 a 25 fps. Kde to nastavíš?', opts: ['Render Queue', 'Preferences', 'Composition Settings', 'Panel Character'], a: 2, why: 'Composition Settings (Ctrl + K, Mac: Cmd + K) drží rozmer, fps aj dĺžku kompozície.' },
      { type: 'keys', q: 'Stlač skratku, ktorá otvorí nastavenia kompozície.', w: 'Ctrl + K', m: 'Cmd + K', why: 'Ctrl + K (Mac: Cmd + K) otvorí Composition Settings vybranej kompozície.' },
      { type: 'choice', q: 'Okolo ktorého bodu sa vrstva otáča a zväčšuje?', opts: ['Position', 'Anchor Point', 'Stred kompozície', 'Ľavý horný roh'], a: 1, why: 'Anchor Point. Posunieš ho nástrojom Pan Behind (Y).' },
      { type: 'keys', q: 'Vrstva je vybraná. Stlač kláves, ktorý ukáže iba Position.', w: 'P', m: 'P', why: 'P = Position, S = Scale, R = Rotation, T = Opacity, A = Anchor Point.' },
      { type: 'choice', q: 'Ktorý kláves ukáže Opacity?', opts: ['O', 'T', 'Y', 'A'], a: 1, why: 'Opacity je T (od Transparency). O by bolo logické, ale v After Effects to tak nie je.' },
      { type: 'keys', q: 'Stlač skratku pre novú solid vrstvu.', w: 'Ctrl + Y', m: 'Cmd + Y', why: 'Ctrl + Y (Mac: Cmd + Y) vytvorí solid vrstvu vo veľkosti kompozície.' },
      { type: 'choice', q: 'Vrstva hore v časovej osi je v obraze…', opts: ['vzadu', 'vpredu', 'neviditeľná', 'vždy v strede'], a: 1, why: 'Poradie v časovej osi je poradie v obraze: horná vrstva prekryje spodné.' },
      { type: 'order', q: 'Zoraď kroky pri zakladaní projektu podľa zadania.', items: ['Nový projekt', 'Nová kompozícia 1920 × 1080, 25 fps', 'Import súborov', 'Pretiahnutie do časovej osi', 'Uloženie projektu'], why: 'Najprv projekt a kompozícia so správnymi nastaveniami, potom súbory, a ukladaj priebežne.' }
    ]
  },
  {
    id: 't-keyframy', level: 1, title: 'Keyframy a Graph Editor', lesson: 'keyframy',
    questions: [
      { type: 'keys', q: 'Stlač skratku, ktorá pridá Easy Ease na vybrané keyframy.', w: 'F9', m: 'F9', why: 'F9 = Easy Ease. Na Macu s malou klávesnicou možno treba aj Fn.' },
      { type: 'choice', q: 'Ako vytvoríš prvý keyframe pre Position?', opts: ['Dvojklik na vrstvu', 'Klik na stopky pri Position', 'Stlačíš F9', 'Pravý klik na kompozíciu'], a: 1, why: 'Stopky zapnú animáciu vlastnosti a na mieste ukazovateľa času vytvoria keyframe.' },
      { type: 'keys', q: 'Stlač kláves, ktorý ukáže všetky vlastnosti s keyframami.', w: 'U', m: 'U', why: 'U ukáže vlastnosti s keyframami. Dvojité U ukáže všetko, čo si zmenil.' },
      { type: 'choice', q: 'Prečo pôsobí pohyb bez Easy Ease roboticky?', opts: ['Je príliš pomalý', 'Ide stále rovnakou rýchlosťou', 'Má málo snímok', 'Chýba motion blur'], a: 1, why: 'Lineárny pohyb sa okamžite rozbehne a okamžite zastaví. Skutočné veci zrýchľujú a spomaľujú.' },
      { type: 'keys', q: 'Stlač skratku pre Graph Editor.', w: 'Shift + F3', m: 'Shift + F3', why: 'Shift + F3 prepína medzi časovou osou a Graph Editorom.' },
      { type: 'choice', q: 'Čo ukazuje Speed Graph?', opts: ['Hodnotu vlastnosti', 'Rýchlosť zmeny', 'Počet keyframov', 'Hlasitosť'], a: 1, why: 'Speed Graph ukazuje rýchlosť. Oblúk znamená zrýchlenie a spomalenie.' },
      { type: 'choice', q: 'Na krivke rýchlosti je vysoký úzky vrchol. Ako bude pohyb vyzerať?', opts: ['Rovnomerný', 'Pomalý štart, rýchly švih v strede, pomalý koniec', 'Trhaný', 'Bez zmeny'], a: 1, why: 'Vysoký úzky vrchol = väčšina pohybu sa udeje rýchlo v strede, okraje sú mäkké.' },
      { type: 'choice', q: 'Ktoré klávesy skáču medzi keyframami?', opts: ['J a K', 'Q a W', 'B a N', 'I a O'], a: 0, why: 'J = predošlý keyframe, K = ďalší.' },
      { type: 'order', q: 'Zoraď kroky jednoduchej animácie pohybu.', items: ['Vyber vrstvu a stlač P', 'Klikni na stopky', 'Posuň čas a pohni vrstvou', 'Označ keyframy a stlač F9', 'Prehraj náhľad'], why: 'Vlastnosť, prvý keyframe, druhý keyframe, Easy Ease, kontrola.' }
    ]
  },
  {
    id: 't-text-premiere', level: 1, title: 'Text a Premiere Pro', lesson: 'premiere',
    questions: [
      { type: 'choice', q: 'Kde nájdeš preset Typewriter?', opts: ['Panel Project', 'Effects & Presets', 'Menu File', 'Render Queue'], a: 1, why: 'Effects & Presets obsahuje efekty aj animačné presety, Typewriter je medzi textovými.' },
      { type: 'choice', q: 'Čo robí Range Selector v Text Animatore?', opts: ['Vyberá písmo', 'Určuje, na ktoré písmená sa animácia práve vzťahuje', 'Mení farbu', 'Exportuje text'], a: 1, why: 'Animuješ Start alebo End a efekt postupne prejde cez písmená.' },
      { type: 'keys', q: 'Ktorý kláves v Premiere Pro vyberie nástroj Razor? Stlač ho.', w: 'C', m: 'C', why: 'C = Razor, V = výber. Rýchle prepínanie medzi nimi je základ strihu.' },
      { type: 'choice', q: 'Čo spraví Dynamic Link?', opts: ['Zrenderuje video', 'Prepojí kompozíciu After Effects s Premiere bez renderovania', 'Nahrá video na web', 'Skonvertuje fps'], a: 1, why: 'Zmeny uložené v After Effects sa samé ukážu v Premiere Pro.' },
      { type: 'choice', q: 'Ako pošleš klipy z Premiere do After Effects?', opts: ['Export Media', 'Pravý klik, Replace With After Effects Composition', 'Ctrl + C a Ctrl + V', 'Cez Render Queue'], a: 1, why: 'Replace With After Effects Composition vytvorí prepojenú kompozíciu s vybranými klipmi.' },
      { type: 'choice', q: 'Ktoré klávesy v Premiere ovládajú prehrávanie dozadu, stop a dopredu?', opts: ['A S D', 'J K L', 'I O P', 'Z X C'], a: 1, why: 'J dozadu, K stop, L dopredu. Opakovaným L zrýchliš.' },
      { type: 'choice', q: 'Aký formát a kodek zvolíš pri exporte klipu na odovzdanie?', opts: ['H.264 (.mp4)', 'GIF', 'WAV', 'PSD'], a: 0, why: 'H.264 v .mp4 je malý, kvalitný a prehrá sa takmer všade.' },
      { type: 'order', q: 'Zoraď postup práce na videoklipe.', items: ['Import záberov do Premiere', 'Hrubý strih na časovej osi', 'Replace With After Effects Composition', 'Animácia v After Effects a uloženie', 'Export H.264 z Premiere'], why: 'Najprv strih, potom animácia cez Dynamic Link a export na konci.' }
    ]
  },
  {
    id: 't-skratky', level: 1, title: 'Skratky: stlač kláves', lesson: null,
    questions: [
      { type: 'keys', q: 'Easy Ease', w: 'F9', m: 'F9', why: 'F9 pridá Easy Ease na vybrané keyframy.' },
      { type: 'keys', q: 'Scale', w: 'S', m: 'S', why: 'S ukáže Scale vybranej vrstvy.' },
      { type: 'keys', q: 'Rotation', w: 'R', m: 'R', why: 'R ukáže Rotation.' },
      { type: 'keys', q: 'Duplikovať vrstvu', w: 'Ctrl + D', m: 'Cmd + D', why: 'Ctrl + D (Mac: Cmd + D) duplikuje vybranú vrstvu.' },
      { type: 'keys', q: 'Pan Behind (posun anchor pointu)', w: 'Y', m: 'Y', why: 'Y prepne na Pan Behind.' },
      { type: 'keys', q: 'Importovať súbor', w: 'Ctrl + I', m: 'Cmd + I', why: 'Ctrl + I (Mac: Cmd + I) otvorí import.' },
      { type: 'keys', q: 'Uložiť projekt', w: 'Ctrl + S', m: 'Cmd + S', why: 'Ctrl + S (Mac: Cmd + S). Stláčaj ho často.' },
      { type: 'keys', q: 'Graph Editor', w: 'Shift + F3', m: 'Shift + F3', why: 'Shift + F3 prepne na Graph Editor.' },
      { type: 'keys', q: 'Pero (Pen)', w: 'G', m: 'G', why: 'G vyberie Pen tool.' },
      { type: 'keys', q: 'Rozdeliť vrstvu v mieste ukazovateľa', w: 'Ctrl + Shift + D', m: 'Cmd + Shift + D', why: 'Ctrl + Shift + D (Mac: Cmd + Shift + D) rozdelí vrstvu na dve.' }
    ]
  }
];

export const testById = (id) => TESTS.find((t) => t.id === id);

// [action, windows, mac, app, group]
// app: 'AE' After Effects, 'PR' Premiere Pro. Keys joined with ' + ', alternatives with ' / '.
const L1 = [
  // projekt a súbory
  ['Nový projekt', 'Ctrl + Alt + N', 'Cmd + Opt + N', 'AE', 'Projekt'],
  ['Nová kompozícia', 'Ctrl + N', 'Cmd + N', 'AE', 'Projekt'],
  ['Nastavenia kompozície', 'Ctrl + K', 'Cmd + K', 'AE', 'Projekt'],
  ['Importovať súbor', 'Ctrl + I', 'Cmd + I', 'AE', 'Projekt'],
  ['Uložiť projekt', 'Ctrl + S', 'Cmd + S', 'AE', 'Projekt'],
  ['Uložiť ako', 'Ctrl + Shift + S', 'Cmd + Shift + S', 'AE', 'Projekt'],
  ['Späť', 'Ctrl + Z', 'Cmd + Z', 'AE', 'Projekt'],
  ['Znova', 'Ctrl + Shift + Z', 'Cmd + Shift + Z', 'AE', 'Projekt'],
  ['Pridať do Render Queue', 'Ctrl + M / Ctrl + Shift + /', 'Cmd + M / Cmd + Shift + /', 'AE', 'Projekt'],
  // nástroje
  ['Nástroj Výber', 'V', 'V', 'AE', 'Nástroje'],
  ['Ruka (posun pohľadu)', 'H', 'H', 'AE', 'Nástroje'],
  ['Lupa', 'Z', 'Z', 'AE', 'Nástroje'],
  ['Nástroj Rotácia', 'W', 'W', 'AE', 'Nástroje'],
  ['Pero (Pen)', 'G', 'G', 'AE', 'Nástroje'],
  ['Tvary (Shape)', 'Q', 'Q', 'AE', 'Nástroje'],
  ['Text', 'Ctrl + T', 'Cmd + T', 'AE', 'Nástroje'],
  ['Pan Behind (anchor point)', 'Y', 'Y', 'AE', 'Nástroje'],
  // vlastnosti vrstvy
  ['Anchor Point', 'A', 'A', 'AE', 'Vlastnosti'],
  ['Position', 'P', 'P', 'AE', 'Vlastnosti'],
  ['Scale', 'S', 'S', 'AE', 'Vlastnosti'],
  ['Rotation', 'R', 'R', 'AE', 'Vlastnosti'],
  ['Opacity', 'T', 'T', 'AE', 'Vlastnosti'],
  ['Vlastnosti s keyframami', 'U', 'U', 'AE', 'Vlastnosti'],
  // vrstvy
  ['Nová solid vrstva', 'Ctrl + Y', 'Cmd + Y', 'AE', 'Vrstvy'],
  ['Duplikovať vrstvu', 'Ctrl + D', 'Cmd + D', 'AE', 'Vrstvy'],
  ['Rozdeliť vrstvu', 'Ctrl + Shift + D', 'Cmd + Shift + D', 'AE', 'Vrstvy'],
  ['Prispôsobiť vrstvu kompozícii', 'Ctrl + Alt + F', 'Cmd + Opt + F', 'AE', 'Vrstvy'],
  ['Orezať začiatok vrstvy', 'Alt + [', 'Opt + [', 'AE', 'Vrstvy'],
  ['Orezať koniec vrstvy', 'Alt + ]', 'Opt + ]', 'AE', 'Vrstvy'],
  // časová os
  ['Prehrať náhľad', 'Medzerník', 'Medzerník', 'AE', 'Časová os'],
  ['Easy Ease', 'F9', 'F9', 'AE', 'Časová os'],
  ['Graph Editor', 'Shift + F3', 'Shift + F3', 'AE', 'Časová os'],
  ['Ďalší / predošlý keyframe', 'K / J', 'K / J', 'AE', 'Časová os'],
  ['Začiatok / koniec kompozície', 'Home / End', 'Home / End', 'AE', 'Časová os'],
  // premiere pro
  ['Razor (strih)', 'C', 'C', 'PR', 'Premiere Pro'],
  ['Výber v Premiere', 'V', 'V', 'PR', 'Premiere Pro'],
  ['Ripple Edit', 'B', 'B', 'PR', 'Premiere Pro'],
  ['Označiť In / Out', 'I / O', 'I / O', 'PR', 'Premiere Pro'],
  ['Prehrávanie dozadu / stop / dopredu', 'J / K / L', 'J / K / L', 'PR', 'Premiere Pro'],
  ['Exportovať médiá', 'Ctrl + M', 'Cmd + M', 'PR', 'Premiere Pro']
];

const L2 = [
  ['Pre-compose', 'Ctrl + Shift + C', 'Cmd + Shift + C', 'AE', 'Vrstvy'],
  ['Nový null objekt', 'Ctrl + Alt + Shift + Y', 'Cmd + Opt + Shift + Y', 'AE', 'Vrstvy'],
  ['Maska: cesta / feather', 'M / F', 'M / F', 'AE', 'Vlastnosti'],
  ['Iba zmenené vlastnosti', 'U U', 'U U', 'AE', 'Vlastnosti'],
  ['Začiatok vrstvy na ukazovateľ', '[', '[', 'AE', 'Časová os'],
  ['Koniec vrstvy na ukazovateľ', ']', ']', 'AE', 'Časová os'],
  ['Začiatok / koniec work area', 'B / N', 'B / N', 'AE', 'Časová os'],
  ['Hold keyframe', 'Ctrl + Alt + H', 'Cmd + Opt + H', 'AE', 'Časová os'],
  ['Pridať strih v Premiere', 'Ctrl + K', 'Cmd + K', 'PR', 'Premiere Pro'],
  ['Prispôsobiť časovú os', '\\', '\\', 'PR', 'Premiere Pro']
];
const L3 = [
  ['Easy Ease In', 'Shift + F9', 'Shift + F9', 'AE', 'Časová os'],
  ['Easy Ease Out', 'Ctrl + Shift + F9', 'Cmd + Shift + F9', 'AE', 'Časová os'],
  ['Expression na vlastnosť', 'Alt + klik na stopky', 'Opt + klik na stopky', 'AE', 'Vlastnosti'],
  ['Roto Brush', 'Alt + W', 'Opt + W', 'AE', 'Nástroje'],
  ['Puppet Pin', 'Ctrl + P', 'Cmd + P', 'AE', 'Nástroje'],
  ['Vycentrovať anchor point', 'Ctrl + Alt + Home', 'Cmd + Opt + Home', 'AE', 'Vrstvy'],
  ['Zamknúť vrstvu', 'Ctrl + L', 'Cmd + L', 'AE', 'Vrstvy'],
  ['Solo vrstvy', 'Alt + klik na solo', 'Opt + klik na solo', 'AE', 'Vrstvy'],
  ['Zoom časovej osi', '= / -', '= / -', 'AE', 'Časová os'],
  ['Posun o snímku', 'Page Down / Page Up', 'Page Down / Page Up', 'AE', 'Časová os']
];
const L4 = [
  ['Nová kamera', 'Ctrl + Alt + Shift + C', 'Cmd + Opt + Shift + C', 'AE', '3D'],
  ['Nové svetlo', 'Ctrl + Alt + Shift + L', 'Cmd + Opt + Shift + L', 'AE', '3D'],
  ['Nástroje kamery', 'C', 'C', 'AE', '3D'],
  ['Zobraziť / skryť mriežku', "Ctrl + '", "Cmd + '", 'AE', '3D'],
  ['Pohľad Active Camera', 'F12', 'F12', 'AE', '3D'],
  ['Nastavenia vrstvy', 'Ctrl + Shift + Y', 'Cmd + Shift + Y', 'AE', 'Vrstvy'],
  ['Time Remapping', 'Ctrl + Alt + T', 'Cmd + Opt + T', 'AE', 'Časová os'],
  ['Zväčšiť panel pod kurzorom', '`', '`', 'AE', 'Časová os'],
  ['Rýchlosť a dĺžka klipu', 'Ctrl + R', 'Cmd + R', 'PR', 'Premiere Pro'],
  ['Rate Stretch (Premiere)', 'R', 'R', 'PR', 'Premiere Pro']
];

export const LEVEL_NAMES = ['Začiatočník', 'Mierne pokročilý', 'Pokročilý', 'Expert'];

export const SHORTCUTS = [L1, L2, L3, L4].map((list, li) =>
  list.map(([a, w, m, app, group], i) => ({ id: 'k' + (li + 1) + '-' + (i + 1), level: li + 1, a, w, m, app, group }))
);

export const ALL_SHORTCUTS = SHORTCUTS.flat();

export function keysOf(s, os) { return os === 'mac' ? s.m : s.w; }

// split "Ctrl + Shift + Z / Cmd" into caps and separators
export function capsOf(str) {
  const out = [];
  str.split(' / ').forEach((alt, ai) => {
    if (ai) out.push({ sep: '/' });
    alt.split(' + ').forEach((k, i) => { if (i) out.push({ sep: '+' }); out.push({ key: k }); });
  });
  return out;
}

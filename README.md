# Lector · Učebňa AE

Osobná appka na učenie After Effects a Premiere Pro: lekcie, skratky pre Windows aj Mac s opakovaním, testy, cvičenia, denné výzvy a Claude mentor, ktorý hodnotí snímky z tvojho videa.

## Spustenie

```bash
npm install
npm run dev
```

| Príkaz | Čo robí |
| --- | --- |
| `npm run dev` | vývojový server na http://localhost:5173 |
| `npm run build` | build do `dist/` |
| `npm run lint` | ESLint |
| `npm test` | testy (Vitest) pre skratky, úrovne a opakovanie |

## Kde appka beží

Všetko, čo závisí od prostredia, je v `src/lib/platform.js`.

- **claude.ai:** Claude aj ukladanie postupu do účtu idú cez `window.claude.use()`.
- **GitHub Pages / lokálne:** postup sa ukladá do `localStorage`. Claude ide cez vlastný Cloudflare Worker v `server/`, ak je nastavená premenná `VITE_CLAUDE_API`. Bez nej sa mentor a hodnotenie videa skryjú.

## Nasadenie na GitHub Pages

1. V repe otvor **Settings → Pages** a ako zdroj vyber **GitHub Actions**.
2. Každý push do `main` spustí `.github/workflows/pages.yml`: lint, testy, build a nasadenie.

## Claude server (`server/`)

Malý Cloudflare Worker, ktorý drží API kľúč mimo prehliadača a posiela odpovede Clauda po kúskoch.

```bash
cd server
npm install
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```

Potom:

1. Vo `server/wrangler.toml` doplň do `ALLOWED_ORIGINS` adresu svojej GitHub Pages stránky (napr. `https://meno.github.io`) a znova nasaď.
2. V repe nastav **Settings → Secrets and variables → Actions → Variables** premennú `VITE_CLAUDE_API` na adresu Workera.
3. Lokálne ju daj do `.env.local` (vzor je v `.env.example`).

Worker prijíma len požiadavky z povolených adries, najviac 8 obrázkov a 8 MB. Každá otázka mentorovi stojí tokeny na tvojom účte v Claude Console.

## Štruktúra

- `src/data/`: obsah (lekcie s vybranými videami, skratky, testy, cvičenia, výzvy)
- `src/pages/`: stránky (hash routy `#lekcia-keyframy`, `#test-t-skratky`, `#nastavenia`, …)
- `src/components/`: UI, interaktívne ukážky, výber snímok z videa, zachytávanie chýb
- `src/lib/`: postup, router, úrovne, klávesy, opakovanie skratiek, úroveň efektov
- `server/`: Claude Worker

## Licencia

MIT

# Ani Valentine

Et lite univers bygget med React, TypeScript og Vite. Les om [oppstart, arkitektur og prosjektstruktur](doc/oppsett.md).

## Kjør lokalt

Bruk Node.js 20 eller nyere. Kjør følgende fra prosjektmappen og åpne adressen Vite viser.

```sh
npm ci
npm run dev
```

## Finn fram

- [Planetregisteret](src/planets/registry.ts) bestemmer hvilke planeter som finnes.
- [Universet](src/universe/UniverseScene.tsx) viser planetene og håndterer reisen.
- [Adi Expedition](src/planets/adi-expedition/index.tsx) styrer kartet, oppdragene og steinene.
- [Innstillingene](src/app/siteConfig.ts) inneholder navn, kodeord og felles adresser.

## Sjekk endringene

- `npm run typecheck` sjekker TypeScript.
- `npm run build` sjekker typene og bygger for GitHub Pages i `dist/`.
- `npm run preview` viser siste bygg lokalt under `/2026V/`.
- `npm test` bygger og spiller gjennom sentrale forløp i Chrome med Playwright. Du må ha Google Chrome installert.

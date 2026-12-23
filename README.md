# Minner

Et lite spill laget med React, TypeScript og Vite. Du reiser mellom Adi Expedition 33 og vinterplaneten Minner.

## Kjør lokalt

Bruk Node.js 22 eller nyere. Kjør følgende fra prosjektmappen og åpne adressen Vite viser.

```sh
npm ci
npm run dev
```

## Finn fram

- [Planetregisteret](src/planets/registry.ts) bestemmer hvilke planeter som finnes.
- [Universet](src/universe/UniverseScene.tsx) viser planetene og håndterer reisen.
- [Adi Expedition](src/planets/adi-expedition/index.tsx) styrer kartet, oppdragene og steinene.
- [Minner](src/planets/minner/index.tsx) åpner vinterkartet med Freia, huset, toget og spilledåsen.
- [Adis verksted](src/planets/minner/map/workshop/Workshop.tsx) åpner etter den første hele togrunden med Freia. [Gulvplanen](src/planets/minner/map/workshop/floor.ts) samler gangveier, gjenstander og stoppesteder.
- [Adis dagbok](src/planets/minner/dagbok.txt) samler teksten og tegningene i verkstedet. Skriv `Dag 38` på en egen linje for å begynne en ny dag. Bruk `---` på en egen linje for å bytte side.
- [Innstillingene](src/app/siteConfig.ts) inneholder sidetittel og felles adresser.

Inne i huset viser små lysglimt hva du kan undersøke. Trykk på en gjenstand eller gå bort med piltastene og bruk **E**. På mobil kan du sveipe sidelengs. For å gå ut trykker du på dørmatta eller går ned gjennom døra.

### Musikken på Minner

[Lydsporet](public/audio/worlds/minner/polar-express.mp3) starter når du trykker **Reis til planeten** og går i sløyfe på hele Minner. Platespilleren, kassetten og spilledåsen setter bakgrunnsmusikken på pause. Den fortsetter fra samme sted og tones inn over tre sekunder. Du kan endre lydfil og volum i [planetoppsettet](src/planets/minner/index.tsx).

## Lagring og ny start

Etter første besøk i universet kan du åpne startsiden i en ny fane og fortsette i universet. Lagrede milepæler følger med. En uferdig togrunde må kjøres på nytt.

Tannhjulet i universet viser lagringsstatus og to valg.

- **Start Minner på nytt** pakker inn gaven igjen og sletter all fremdrift på Minner. Fremdriften i Adi Expedition beholdes.
- **Start hele spillet på nytt** går tilbake til stjernehimmelen. Hold knappen inne i to sekunder med mus eller berøring. Med tastatur velger du bekreftelsesknappen og trykker Enter.

Begge valgene beholder musikkinnstillingene. En bekreftet nullstilling kan ikke angres.

[Lagringen](src/shared/storage/gameSave.ts) bruker `localStorage` med en kontrollert kopi i samme nettleser. [Formatet](src/shared/storage/schema.ts) har versjonsnummer. [Overføringen](src/shared/storage/migrations.ts) henter tidligere fremdrift som fortsatt finnes når spillet først åpnes. Avspillingsposisjoner for offentlig musikk gjelder for fanen.

Bruk samme nettleserprofil, protokoll, vertsnavn og port ved testing. Lagringen følger ikke med til en annen enhet eller et nytt domene. Begge kopiene forsvinner hvis du sletter nettstedets data.

## Publisering

Innholdet i `public` og klientkoden kan leses av alle. Gjestespillet fungerer uten innlogging. Bruk en egen privat lagringsplass og tilgangskontroll for personlige filer. Bruk en gren med ren historikk.

- **GitHub Pages** bruker [arbeidsflyten](.github/workflows/deploy-pages.yml) med GitHub Actions som publiseringskilde. Den leser nettstedets sti fra Pages før bygging. Flyten kan startes manuelt og ved push til `main`.
- **Egen server på roten av et domene** bruker `npm run build -- --base /`. Publiser innholdet i `dist/`. Send ukjente spillruter til `index.html` eller bruk den genererte `404.html` som feilside. Test en direktelenke til `/minner/vinterkart` etterpå.

## Sjekk endringene

- `npm run typecheck` sjekker TypeScript.
- `npm run build` sjekker typene og bygger i `dist/` med standardsti `/2026V/`.
- `npm run preview` viser siste bygg lokalt under `/2026V/`.
- `npm test` bygger og spiller gjennom sentrale forløp i Chrome med Playwright. Du må ha Google Chrome installert.

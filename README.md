# Ani Valentine

Et lite spill laget med React, TypeScript og Vite. Ani reiser mellom Adi Expedition 33 og vinterplaneten Minner.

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
- [Minner](src/planets/minner/index.tsx) åpner vinterkartet med Freia, huset, toget og spilledåsen.
- [Adis verksted](src/planets/minner/map/workshop/Workshop.tsx) åpner etter den første hele togrunden med Freia. [Gulvplanen](src/planets/minner/map/workshop/floor.ts) samler gangveier, gjenstander og stoppesteder.
- [Innstillingene](src/app/siteConfig.ts) inneholder navn, kodeord og felles adresser.

Inne i huset viser små lysglimt hva du kan undersøke. Trykk på en gjenstand eller gå bort med piltastene og bruk **E**. På mobil kan du sveipe sidelengs. Den blå tegningen på arbeidsbenken åpner puslespillet. For å gå ut trykker du på dørmatta eller går ned gjennom døra.

## Lagring og ny start

Etter første besøk i universet kan Ani åpne startsiden i en ny fane, skrive kodeordet og fortsette i universet. Lagrede milepæler følger med. En uferdig togrunde må kjøres på nytt.

Tannhjulet i universet viser lagringsstatus og to valg.

- **Start Minner på nytt** pakker inn gaven igjen og sletter all fremdrift på Minner. Universnøkkelen og Adi Expedition beholdes.
- **Start hele spillet på nytt** går tilbake til Valentine-spørsmålet. Hold knappen inne i to sekunder med mus eller berøring. Med tastatur velger du bekreftelsesknappen og trykker Enter.

Begge valgene beholder musikkinnstillingene. En bekreftet nullstilling kan ikke angres.

[Lagringen](src/shared/storage/gameSave.ts) bruker `localStorage` med en kontrollert kopi i samme nettleser. [Formatet](src/shared/storage/schema.ts) har versjonsnummer. [Overføringen](src/shared/storage/migrations.ts) henter tidligere fremdrift som fortsatt finnes når spillet først åpnes. Tilgang etter kodeord og avspillingsposisjoner gjelder for fanen.

Bruk samme nettleserprofil, protokoll, vertsnavn og port ved testing. Lagringen følger ikke med til en annen enhet eller et nytt domene. Begge kopiene forsvinner hvis du sletter nettstedets data.

## Publisering

Kodeordet sjekkes i nettleseren. På en offentlig side er både koden og filene tilgjengelige for besøkende. Gå gjennom bilder, lyd og personlige hilsener før publisering.

- **GitHub Pages** bruker [arbeidsflyten](.github/workflows/deploy-pages.yml) med GitHub Actions som publiseringskilde. Den leser nettstedets sti fra Pages før bygging. Flyten kan startes manuelt og ved push til `main`, `dev` eller `master`.
- **Egen server på roten av et domene** bruker `npm run build -- --base /`. Publiser innholdet i `dist/`. Send ukjente spillruter til `index.html` eller bruk den genererte `404.html` som feilside. Test en direktelenke til `/minner/vinterkart` etterpå.

## Sjekk endringene

- `npm run typecheck` sjekker TypeScript.
- `npm run build` sjekker typene og bygger i `dist/` med standardsti `/2026V/`.
- `npm run preview` viser siste bygg lokalt under `/2026V/`.
- `npm test` bygger og spiller gjennom sentrale forløp i Chrome med Playwright. Du må ha Google Chrome installert.

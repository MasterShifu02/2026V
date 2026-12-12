# Ani Valentine – oppsett og arkitektur

Ani Valentine er et nettleserspill der du utforsker et univers, løser gåter og reiser til planeter. Spillet er bygget med React og TypeScript. Vite starter utviklingsserveren og bygger nettsiden for publisering.

## Start lokalt

Bruk Node.js 20 eller nyere. Åpne en terminal i prosjektmappen og kjør følgende første gang.

```sh
npm ci
npm run dev
```

Åpne adressen Vite viser i terminalen, vanligvis [http://localhost:5173](http://localhost:5173). Kodeordet finner du i [siteConfig.ts](../src/app/siteConfig.ts). Neste gang holder det å kjøre `npm run dev`. Stopp serveren med `Ctrl + C`.

## Arkitektur

[main.tsx](../src/main.tsx) starter React og viser [App.tsx](../src/App.tsx). Appen bruker nettadressen og spillerens fremdrift til å velge hvilken skjerm som skal vises. Universet håndterer reiser mellom planeter. Hver planet styrer sine egne aktiviteter og reglene for å låse dem opp.

| Mappe | Ansvar |
| --- | --- |
| [src/app](../src/app) | Felles innstillinger, adresser og navigasjon i nettleseren. |
| [src/flows](../src/flows) | Kodeord, Valentine-spørsmål, stjerneintro og Black Hole-quiz. |
| [src/universe](../src/universe) | Planetvalg, universnøkkel, billett og knappen tilbake til universet. |
| [src/universe/travel](../src/universe/travel) | Felles avreise, stjernehimmel, lyd og styring av reisen. |
| [src/planets](../src/planets) | Planetregisteret og en egen mappe for hver planet. |
| [src/shared](../src/shared) | Felles kode for stjernehimmel, lyd, overganger, låste sider og lagring. |
| [public](../public) | Bilder, lyd og andre filer som kopieres til produksjonsbygget. |
| [tests](../tests) | Nettlesertester som spiller gjennom sentrale deler av spillet. |

### Navigasjon og tilgang

[useNavigation.ts](../src/app/useNavigation.ts) håndterer interne sideskift og nettleserens tilbake- og fremknapper. Kodeordet gjelder for alle adresser. Når spilleren åpner en direktelenke, fortsetter spillet på den adressen etter at riktig kode er skrevet inn.

| Adresse | Hva skjer her? |
| --- | --- |
| `/` | Valentine-spørsmålet etterfølges av stjerneintroen. Snarveien gir universnøkkelen og beholder introen. |
| `/univers` | Spilleren velger en planet og kan starte quizen hvis universnøkkelen mangler. |
| `/black-hole` | Spilleren løser gåtene, får universnøkkelen og kommer tilbake til universet. |
| `/hovedside` | Inngangen til Adi Expedition 33. Her vises først Gestral og deretter kartet. |
| `/minner` og `/katteplaneten` | Begge åpner [Minner](../src/planets/minner/index.tsx) rett på kartet. Samme universnøkkel gjelder som for Adi. |
| `/minner/vinterkart` | Her lander Ani etter [The Winter Warp](winter-warp.md). En direktelenke eller oppdatering åpner [vinterkartet](memories.md) uten å spille av reisen. |

### Planeter og aktiviteter

[planet.ts](../src/planets/planet.ts) definerer hvilke opplysninger en planet har. [registry.ts](../src/planets/registry.ts) samler planetene i listen `planets`. Universet bruker listen til å tegne planetene, og `App.tsx` bruker registeret til å finne planeten og aktiviteten som hører til en adresse. Hver adresse må være unik.

[Reisebilletten](../src/universe/UniversalAccessTicket.tsx) bruker planetens navn og merke. Sett `ticketNote` i planetens `index.tsx` for å velge teksten på baksiden. Uten egen tekst vises planetnavnet. Planetene har faste plasser etter rekkefølgen i registeret. Plasseringen på ulike skjermstørrelser styres i [universets stilark](../src/universe/styles.css).

På **Adi Expedition 33** definerer [activities.ts](../src/planets/adi-expedition/activities.ts) adressene og sidetitlene. [index.tsx](../src/planets/adi-expedition/index.tsx) velger hvilken scene som åpnes og sjekker om spilleren har de nødvendige steinene. [map/missions.ts](../src/planets/adi-expedition/map/missions.ts) bestemmer navn og plassering på kartet.

Under [adi-expedition](../src/planets/adi-expedition) ligger introduksjonen i `briefing/`, kartet i `map/`, oppdragene i `camp/`, `vault/` og `finale/`, og hilsenen i `greeting/`. Hver mappe samler komponenten, stilarket og eventuelle dialoger og lydinnstillinger.

### Reisen fra billett til planet

Alle planeter får automatisk [gullseglet og stjernestøvet](../src/universe/travel/departure.ts). [Stjernehimmelen](../src/universe/travel/nightSky.ts) følger med fra universet. Standardankomsten er [portalen](../src/universe/travel/portal.ts) som Adi Expedition 33 bruker. [useTravel.tsx](../src/universe/travel/useTravel.tsx) holder animasjonen i gang mens `App.tsx` bytter side under den. Dermed kan Ani hoppe over reisen med et trykk eller **Esc**, og tilbakeknappen går rett til universet.

For en egen ankomst legger du til `prepareJourney()` i planetens `index.tsx`. Den kjøres når spilleren velger planeten med universnøkkelen. Da kan du forhåndslaste filer og returnere en [Journey](../src/universe/travel/journey.ts) med registrert sti (`path`), varighet i sekunder (`duration`), en funksjon som planlegger [lydene](../src/universe/travel/sound.ts) (`sound`) og en tegnefunksjon (`paint`). Billetten kan få en ekstra beskjed i `message`.

Se [Minner](../src/planets/minner/index.tsx) og [winterJourney.ts](../src/planets/minner/warp/winterJourney.ts) for et fungerende eksempel. Hvis siste bilde må treffe et bestemt sted på kartet, angir du `waitAt` i sekunder. Kall `onLanding?.(element)` når scenen er klar eller `onLanding?.(null)` ved feil. Det gjør at snøfnugget kan lande på gaven også når spilleren snur telefonen.

### Fremdrift

[useSessionFlag.ts](../src/shared/useSessionFlag.ts) lagrer fremdrift i nettleserens `sessionStorage`. Det gjør at spilleren kan oppdatere siden og fortsette i samme fane. `App.tsx` holder styr på kodeordstilgang, åpningen og universnøkkelen. Planeten holder styr på egne steiner og fullførte oppdrag.

[Bakgrunnsmusikken](../src/shared/useBackgroundMusic.ts) husker spillerens pausevalg i `localStorage` på tvers av scener og besøk. Avspillingsposisjonen for hver sang og valgt spor på [Adi-kartet](../src/planets/adi-expedition/map/MapMusic.tsx) lagres i `sessionStorage` for den åpne fanen. Replikker og lydeffekter styres separat.

## Innstillinger og innhold

- [siteConfig.ts](../src/app/siteConfig.ts) inneholder navn, kodeord, felles adresser og varigheten på overgangen til universet. `enableDevEscapeSkip` styrer om «Skip escape (dev)» vises, også i produksjonsbygget.
- [messages.ts](../src/flows/intro/messages.ts) inneholder tekst og tidspunkter for stjerneintroen. [escapeRoom.ts](../src/flows/escape-room/escapeRoom.ts) inneholder gåter, godkjente svar og billetttekst.
- Adi-bildene ligger i [public/images/worlds/adi-expedition](../public/images/worlds/adi-expedition). [Lydmappen](../public/audio/worlds/adi-expedition) inneholder også åpningsmusikken i `opening/` og universmusikken i `tomt-univers/`.

Kodeordet og svarene ligger i nettleseren. Kodeordet er en del av spillet og beskytter ikke private filer.

## Bygg og test

| Kommando | Hva den gjør |
| --- | --- |
| `npm run typecheck` | Sjekker TypeScript-koden. |
| `npm run build` | Sjekker typene og bygger nettsiden i `dist/`. |
| `npm run preview` | Viser siste produksjonsbygg lokalt under `/2026V/`. |
| `npm test` | Bygger prosjektet og kjører Playwright-testene. Krever Google Chrome. |

[vite.config.ts](../vite.config.ts) bruker `/` lokalt og `/2026V/` på GitHub Pages. [withBase](../src/shared/basePath.ts) legger til riktig prefiks på stier i TypeScript. [public/404.html](../public/404.html) og [index.html](../index.html) sørger for at direktelenker til aktiviteter også virker på GitHub Pages.

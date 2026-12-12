# Minner – katteplaneten

På **Minner** styrer Ani en svart katt med rødt skjerf gjennom en vinterverden bygget rundt historien vår.

## Slik spiller du

[Start spillet lokalt](oppsett.md#start-lokalt), reis til Minner fra universet og velg **Utforsk Minner** på ankomstsiden. Med universnøkkelen i samme nettleserfane kan du også åpne `/minner/vinterkart` direkte.

- Trykk i snøen, eller styr katten med piltastene eller WASD. Et nytt mål erstatter den forrige ruten.
- Trykk på katten eller bruk **K** for å klappe den.
- Trykk på et sted for å gå dit. Når katten er fremme, trykker du på stedet igjen, bruker knappen som dukker opp eller trykker **E**.
- Velg **Tilbake til kartet** eller trykk **Esc** for å lukke besøket. Katten blir stående på samme sted. Ute på kartet stopper **Esc** katten.
- På smale skjermer følger kameraet katten. Navn med pil langs kanten er snarveier til steder utenfor bildet. **?** viser kontrollene.

## Vinterkartet

![Kartskisse i pikselkunst. En svart katt med rødt skjerf står nederst på stien. Toget går rundt juletreet i midten, med huset øverst til venstre og spilledåsen til høyre.](bilder/minner-vinterkart.png)

Kartskissen viser en lysning i granskogen, tegnet i 2D-pikselkunst med inspirasjon fra *Stardew Valley*. Kameraet ser skrått ned ovenfra. Ani ser både stien foran katten og inngangsdøra til huset.

Snøen faller sakte. Varmt lys fra vinduene og lyktene treffer den blå kveldssnøen. Det ryker fra pipa, og kattens røde skjerf beveger seg når den går. Potesporene snør gradvis igjen.

## Dette kan Ani prøve nå

Katten kommer inn på stien nederst i lysningen. Foran den deler stien seg og går rundt hele togbanen. Ani kan besøke stedene i hvilken som helst rekkefølge.

| Sted | Hvor går katten? | Hva kan Ani gjøre? |
| --- | --- | --- |
| Toget | Til perrongen rett foran startstedet, også når toget er i bevegelse. | Velge **Ta med katten** for en tur på den røde vogna eller **Kjør en runde** for å utforske videre mens toget kjører alene. |
| Huset | Langs stien til trappa øverst til venstre. | Legge et puslespill med tolv brikker og tenne lysene på huset. |
| Spilledåsen | Til trestubben ved høyre side av stien. | Lese hilsenen og trekke opp spilledåsen for å høre en kort melodi. |

Ani trykker på bakken for å gå dit. Katten kan gå både på stien og i åpen snø. Den finner veien rundt trær, huset og togbanen uten å krysse skinnene.

### Huset – bildepuslespillet

Trykk på to brikker for å bytte plass, eller dra én brikke over en annen. Riktige brikker låses og får et lite merke. **Se hele bildet** viser motivet uten å endre det du har lagt. Brikkene lagres i samme nettleserfane, også om du lukker besøket eller laster siden på nytt.

Når alle brikkene er på plass, tennes en lyslenke og et hjerte over inngangen. **Legg på nytt** blander brikkene og lar lysene stå på. Motivet er foreløpig ankomstbildet.

### Spilledåsen – Reasons Why I Love You

Lokket åpner seg og trefiguren stiger opp. **Trekk opp spilledåsen** starter melodien og får figuren til å danse. **Stopp melodien** eller lukk besøket for å stoppe lyden. Spilledåsen endrer ingen innstillinger for bakgrunnsmusikken.

Den første hilsenen er med i spillet. Senere vil jeg legge inn flere personlige komplimenter og la figuren velge ett tilfeldig hver gang Ani åpner spilledåsen.

> I wish I could watch the first *Dune* again, just so I could sit next to her.

### Toget – en runde rundt treet

Nå kjører toget én runde om gangen. Når katten er med, følger kameraet vogna på smale skjermer. Katten kommer tilbake til stedet der den gikk på. **Esc** eller **Avslutt turen** tar den rett tilbake til perrongen.

## Planlagt tidslinje – Memories

I et senere minispill skal toget vise hvor langt Ani har kommet i historien vår. Tidslinjen skal inneholde bilder, videoer, viktige datoer og opplevelser vi har delt.

1. Ani bruker katten til å plassere minnene på tidslinjen, fra det eldste til det nyeste.
2. Hver gang hun plasserer et minne riktig, kjører toget et stykke videre langs banen og venter på neste riktige plassering.
3. Når det siste minnet er på riktig plass, er tidslinjen fullført. Toget kjører resten av runden og **fortsetter deretter å kjøre fritt i sirkel** mens Ani utforsker videre.

En idé er å la juletreet i midten vise fremdriften. For hvert riktig plassert minne tennes et lys. Når tidslinjen er fullført, tennes stjernen i toppen.

## Hvor ligger koden?

[Planetens inngang](../src/planets/minner/index.tsx) registrerer adressen og laster kartet først når Ani åpner det. React viser knappene og besøkene. Canvas 2D tegner figurene og været over [vinterlandskapet](../public/images/worlds/minner/winter.webp). [Skogbildet](../public/images/worlds/minner/forest.webp) fyller sidene på brede skjermer.

| Fil i [minner](../src/planets/minner) | Ansvar |
| --- | --- |
| [WinterMap.tsx](../src/planets/minner/map/WinterMap.tsx) | Kamera, berøring, tastatur, tegning og knapper langs kanten. |
| [world.ts](../src/planets/minner/map/world.ts) | Startpunkt, gangareal, hindringer og de tre stedene. `hit` angir hvor Ani kan trykke og `stop` hvor kattens poter skal stå. |
| [path.ts](../src/planets/minner/map/path.ts) og [walk.ts](../src/planets/minner/map/walk.ts) | Rutevalg, bevegelse, retning og potespor. |
| [cat.ts](../src/planets/minner/map/cat.ts), [train.ts](../src/planets/minner/map/train.ts) og [weather.ts](../src/planets/minner/map/weather.ts) | Tegning av katten, toget, lysene, røyken og snøen. |
| [Visit.tsx](../src/planets/minner/map/Visit.tsx) | Besøkene, reisevalgene på perrongen og hjelpen. |
| [PhotoPuzzle.tsx](../src/planets/minner/activities/PhotoPuzzle.tsx) | Puslespill og lagring. For å bytte motiv, endre `photo`, bildeteksten og `saveKey`. Bruk et bilde i 16:9-format. |
| [MusicBox.tsx](../src/planets/minner/activities/MusicBox.tsx) og [melody.ts](../src/planets/minner/activities/melody.ts) | Spilledåsen, hilsenen og melodien som spilles med Web Audio. |

Én enhet på kartet tilsvarer én piksel i bakgrunnen på 1402 × 1122 piksler. Hvis du endrer landskapet, sjekk plasseringene i `world.ts` og lysene i `weather.ts`. [Bildeinstruksjonene](bilder/minner-vinterkart.prompt.txt) beskriver hvordan kartskissen ble til bakgrunnene i spillet.

Kjør `npm test -- tests/minner.spec.ts` for å teste rutene, tastaturet, perrongen og besøkene på mobil og datamaskin.

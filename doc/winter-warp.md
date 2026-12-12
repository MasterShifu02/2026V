# 05 — The Winter Warp · Into the Unknown

Velg **Minner** i universet og trykk på **Reis til planeten**. Turen går fra Anis billett rett til det [spillbare vinterkartet](memories.md). Trykk hvor som helst eller bruk **Esc** for å hoppe over.

> Først forsvinner planetene. Stjernene står der de alltid har stått. Så høres en togfløyte ute i mørket. Hvor langt er det egentlig til neste stasjon?

![Nattoget krysser stjernehimmelen under en mørk planet. Gjennom vinduet ved A1 ser vi lyset fra huset på Minner.](bilder/winter-warp.webp)

Opptaket er uten lyd og viser én av de sjeldne turene. I spillet trekkes det en ny mulighet når Ani velger Minner.

## Første nattreise · 18 sekunder

| Tid | Det Ani ser og hører |
| --- | --- |
| 0,0 s | Ani trykker på **Reis til planeten**. På billetten står det **A1** og **Minner**. Baksiden har hilsenen *Winter Is Coming!* |
| 0,4 s | *Guardian of the Galaxy* setter et glødende gullsegl på billetten med et kort, mekanisk klikk. |
| 0,8 s | Noen få gullkorn løsner. Musikken stilner. Stjernene fortsetter å blinke på samme sted etter at billetten og planetene er borte. |
| 2,2 s | En togfløyte høres i det fjerne. Så dukker et varmt lyspunkt opp. Det er frontlykten. |
| 4,2 s | Et damplokomotiv med mørkerøde og grønne vogner kommer frem fra mørket. Sporene er synlige bare der lyset fra toget treffer dem. |
| 4,7–6,2 s | Kameraet trekker seg langt tilbake. Toget krymper til en liten rad med lys under stjernene. |
| 6,2–7,4 s | Kameraet holder avstand mens toget glir mot høyre i den nedre delen av bildet. Noen ganger skimter Ani noe langt større på himmelen. |
| 7,4–10,4 s | Hjulslagene kommer tettere. De nærmeste stjernene tegner tynne, hvite striper. Kameraet tar igjen toget og følger det varme vinduet ved sete A1. |
| 10,4 s | Et gjenskinn i glasset skjuler skiftet til Anis plass. Vi ser lokomotivet i svingen. Trerammen dirrer over skinneskjøtene. Langs kanten av glasset er det rim. |
| 11,8 s | Den første tonen fra Adis spilledåse klinger. En gyllen stjerne viser seg å være lyset i et vindu på huset. |
| 12,5–14,2 s | Huset, juletreet og et lite tog vokser frem. Først nå ser Ani glasset rundt hele snøkulen. |
| 14,8 s | Vi glir gjennom glasset. En svak fløyte høres igjen før vintervinden tar over. Lyssporene blir til snø. |
| 15,8–18,0 s | Grantrærne glir forbi. Et siste snøfnugg lander på gullsløyfen til gaven. Ani får kontrollen og åpner gaven selv. |

## Tre mysterier

[Himmelen](../src/planets/minner/warp/mysteries.ts) kan skjule én hendelse per tur. Lyden dempes idet den viser seg. Vi gir ingen forklaring på skjermen.

| Hendelse | Sjanse | Detaljen å se etter |
| --- | --- | --- |
| The Sleeping Giant | 16 % | En enorm planet glir foran stjernene. Bare en smal bue fanger lyset. |
| The Void | 10 % | Alle stjernene forsvinner en kort stund. Bare toget og lyset fra det er igjen. |
| The Other Train | 6 % | En rekke opplyste vinduer farer i motsatt retning. Helt bakerst er det en liten rød lykt. |
| Ingen av de tre | 68 % | Stjernene forblir synlige på vei mot Minner. |

## Hvor sitter kameraet?

| Perspektiv | Hva det gir oss | Hva vi må passe på |
| --- | --- | --- |
| A · Førsteperson | Ani opplever farten fra vinduet sitt. Snø og stjerner passerer tett på glasset. | Vi trenger en liten detalj, for eksempel messingplaten ved A1, som forteller at hun sitter på et tog. |
| B · Tredjeperson | Vi ser det lille toget mot den mørke himmelen og dampen bak lokomotivet. | Hold toget stort nok til at Ani kjenner det igjen på mobil. |
| C · Kombinasjon | Vi ser toget utenfra ved avreise, kommer inn gjennom vinduet og opplever ankomsten fra Anis plass. | Vinduet må være lett å følge. La det være tid til å finne A1 før perspektivet skifter. |

**Spillet bruker kombinasjonen (C).** Det varme vinduet ved A1 holder seg nær midten av bildet mens kameraet nærmer seg. Et kort gjenskinn i glasset skjuler perspektivskiftet. Toget fortsetter i samme retning, og snøen gir en naturlig overgang til kartet.

På en smal mobilskjerm uten lyd skal det fortsatt være lett å kjenne igjen toget, skjønne at Ani sitter om bord og se at snøkulen inneholder Minner. Et roligere alternativ ville være B med samme rute, der snøen tar oss rett fra utsiden av toget til kartet.

## Når Ani kommer tilbake · 12 sekunder

Alle får først oppleve de 18 sekundene, også de som har sett en tidligere versjon. Etter én fullført nattreise tar stempelet fortsatt ett sekund. Resten av turen tar elleve sekunder. Ani lander ved [samme startsted på kartet](memories.md#når-ani-kommer-tilbake). Har hun åpnet gaven, sover Freia i esken. Ani vekker henne selv med to trykk.

Når [gaven er åpnet](../src/planets/minner/giftProgress.ts), kan Freia dukke opp på turene uten et mysterium. Alle prosentene gjelder per billett. Hilsener, Freias besøk og mysteriene deler én trekning.

- En lodden grå pote dukker opp over vinduskarmen i superfart (8 %).
- To blå øyne dukker opp i speilbildet i glasset og forsvinner igjen (8 %).
- På billetten står det en sjelden beskjed fra Guardian (6 % for hver av de to hilsenene). Den vises før avreise, så Ani rekker å lese den.

> **Passengers: 2**\
> **Seats: 1**\
> Freia has made her own arrangements.

En annen mulig hilsen spiller på historien om togturen ved Bergen og Freias forkjærlighet for utsikt.

> **Additional passenger detected.**\
> Passenger refuses to sit anywhere except the roof.

Før Ani har møtt Freia, holder vi både poten, øynene og den ekstra passasjeren hemmelig. Da er det 14 % sjanse for hilsenen *Destination confirmed. Winter clothing recommended.*

## Felles avreise, egen ankomst for hver planet

[Universet](../src/universe/UniverseScene.tsx) styrer avreisen. Alle reiser starter på [billetten](../src/universe/UniversalAccessTicket.tsx) med gullseglet og de samme stjernene som i universet. Etter avreise har hver planet sin egen lyd og bevegelse.

| Kjennetegn | Minner | Adi Expedition 33 |
| --- | --- | --- |
| Farger i superfart | Kullsvart, mørkerødt og varmt gull | Rav og fiolett |
| Lysspor | Tynne, hvite stjernespor | Glødende strømmer av magisk energi |
| Atmosfære | Mørke, rim og snø | Gnister og svevende glør |
| Lyd | Togfløyte, hjulslag, spilledåse og vintervind | Fjern rumling og klokkeklang |
| Ankomst | Gjennom snøkulen og ned mellom grantrærne | Gjennom en eldgammel portal |

Hver [planet](../src/planets/planet.ts) kan beskrive sitt eget reisemål, sine effekter og hvordan siste bilde møter den spillbare verdenen. Se [oppsettet for en egen ankomst](oppsett.md#reisen-fra-billett-til-planet).

## Slik fungerer reisen

[Universet](../src/shared/starfield/useStarfieldAnimation.ts) sender de 500 stjernene videre ved avreise. [nightSky.ts](../src/universe/travel/nightSky.ts) bruker posisjonene og lysstyrkene direkte. Når toget setter fart, får stjernene i forgrunnen lengre lysspor. Stjernene i det fjerne beveger seg knapt.

- [Kameraet](../src/planets/minner/warp/railway.ts) beregner perspektivet for skinnene og [damptoget](../src/planets/minner/warp/express.ts). [Snøkulen](../src/planets/minner/warp/globe.ts) bruker det samme landskapet, toget og lysene som kartet. De tidligere ankomstbildene er bevart til andre minner.
- [Vinterkartet](../src/planets/minner/map/WinterMap.tsx) lastes under reisen. Er kartet tregt, kan kameraet vente i snøværet i opptil tre ekstra sekunder før landingen fortsetter. Hvis en figur mangler, kan Ani velge **Prøv igjen**.
- [Reisen](../src/universe/travel/useTravel.tsx) tar imot tastetrykk og berøring helt til landingen. Et trykk for å hoppe over kan derfor aldri åpne gaven eller vekke Freia. Med redusert bevegelse får Ani en rolig overgang på 1,05 sekunder med gullsegl og snø.
- [Toglydene](../src/planets/minner/warp/trainSounds.ts) lages i nettleseren. Lyset i vinduet og [spilledåsen](../src/planets/minner/activities/melody.ts) bruker samme tone og overtoner. Universmusikken dempes ved avreise og husker posisjonen sin. Har Ani satt musikken på pause, er reisen stille.

### Se den lange reisen på nytt

[winterJourney.ts](../src/planets/minner/warp/winterJourney.ts) husker om hele reisen er sett, uavhengig av om gaven er åpnet. Å hoppe over eller bruke redusert bevegelse teller ikke som å ha sett den. For å teste den lange reisen på nytt, åpne `/univers` og kjør dette i nettleserkonsollen. Det beholder Freias fremdrift.

```js
localStorage.removeItem("ani_minner_winter_warp_seen")
location.reload()
```

Kjør `npm test -- tests/travel.spec.ts tests/journey.spec.ts` for å teste stjernenes plassering, mysteriene, lyden, treg lasting, avbrudd, skjermrotasjon og tilbakeknappen.

## En senere kobling til snøkulen i huset

Snøkulen i verdensrommet kan være Anis første møte med den [uendelige snøkulen](memories.md). Senere kan hun finne den samme kulen inne i huset og zoome inn gjennom Minner, byen, huset og vinduet, helt til hun ser kulen på nytt. Da kjenner hun allerede igjen lyset i vinduet fra sin aller første reise.

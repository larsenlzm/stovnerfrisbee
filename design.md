# Designprinsipper – stovnerfrisbee.no

Denne fila beskriver designet som ble bestemt for nettsiden og admin. Les den før du endrer eller lager sider. Følg den med mindre noen ber om noe annet.

Visuell fasit er designcanvaset: https://claude.ai/code/artifact/257f5489-7bc8-4d8a-b1c6-af8b416638a2

## Grunntanke

Siden skal føles som en ekte klubb med ekte folk, ikke en mal. Alt vi lager skal være spesifikt for Stovner Frisbeeklubb.

1. **Ekte innhold først.** Bruk ekte bilder fra banene og ligakveldene, ekte navn, resultater og ace pot. Finn aldri på tall, navn eller sitater. Mangler noe, skriv en tydelig plassholder i klammer, f.eks. `[Navn]` eller `[XXX] kr`.
2. **Skriv som klubben snakker.** Kort, varmt og konkret: «Ta med Vipps, discene dine og godt humør.» Ingen markedsføringsspråk.
3. **Færre bokser.** Bruk ren tekst på bakgrunnen, linjer mellom rader og store overskrifter. Kort og fargede felt brukes bare for det som skal skille seg ut (CTA, påmelding, «Fra forrige onsdag»).
4. **Én tydelig handling per seksjon.** Påmelding og «Bli medlem» skal alltid være lette å finne.
5. **Asymmetri framfor like kolonner.** La én ting dominere. Bilder kan forskyves (f.eks. midterste bilde 48px ned).
6. **Unngå AI-preg.** Ikke ↗-piler på alle lenker, ikke gradienter, ikke emoji, ikke fremdriftslinjer på alt. Én fremdriftslinje der den betyr noe (ledige plasser).

## Farger

| Token | Hex | Bruk |
|---|---|---|
| `bg` | `#F2F0E8` | Sidebakgrunn (varm papirtone) |
| `ink` | `#1A1F1B` | Brødtekst og overskrifter |
| `green` | `#1F3D2B` | Toppseksjon, bunntekst, mørke felt, admin-meny |
| `green-2` | `#2E5440` | Bildeplass og flater på mørkegrønt |
| `on-green` | `#C9D8CC` | Sekundær tekst på mørkegrønt |
| `clay` | `#C2562A` | Primærknapper, datoer, aktive markeringer (hvit tekst) |
| `peach` | `#E8A27C` | Knapper og banner på mørk bakgrunn (mørk tekst) |
| `line` | `#D6D2C4` | Skillelinjer |
| `panel` | `#E6E1D0` | Fremhevede seksjoner |
| `muted` | `#4A524C` | Sekundær tekst på lys bakgrunn |

Logoen er svart-hvit: hvit på `green`, svart på `bg`.

### Mørk modus (bare nettsiden, ikke admin)

Fargene er CSS-variabler med lys verdi som standard. Klassen `.dark` på sidens rotelement bytter dem. Standard er å følge systemet (`prefers-color-scheme`). Månen/sola i toppmenyen overstyrer valget.

| Variabel | Lys | Mørk |
|---|---|---|
| `--bg` | `#F2F0E8` | `#141A16` |
| `--ink` | `#1A1F1B` | `#ECEAE2` |
| `--muted` | `#4A524C` | `#B3BBB4` |
| `--muted2` | `#3B423D` | `#C9CFC9` |
| `--muted3` | `#6B7068` | `#9AA29B` |
| `--line` | `#D6D2C4` | `#34413A` |
| `--panel` | `#E6E1D0` | `#1F2823` |
| `--ph` (bildeplass) | `#D9D4C3` | `#26322B` |
| `--link` | `#1F3D2B` | `#A8D5B5` |
| `--clay-text` (datoer, aktiv meny) | `#C2562A` | `#F0936A` |

Disse er like i begge modusene: `green` (toppseksjon og bunntekst), `clay` som knappefarge med hvit tekst, og `peach` med mørk tekst (`#1A1F1B`). Seksjoner med fast farge setter alltid sin egen tekstfarge, så de ikke arver lys tekst i mørk modus.

Admin bruker samme farger, med `#F4F3EE` som bakgrunn og hvite kort (`#FFFFFF`, kant `#E0DCCF`).

## Typografi

- **Overskrifter:** Bricolage Grotesque, vekt 800, tett linjeavstand (0.95–1.1), litt negativ sporing på de største.
- **Brødtekst:** Source Sans 3, 18px på nettsiden og 16px i admin, linjeavstand 1.55.
- **H1:** `clamp(52px, 10vw, 96px)` så den krymper på mobil.
- **Små etiketter:** 15–16px, fet, versaler, sporing 0.04em, farge `clay` eller `peach`.

## Komponenter og mønstre

- **Toppmeny:** logo og klubbnavn til venstre, lenker og en `clay`-knapp «Bli medlem» til høyre. Under 640px vises bare logo, «Bli medlem» og menyknapp. Aktiv side får en 3px `clay`-strek under.
- **Bunntekst:** mørkegrønn, fire kolonner (klubb, kontakt, følg oss, grasrotandel).
- **Knapper:** pilleform (`border-radius: 999px`), minst 44px høye, fet tekst.
- **Lister over runder og arrangementer:** rader med dato i Bricolage og `clay`, tittel og én linje beskrivelse, skillelinje under.
- **Påmelding:** vises når man klikker «Meld på» på en runde. Pris, starttid, innsjekk og plasser står i påmeldingsboksen, ikke som egne faktabokser på siden.
- **Statusbanner:** `peach` stripe under toppmenyen, f.eks. vinterpause. Styres fra admin.
- **Bilder:** reserverte plasser med fast forhold (4:5 hero, 3:2 baner, 3:4 bildestripe). På mobil blir bildestripen en rad man sveiper sidelengs.

## Admin

- Mørkegrønn sidemeny, hvite kort på lys bakgrunn.
- Nytt arrangement: velg type først (enkelt, liga, ukentlig), og skjemaet tilpasser seg. Ligarunder genereres automatisk fra første dato og antall runder.
- Forhåndsvisning av hvordan det ser ut på nettsiden vises ved siden av skjemaet og oppdateres mens man skriver.
- Sjekkliste før publisering. «Publiser» stopper hvis noe mangler.
- Statusmerker: grønt `#DDEBE1`/`#14381F` for publisert, oransje `#F7E3D6`/`#7A2E0E` for utkast.

## Tilgjengelighet

- Tekstkontrast minst 4.5:1, også for små grå etiketter.
- Ekte `<button>`, `<a>` og `<label>` + `<input>`. Ikke klikkbare `div`-er.
- Trykkflater minst 44px.
- Ikonknapper har `aria-label`.
- Alt skal fungere på mobil: menyer stables, tabeller scroller i egen boks.

## Ikke gjør

- Ikke finn på fakta, priser, datoer eller navn.
- Ikke legg alt i kort.
- Ikke bruk andre fonter eller farger uten at det er bestemt.
- Ikke bruk bilder av offentlige personer eller stockbilder.

## I koden

- Fargene ligger som variabler i `src/app.css` og kan brukes som Tailwind-klasser: `bg-bg`, `text-ink`, `text-muted`, `border-line`, `bg-panel`, `bg-ph`, `text-link`, `text-clay-text`, `bg-green`, `text-on-green`, `bg-clay`, `bg-peach`.
- Ferdige klasser: `.h1`, `.h2`, `.h3`, `.date`, `.label`, `.btn` med `.btn-clay`, `.btn-peach` eller `.btn-outline`, `.link`, `.ph` (bildeplass) og `.wrap` (maks 1160px).
- Fonter lastes fra egen server via `@fontsource-variable`, ikke fra Google Fonts.
- Felles komponenter: `Nav`, `Footer`, `StatusBanner`, `PageHeader`, `EventRow` og `Disclosure`.
- **Kontrast:** lys `--clay-text` er `#AD4A21` og lys `--muted3` er `#646961`, ikke verdiene i tabellen. Verdiene i tabellen gir under 4.5:1 mot `bg` for små tekster. Knappefargen `clay` er uendret.
- På nettsiden vises aldri plassholdere i klammer. Mangler vi innholdet, skjuler vi seksjonen.
- Statusbanneret viser automatisk «Pågår nå» eller «I morgen» når et arrangement bruker en av banene. Ellers viser det banestatus fra admin («Stengt» eller «Vinterstengt»), som bygget skriver til `src/lib/data/innhold/course-status.json`.
- Admin-klassene (`.admin`, `.a-card`, `.a-in`, `.a-btn` osv.) ligger i `@layer components` i `src/app.css`, så Tailwind-klasser kan overstyre dem.
- Gamle `--color-*`-variabler finnes bare for Norges cup-siden. Ikke bruk dem andre steder.

## Prosess for hver endring

1. Sjekk endringen mot reglene over, og skriv én linje om hvordan den holder seg innenfor dem.
2. Bryter den en regel, si fra og spør eier før du bygger.
3. Større endringer: lag en skisse eller mockup først og få den godkjent.
4. Etter endringen: se den endrede siden på desktop og mobil, i lys og mørk modus, med Playwright. Slett skjermbildene etterpå.

## Beslutningslogg

| Dato | Beslutning |
|---|---|
| 2026-11-05 | Ingen tallstripe («grunnlagt 1985, 2 baner, 18 hull …»). |
| 2026-11-05 | Ingen karusell. |
| 2026-11-09 | Arrangementssider på egne subdomener (først nc.stovnerfrisbee.no) har eget uttrykk: vimpler, stor tittel, tekst over bildet, logo som arrangør. Gjelder bare disse sidene. |
| 2026-11-10 | Hull-tegningen på «Ny til discgolf» bruker fargene fra hullskiltene på banen (gress-grønn, tre-grønn, gul, grå). Unntaket gjelder bare denne tegningen, og den beholder lyse farger i mørkt tema. |
| 2026-12-18 | Nytt design etter designcanvaset. Mørk modus beholdes. Kontakt og For medlemmer flyttes fra toppmenyen til bunnteksten. Statusbanner fra admin og selve admin kommer i senere prosjekter. |
| 2026-12-19 | Admin på `/admin` etter designcanvaset, bare lyst tema. Banestatus og statusbanneret styres fra admin. |

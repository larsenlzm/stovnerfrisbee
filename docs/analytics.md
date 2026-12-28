# Analytics

Bruksstatistikk med PostHog (EU, uten cookies). Mål: måle så mye som er nyttig for å vite hva vi skal forbedre. Hvilke knapper og kort som brukes, hvor folk går videre (eksternt og internt), hvem som trykker «Bli medlem» og går videre til Spond, hvilke resultater som leses og hvilke sider som ikke finnes.

## Oppsett

- Koden ligger i `src/lib/analytics.ts` og startes fra `src/hooks.client.ts`.
- Prosjektnøkkelen (`phc_...`) settes som `PUBLIC_POSTHOG_KEY` i Vercel (Production). Den er en offentlig nøkkel som uansett sendes til alle besøkende, så den er ikke hemmelig. Etter endring må det deployes på nytt.
- Lokal `.env` trengs ikke: sporing er kun på for `stovnerfrisbee.no`, `www.stovnerfrisbee.no` og `nc.stovnerfrisbee.no` (Norges Cup-siden), så lokal utvikling og forhåndsvisninger telles aldri.
- Data går via en proxy på `/sf-data` (`src/hooks.server.ts`) for å komme rundt annonseblokkere.
- `cookieless_mode: 'always'`: ingen cookies eller localStorage, så vi trenger ikke samtykkebanner. PostHog kjenner igjen en besøkende i løpet av samme døgn med en hash av IP og nettleser, men ikke fra dag til dag. Krever **Enable cookieless tracking** under Settings → Project → Web analytics, ellers forkastes hendelsene. Proxyen sender `x-forwarded-for` videre, så hashen får riktig IP. Det gir ingen personprofiler, så anonyme hendelser kan ikke slettes enkeltvis via persons-API-et.

## Slå av sporing i egen nettleser

- `?notrack` på en hvilken som helst adresse slår av sporing i denne nettleseren (lagres i localStorage som `sf-notrack`).
- `?track` slår den på igjen.
- Når sporing er slått av slik, vises en rød strek øverst på siden. Besøkende ser den aldri.
- `?notrack` stopper også Vercel Analytics (`beforeSend` i `src/routes/+layout.ts`).
- `?notrack` lagres per domene (localStorage), så den må settes separat på `nc.stovnerfrisbee.no`.
- `/admin` spores aldri: PostHog dropper hendelsene i `before_send` (`src/lib/analytics.ts`), og Vercel Analytics i `beforeSend`.

## Hendelser

| Hendelse | Når | Egenskaper |
|---|---|---|
| `$pageview` | Sidevisning (også ved navigering i appen) | standard |
| `outbound_click` | Klikk på lenke til annet domene | `destination`, `href`, `from_path`, `location`, `label`, `event_title` |
| `member_cta_click` | Klikk på lenke til `/bli-medlem` | `href`, `from_path`, `location`, `label` |
| `calendar_click` | Klikk på «Legg i kalenderen» eller «Google Kalender» (`data-calendar`) | `href`, `from_path`, `location`, `label`, `method` (`ics`/`google`) |
| `internal_click` | Klikk på intern lenke (ikke `/bli-medlem`) | `to_path`, `to_hash`, `href`, `from_path`, `location`, `section`, `label`, `event_title` |
| `contact_click` | Klikk på `mailto:` eller `tel:` | `method` (`email`/`phone`), `address`, `from_path`, `location`, `section`, `label` |
| `theme_toggle` | Bytte mellom lys og mørk modus | `to` (`light`/`dark`), `source` (`header`/`mobile-menu`) |
| `mobile_menu_open` | Åpne menyen på mobil | `from_path` |
| `ended_events_toggle` | «Vis flere»/«Vis færre» under Avsluttede på Arrangementer | `open` |
| `disclosure_toggle` | Åpne eller lukke en sammenleggbar seksjon (For medlemmer, «Når du har spilt litt» på Ny til discgolf) | `id`, `title`, `open` |
| `results_view` | Bytte divisjon, visning eller runde på resultatsiden | `event_title`, `division`, `view`, `round` |
| `page_error` | Feilside vises (404 o.l.) | `status`, `path`, `referrer` |

Alle hendelser har superegenskapen `theme` (`light`/`dark`), så vi ser hvor mange som bruker mørk modus. Alle lenkeklikk har `section`: nærmeste `data-track-section` (`header`, `mobile-menu`, `footer`, `hero`, `page-header`, `status-banner`, `toc` for «På denne siden» på Ny til discgolf), ellers id-en til seksjonens overskrift (`aria-labelledby`, f.eks. `det-skjer`, `baner`, `bli-med`).

`$pageleave` (på) gir hvor langt ned folk scroller (`$prev_pageview_max_scroll_percentage`) og tid på siden. Heatmaps og web vitals er slått på i prosjektet.

Merking i markup:

- `nc.stovnerfrisbee.no` deler stier med hovedsiden (f.eks. `/`), så filtrer eller del opp på `$host` i innsikter.
- Kalenderlenkene på Norges Cup-siden har `location` `nc-ics` og `nc-google`.
- `data-track="<navn>"` på en lenke gir `location` (f.eks. `nav` for «Bli medlem» i toppmenyen, `frontpage-hero` for «Ny til discgolf? Start her», `frontpage-live` og `frontpage-closed` for statusstripen, `frontpage-membership`, `footer-grasrot`, `bli-medlem-spond`, `banene-status` for statuslinjen på Banene). Uten den brukes sidens sti.
- Endret i redesignet desember 2026: `nav-desktop` og `nav-mobile-menu` ble til `nav` (knappen står nå i toppmenyen på alle skjermbredder; bruk `$device_type` for å skille). `frontpage-hero` satt før på «Bli medlem» og sitter nå på «Ny til discgolf? Start her».
- `data-track-section="<navn>"` på et område gir `section` på alle lenkeklikk inni det.
- `data-calendar="ics|google"` på kalenderlenker gir `calendar_click` med `method`. Slike lenker telles ikke i tillegg som `outbound_click`.
- `data-event="<tittel>"` på en arrangementskort gir `event_title` på klikk inni kortet.

Nye lenker spores automatisk (eksterne, interne og e-post), med `section` fra området de står i. Legg til `data-track` bare når samme lenke finnes flere steder i samme seksjon og vi vil skille dem. For knapper og andre ting som ikke er lenker: kall `track('navn', { … })` fra `$lib/analytics` og legg hendelsen i tabellen over.

## Dashboard

[«Stovner Frisbee – nettsiden»](https://eu.posthog.com/project/348042/dashboard/1190868) (id 1190868, festet) er hovedoversikten. Alle ruter viser siste 30 dager.

- **Øverst (fra 2026-12-08):** besøk, besøk per dag, klikk til Spond, medlemstrakten «Bli medlem» → Spond, mobil eller PC, mest besøkte sider, trafikkilder, «Bli medlem»-klikk etter plassering (`location`), utgående klikk etter mål og klikk per arrangement.
- **Gruppen «Hvordan folk bruker sidene» (fra 2026-12-18):** klikk på forsiden (SQL-tabell med `section`, `label` og type), nybegynnertrakten forside → Ny til discgolf → «Bli medlem», interne klikk etter `section`, hvor folk går videre (`to_path`) og hvor langt ned folk scroller per side (`$pageleave`).
- **Gruppen «Detaljer» (fra 2026-12-18):** e-postklikk, lys eller mørk modus (`theme`), knapper og menyer, hva folk åpner på For medlemmer, divisjoner på resultatsiden og sider som ikke finnes (404).

Rutene for hendelsene fra redesignet (`internal_click`, `contact_click`, `theme`, `section` osv.) er tomme til redesignet er lansert. Utgangspunkt før lansering (siste 30 dager per 2026-12-18): 1 av 77 som besøkte forsiden gikk videre til «Ny til discgolf», og folk scrollet i snitt rundt 20 % ned på «Bli medlem».

Ny hendelse eller ny `data-track`? Legg den i tabellen over, og legg til en rute på dashboardet hvis den skal følges over tid.

## Tratter og spørsmål

Nummer 1 og 4 ligger allerede på dashboardet. Resten kan bygges når det er nok trafikk.

1. «Bli medlem»-klikk (`member_cta_click`) → `/bli-medlem` → utgående klikk til Spond (`location` `bli-medlem-spond`).
2. `/arrangementer` → `outbound_click`, fordelt på `destination` og `event_title`.
3. Forsiden: `internal_click` fordelt på `section` og `label`. Hvilke deler av forsiden fører folk videre?
4. Nybegynnere: `/` → `/ny-til-discgolf` (`frontpage-hero`) → `/banene` eller `/bli-medlem`.
5. `page_error` fordelt på `path` og `referrer`, for å finne døde lenker.

## Prosjekt

- Nytt PostHog-prosjekt «Stovner frisbee no» (EU, id 348042) fra 2026-11-13, med cookieless tracking og tidssone Europe/Oslo. Det gamle prosjektet fra 2026-11-05, med testklikk fra localhost, er slettet.
- `posthog-js` 1.467.0 (oppdatert 2026-12-18).
- Prosjektinnstillinger: autocapture av, heatmaps og web vitals på, session recordings av. Authorized URLs: `stovnerfrisbee.no`, `www.stovnerfrisbee.no` og `nc.stovnerfrisbee.no`.
- De første hendelsene (2026-11-13 ca. kl. 09:48–09:52) er testbesøk på `/banene` og `/arrangementer`.

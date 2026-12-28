# Redigere innholdet i admin

Arrangementer, styret og banestatus redigeres på **www.stovnerfrisbee.no/admin**. Del 1 er for dem som redigerer. Del 2 beskriver oppsettet.

## Del 1: For redaktører og godkjennere

### Logge inn

Gå til www.stovnerfrisbee.no/admin og logg inn med Google-kontoen din i klubbens Workspace (`navn@stovnerfrisbee.no`). Bare adresser som står på listen over redaktører eller godkjennere, slipper inn.

### Roller

- **Redaktør:** lager og endrer arrangementer, styremedlemmer og banestatus, og sender dem til godkjenning.
- **Godkjenner:** kan alt en redaktør kan, og publiserer, sender tilbake og tar ned.

### Slik går en endring

1. Du lager eller endrer noe og trykker **Lagre utkast**. Ingen ser det på nettsiden.
2. Er du fornøyd, trykker du **Send til godkjenning**. Det vises under «Venter på godkjenning» på oversikten. Admin sender ingen e-post, så send en melding til en godkjenner.
3. En godkjenner trykker **Publiser**, eller **Send tilbake**.
4. Etter publisering bygges nettsiden på nytt. Endringen er ute etter 1–2 minutter.

Det som allerede er publisert, blir stående på nettsiden mens du endrer.

**Publisere flere på én gang:** godkjennere ser kortet «Ikke publisert» på oversikten. Det viser alt som ikke er ute på nettsiden. Det som er sendt til godkjenning og dine egne utkast er valgt på forhånd, andres utkast ikke, siden de kan være uferdige. Trykk **Publiser valgte**, så publiseres alt samlet og nettsiden bygges én gang. Det som har feil, kan ikke velges, og feilen står under.

| Merke | Betyr |
|---|---|
| Utkast | Ny, aldri publisert |
| Endret, ikke sendt | Publisert, med endringer som ikke er sendt |
| Venter på godkjenning | Sendt, en godkjenner må se på den |
| Venter: ta ned | Noen har bedt om at den tas ned |
| Publisert | Ute på nettsiden |
| Tatt ned | Fjernet fra nettsiden, men ligger i admin |

### Arrangementer

- Velg først type: **Enkeltarrangement**, **Liga** eller **Ukentlig**.
- For en liga skriver du første dato og antall runder, så lages én runde hver uke. Du kan endre en dato eller merke en runde som **Avlyst**.
- **PDGA** velges i nedtrekket med nivå (L, C, B eller A-tier), eller «PDGA (nivå ikke satt)». Det gir kategorien PDGA på nettsiden, så PDGA finnes ikke blant kategoriene.
- **Egen datotekst** bør stå tom. Da lager nettsiden teksten fra datoene, for eksempel «29.–30. mai 2027» eller «Onsdager 28. apr – 16. jun» for ligaer, og teksten følger med når datoene endres. Skriv bare egen tekst når den automatiske ikke passer, for eksempel «Hver torsdag 17:30–20:30».
- **Lenke** kan stå tom. Da viser nettsiden «Mer info kommer».
- Beskrivelsen bør være under 140 tegn. Lengre tekst går, men admin varsler.
- Forhåndsvisningen viser arrangementet slik det blir på nettsiden.
- **Kopier fra i fjor** i listen lager utkast med samme oppsett og datoene flyttet ett år frem. Lenker og resultater tas ikke med.
- For at en ukentlig runde skal vises som «spilles i dag», må banen være valgt.

### Banestatus

Velg **Åpen**, **Stengt** eller **Vinterstengt** for hver bane, med en kort melding og eventuelt fra- og til-dato. Status som ikke er åpen, vises som en stripe øverst på nettsiden og på /banene. Arrangementer på banen i dag eller i morgen går foran.

### Styret

Rekkefølge, navn, rolle, e-post og bilde. Bildet kan være JPG, PNG eller WebP på opptil 15 MB, og blir beskåret til et kvadrat på 400 × 400.

### Ta ned noe

Trykk **Ta ned** nederst på siden. En godkjenner fjerner det med en gang. En redaktør sender en forespørsel, som en godkjenner må publisere. Historikken nederst på hver side viser hvem som gjorde hva.

## Del 2: Oppsett

### Slik henger det sammen

- Innholdet ligger i en Postgres-database hos **Neon** (gratisnivået), koblet til Vercel-prosjektet.
- Admin er en del av SvelteKit-appen under `/admin`. Innlogging går via **Auth.js** med Google, og tilgang styres av to e-postlister.
- Nettsiden er fortsatt statisk. Ved hvert bygg kjører `npm run content:pull`, som henter det publiserte innholdet og skriver `src/lib/data/innhold/*.json` og `static/styret/*.jpg`. Når noe publiseres, kaller admin en Vercel deploy hook, og bygget starter.
- Hver publisering starter sitt eget bygg, så ingen endring kan falle mellom to bygg.
- Filene i `src/lib/data/innhold/` sjekkes inn som reservekopi. Lokalt uten database bruker siden dem. På Vercel stopper bygget heller enn å bruke en gammel kopi, og forrige versjon av nettsiden blir stående.
- Tabellene lages og endres av SQL-filene i `db/migrations/`. Bygget kjører `npm run db:migrate` før `content:pull`, så en ny migrering kjøres mot produksjonsdatabasen ved neste deploy fra `main`. Hver fil kjøres én gang, i en transaksjon, og to bygg samtidig venter på hverandre. Feiler en migrering, stopper bygget og forrige versjon av nettsiden blir stående. Preview-bygg kjører migreringen mot sin egen Neon-kopi først, så den testes der før `main`.

### Miljøvariabler i Vercel (Production)

| Variabel | Hva | Sensitive |
|---|---|---|
| `DATABASE_URL` (og de andre `PG*`/`POSTGRES_*`) | Satt av Neon-integrasjonen | Ja |
| `AUTH_SECRET` | Tilfeldig streng som låser innloggingsøkten | Ja |
| `AUTH_GOOGLE_ID` | Client ID fra Google Cloud | Nei |
| `AUTH_GOOGLE_SECRET` | Client secret fra Google Cloud | Ja |
| `APPROVER_EMAILS` | Godkjennere, kommaseparert | Nei |
| `ADMIN_EMAILS` | Redaktører, kommaseparert. Kan mangle | Nei |
| `DEPLOY_HOOK_URL` | Deploy hook «admin-publisering» mot `main` | Ja |

Innloggings- og hook-variablene finnes bare i Production. Admin-innlogging virker derfor ikke på preview-bygg, og en publisering i en preview kan aldri bygge den ekte nettsiden. Endringer i variablene gjelder fra neste bygg.

### Google-innlogging

OAuth-klienten ligger i Google Cloud-prosjektet **stovnerfrisbee nettside**, under Google Auth Platform → Clients. Målgruppen er **Internal**, så bare kontoer i klubbens Workspace kan logge inn. Godkjente redirect-adresser:

- `https://www.stovnerfrisbee.no/auth/callback/google`
- `https://stovnerfrisbee.no/auth/callback/google`
- `http://localhost:5175/auth/callback/google`

### Bytte redaktører og godkjennere

Endre `APPROVER_EMAILS` eller `ADMIN_EMAILS` i Vercel og bygg på nytt (Deployments → Redeploy). Bruk personens egen innloggingsadresse i Workspace, ikke et alias som `styret@`.

### Lokal utvikling

1. Lag en egen branch i Neon (for eksempel `dev`) og legg tilkoblingen i `.env` som `DATABASE_URL`. Bruk aldri produksjonsdatabasen lokalt.
2. Sett `ADMIN_DEV_EMAIL` og `APPROVER_EMAILS` til samme adresse, og `AUTH_SECRET` til hva som helst. Da hopper admin over innloggingen lokalt. `ADMIN_DEV_EMAIL` virker aldri i produksjon.
3. `npm run dev -- --port 5175`, og åpne http://localhost:5175/admin.

Uten `DATABASE_URL` bruker admin et minnelager fylt fra reservekopien, og alt forsvinner ved omstart. Publisering lokalt starter aldri et bygg, fordi `DEPLOY_HOOK_URL` ikke er satt.

### Sikkerhetskopi

GitHub Action-en **Sikkerhetskopi av databasen** (`.github/workflows/db-backup.yml`) tar en kopi hver mandag og lagrer den kryptert som artefakt i 90 dager. Repoet er offentlig, så kopien krypteres med `BACKUP_PASSPHRASE`. Passordet ligger i passordhvelvet.

Neon har i tillegg gjenoppretting til et tidspunkt de siste dagene.

Oppsett, én gang. På GitHub: repoet → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**:

| Secret | Verdi |
|---|---|
| `BACKUP_DATABASE_URL` | Den direkte tilkoblingen til `main`-branchen i Neon (`DATABASE_URL_UNPOOLED` i Vercel, eller **Connect** i Neon med «Connection pooling» av). Vertsnavnet skal ikke inneholde `-pooler` |
| `BACKUP_PASSPHRASE` | Et langt tilfeldig passord, for eksempel fra `openssl rand -base64 32`. Lagre det i passordhvelvet først: uten det kan ingen åpne kopiene |

Test: **Actions** → **Sikkerhetskopi av databasen** → **Run workflow**. Etter et minutt skal kjøringen være grønn og ha artefakten `db-<nummer>`. Mangler en secret, stopper kjøringen med en melding om hvilken.

Gjenopprette fra en artefakt:

```bash
openssl enc -d -aes-256-cbc -pbkdf2 -iter 200000 -in backup.dump.enc -out backup.dump
pg_restore --no-owner --clean --if-exists -d "<tilkobling til en ny Neon-branch>" backup.dump
```

Gjenopprett til en ny branch først, sjekk innholdet, og bytt så.

### Tidligere: Google-regnearket

Fram til 19. desember 2026 ble innholdet redigert i Google-regnearket «Stovner Frisbee – nettsideinnhold» og hentet med en tjenestekonto. Innholdet ble flyttet til databasen samme dag. Koden for regnearket, Apps Script, deploy hooken for arket og variablene `GOOGLE_SERVICE_ACCOUNT_JSON` og `CONTENT_SHEET_ID` er fjernet. Drive-mappen «stovnerfrisbee.no admin» med arket og styrebildene, og tjenestekontoen, ble slettet 28. desember 2026.

### Når noe går galt

- **Bygget stopper med «DATABASE_URL må være satt på Vercel»:** Neon-integrasjonen er koblet fra, eller variabelen er fjernet. Sjekk i Vercel.
- **Publisert, men ikke på nettsiden:** se Deployments i Vercel. Feiler bygget, står feilen i loggen. Admin sier også fra hvis deploy hooken ikke svarte.
- **Noen kommer ikke inn:** sjekk at adressen står på riktig liste, at det er kontoens hovedadresse, og at det er bygget på nytt etter endringen.

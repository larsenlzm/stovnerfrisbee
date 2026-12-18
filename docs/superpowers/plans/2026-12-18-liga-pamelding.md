# Ligapåmelding med Vipps: implementeringsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Spillere melder seg på ligarunder på `liga.stovnerfrisbee.no` (rute `/liga`) og betaler med Vipps uten konto. Arrangører styrer deltakere, PDGA-uttrekk og premier i `/liga/admin`.

**Architecture:** Server-ruter i den eksisterende SvelteKit-appen på Vercel. Ren forretningslogikk ligger i `src/lib/liga/` og testes uten nettverk. Servertilgang (Postgres, Vipps, e-post) ligger i `src/lib/server/` bak små grensesnitt, så tjenestelaget kan testes med falske implementasjoner i minnet. Vipps-status hentes alltid med GET. Webhook og cron er bare utløsere.

**Tech Stack:** SvelteKit 2 / Svelte 5, Tailwind 4, Vitest, `@neondatabase/serverless`, `@auth/sveltekit` (Google), Vipps ePayment API, Resend (HTTP), `xlsx` (finnes fra før).

**Spec:** `docs/superpowers/specs/2026-12-18-liga-pamelding-design.md`

## Global Constraints
- All tekst på siden er norsk bokmål. Ligasidene følger designet «D · Mer ekte» (unntak i beslutningsloggen i `docs/design-principles.md`, 2026-12-18); ellers gjelder designprinsippene: bare farger og skrift fra `src/app.css`, én fylt knapp per seksjon, lyst og mørkt tema.
- Ingen innlogging for spillere. Admin har Google-innlogging, begrenset til `ADMIN_EMAILS` (kommaseparert).
- Beløp lagres i hele kroner i databasen og sendes til Vipps i øre (`kr * 100`).
- Standard for nye ligaer: pris 100 kr, fordeling `{ roundPrize: 30, acePot: 10, seasonPrize: 20, fees: 20, club: 20 }`, maks 90 spillere.
- Standard påmeldingsvindu: åpner kl. 08:00 mandagen før spilledagen og stenger kl. 17:00 på spilledagen, Oslo-tid.
- En påmelding er `confirmed` først når Vipps-betalingen er capturet, eller når admin har registrert kontant betaling.
- Vipps-miljø styres av `VIPPS_ENV` (`test` gir `https://apitest.vipps.no`, `prod` gir `https://api.vipps.no`).
- Nye miljøvariabler dokumenteres i `.env.example`: `DATABASE_URL`, `VIPPS_ENV`, `VIPPS_CLIENT_ID`, `VIPPS_CLIENT_SECRET`, `VIPPS_SUBSCRIPTION_KEY`, `VIPPS_MSN`, `RESEND_API_KEY`, `MAIL_FROM`, `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET`, `ADMIN_EMAILS`, `CRON_SECRET`, `PUBLIC_SITE_URL`.
- Commit-meldinger på norsk i formen «Liga: …», og de avsluttes med `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Merge aldri til main uten eksplisitt beskjed.

## Review Focus
- **Siste plass tas av to samtidig:** to spillere betaler for den siste plassen. Den som blir autorisert sist, skal ikke trekkes. Reservasjonen kanselleres, påmeldingen får status `full`, og spilleren ser en tydelig melding. Testes i Task 4.
- **Samme Vipps-hendelse kommer flere ganger:** webhook, retur-side og cron kaller `syncPayment` for samme referanse. Det skal bare gi én capture, én e-post og én bekreftet påmelding. Testes i Task 4.
- **Betaling fullført etter at påmeldingen stengte:** autorisering etter `closesAt` kanselleres og spilleren får beskjed. Testes i Task 4.
- **Avlyst runde med blanding av Vipps, kontant og ventende:** Vipps-betalinger refunderes, ventende reservasjoner kanselleres og kontantbetalinger listes for manuell tilbakebetaling. Testes i Task 9.
- **Ugyldig kontonummer eller PDGA-nr.:** kontonummer må bestå mod11-kontroll (11 siffer, mellomrom og punktum tillatt), og PDGA-nr. må være bare siffer. Spilleren får feilmelding før Vipps. Testes i Task 2 og 6.

---

### Task 1: Mockup til godkjenning hos eier (STOPP til godkjent)

**Files:**
- Create (midlertidig): `src/routes/liga-mockup/+page.svelte`, `src/routes/liga-mockup/pamelding/+page.svelte`, `src/routes/liga-mockup/admin/+page.svelte`

**Interfaces:** ingen. Hardkodede data, bruker `PageHeader` og eksisterende stiler.

- [ ] **Step 1:** `/liga-mockup` viser ligaoversikten: `PageHeader` (eyebrow «Liga», tittel «Vårligaen 2027», undertittel «PDGA-liga på Stovner hver onsdag kl. 18»). Under den: neste runde (dato, «42 av 90 plasser tatt», «Påmelding stenger onsdag kl. 17»), én fylt knapp «Meld deg på», en kort liste over hva 100 kr går til, og en sammenleggbar deltakerliste per divisjon (`Disclosure`).
- [ ] **Step 2:** `/liga-mockup/pamelding` viser skjemaet: divisjon (select), navn, e-post, telefon, PDGA-nr. (valgfritt) og kontonummer for premie (valgfritt, med forklaring på én linje). Under skjemaet en Vipps-knapp i Vipps' oransje, siden Vipps' merkevareregler krever sin egen knapp, og den regnes som seksjonens fylte knapp. Vis også varianten for en spiller som er husket: «Meld på som Kari Nordmann (MA1)» og lenken «Ikke deg?».
- [ ] **Step 3:** `/liga-mockup/admin` viser rundekvelden på mobil: deltakere gruppert per divisjon med status (Vipps/kontant/ikke møtt), og knappene «Legg til spiller», «Last ned PDGA-liste» og «Avlys runde» (omriss). Vis også en premiefane med utfylte vinnere og en utbetalingsliste.
- [ ] **Step 4:** Kjør `npm run dev`. Ta skjermbilder av alle tre sidene på desktop (1280) og mobil (390), i lyst og mørkt tema, med Playwright.
- [ ] **Step 5:** Vis skjermbildene til eieren med én linje om hvordan sidene holder seg innenfor designprinsippene. **Ikke gå videre før eier har godkjent.** Juster etter tilbakemeldingene og send nye skjermbilder.
- [ ] **Step 6:** Etter godkjenning: noter valgene i spec-en under «Spilleren» og «Arrangøren», slett `src/routes/liga-mockup` og skjermbildene, og commit spec-endringen («Liga: mockup godkjent»).

### Task 2: Regler (ren logikk)

**Files:**
- Create: `src/lib/liga/types.ts`, `src/lib/liga/rules.ts`
- Test: `src/lib/liga/rules.test.ts`

**Interfaces:**
- Produces (`types.ts`):
  - `Split = { roundPrize: number; acePot: number; seasonPrize: number; fees: number; club: number }`
  - `League = { id: string; slug: string; name: string; priceNok: number; split: Split; divisions: string[]; maxPlayers: number; pdgaEventUrl: string | null }`
  - `Round = { id: string; leagueId: string; number: number; date: string /* YYYY-MM-DD */; startTime: string /* HH:MM */; opensAt: Date; closesAt: Date; status: 'open' | 'cancelled' }`
  - `Player = { id: string; token: string; name: string; email: string; phone: string; pdgaNumber: string | null; accountNumber: string | null }`
  - `RegistrationStatus = 'pending' | 'confirmed' | 'waitlist' | 'full' | 'closed' | 'cancelled' | 'expired'`
  - `Registration = { id: string; roundId: string; playerId: string; division: string; status: RegistrationStatus; method: 'vipps' | 'cash'; noShow: boolean; createdAt: Date }`
  - `PaymentState = 'CREATED' | 'AUTHORIZED' | 'CAPTURED' | 'ABORTED' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED'`
  - `Payment = { reference: string; registrationId: string; amountNok: number; state: PaymentState; updatedAt: Date }`
  - `Prize = { id: string; leagueId: string; roundId: string | null; playerId: string; kind: 'round' | 'ace' | 'season'; division: string | null; amountNok: number; paidAt: Date | null }`
- Produces (`rules.ts`):
  - `defaultWindow(date: string): { opensAt: Date; closesAt: Date }`
  - `windowState(round: Round, now: Date): 'notYetOpen' | 'open' | 'closed'`
  - `holdsSpot(reg: Registration, now: Date): boolean`, som er true for `confirmed`, og for `pending` som er yngre enn `PENDING_HOLD_MINUTES = 15`.
  - `spotsTaken(regs: Registration[], now: Date): number`
  - `isValidAccountNumber(input: string): boolean` og `normalizeAccountNumber(input: string): string` (11 siffer)
  - `isValidPdgaNumber(input: string): boolean`
  - `splitName(full: string): { first: string; last: string }`, der siste ord er etternavn.

- [ ] **Step 1: Skriv tester som feiler**

```ts
it('vinduet åpner mandag 08 og stenger spilledagen 17, Oslo-tid', () => {
  const w = defaultWindow('2027-04-28'); // onsdag, sommertid
  expect(w.opensAt.toISOString()).toBe('2027-04-26T06:00:00.000Z');
  expect(w.closesAt.toISOString()).toBe('2027-04-28T15:00:00.000Z');
});
it('vintertid gir annen UTC-time', () => {
  expect(defaultWindow('2027-03-24').closesAt.toISOString()).toBe('2027-03-24T16:00:00.000Z');
});
it('ventende påmelding holder plass i 15 min', () => {
  const t = new Date('2027-04-27T10:00:00Z');
  const reg = { status: 'pending', createdAt: new Date(t.getTime() - 14 * 60_000) } as Registration;
  expect(holdsSpot(reg, t)).toBe(true);
  expect(holdsSpot({ ...reg, createdAt: new Date(t.getTime() - 16 * 60_000) }, t)).toBe(false);
});
it('kontonummer valideres med mod11', () => {
  expect(isValidAccountNumber('1234.56.78903')).toBe(true);
  expect(isValidAccountNumber('1234 56 78904')).toBe(false);
  expect(isValidAccountNumber('123')).toBe(false);
});
it('PDGA-nr. er bare siffer', () => {
  expect(isValidPdgaNumber('123456')).toBe(true);
  expect(isValidPdgaNumber('12a')).toBe(false);
});
it('splitName tar siste ord som etternavn', () => {
  expect(splitName('Kari Anne Nordmann')).toEqual({ first: 'Kari Anne', last: 'Nordmann' });
});
```

- [ ] **Step 2:** Kjør `npx vitest run src/lib/liga/rules.test.ts`. Forventet: FAIL (modulen finnes ikke).
- [ ] **Step 3:** Implementer `types.ts` og `rules.ts`. Oslo-tid regnes med `Intl.DateTimeFormat` med `timeZone: 'Europe/Oslo'`, uten nye avhengigheter. Mod11 bruker vektene `5,4,3,2,7,6,5,4,3,2` på de 10 første sifrene.
- [ ] **Step 4:** Kjør testen igjen. Forventet: PASS.
- [ ] **Step 5:** Commit («Liga: regler for påmeldingsvindu, plasser og validering»).

### Task 3: Premieberegning (ren logikk)

**Files:**
- Create: `src/lib/liga/prizes.ts`
- Test: `src/lib/liga/prizes.test.ts`

**Interfaces:**
- Consumes: `Split`, `Registration` fra Task 2.
- Produces:
  - `paidRegs(regs: Registration[]): Registration[]`: `confirmed`, uansett om spilleren har `noShow`, fordi de har betalt.
  - `roundPrize(split: Split, regs: Registration[], division: string): number`, som er `split.roundPrize × antall betalte i divisjonen`.
  - `acePot(split: Split, roundsInOrder: { regs: Registration[]; aces: number }[]): { round: number; pot: number; perAce: number; carried: number }[]`. Potten i en runde er det som er ført videre pluss `acePot × antall betalte`. Med ace deles potten likt (heltall, rest føres videre), og videreføringen blir 0 pluss resten. Uten ace føres hele potten videre.
  - `seasonPrize(split: Split, allRoundRegs: Registration[], division: string): number`, som er `split.seasonPrize × antall betalte i divisjonen over alle runder`.
  - `seasonReport(league: League, allRoundRegs: Registration[]): { income: number; roundPrizes: number; aceIn: number; seasonPrizes: number; fees: number; club: number }`

- [ ] **Step 1: Skriv tester som feiler**

```ts
const split = { roundPrize: 30, acePot: 10, seasonPrize: 20, fees: 20, club: 20 };
it('rundepremie er 30 × betalte i klassen', () => {
  expect(roundPrize(split, [conf('MA1'), conf('MA1'), conf('MPO'), pending('MA1')], 'MA1')).toBe(60);
});
it('ace pot føres videre uten ace og deles med to ace', () => {
  const r = acePot(split, [{ regs: n(40), aces: 0 }, { regs: n(30), aces: 2 }, { regs: n(10), aces: 0 }]);
  expect(r[0]).toEqual({ round: 1, pot: 400, perAce: 0, carried: 400 });
  expect(r[1]).toEqual({ round: 2, pot: 700, perAce: 350, carried: 0 });
  expect(r[2]).toEqual({ round: 3, pot: 100, perAce: 0, carried: 100 });
});
it('oddetallspott: rest føres videre', () => {
  expect(acePot({ ...split, acePot: 5 }, [{ regs: n(3), aces: 2 }])[0]).toEqual({ round: 1, pot: 15, perAce: 7, carried: 1 });
});
it('sammenlagt er 20 × betalte i klassen over alle runder', () => {
  expect(seasonPrize(split, [conf('MA1'), conf('MA1'), conf('MA1'), conf('MPO')], 'MA1')).toBe(60);
});
it('ikke møtt teller fortsatt som betalt', () => {
  expect(roundPrize(split, [{ ...conf('MA1'), noShow: true }], 'MA1')).toBe(30);
});
```
(`conf`, `pending` og `n(k)` er små hjelpere i testfilen som lager `Registration`-objekter.)

- [ ] **Step 2:** Kjør `npx vitest run src/lib/liga/prizes.test.ts`. Forventet: FAIL.
- [ ] **Step 3:** Implementer `prizes.ts`.
- [ ] **Step 4:** Kjør testen igjen. Forventet: PASS.
- [ ] **Step 5:** Commit («Liga: premieberegning»).

### Task 4: Database, lager og påmeldingstjeneste

**Files:**
- Create: `db/migrations/001_liga.sql`, `scripts/db-migrate.ts`, `src/lib/server/liga/store.ts` (grensesnitt), `src/lib/server/liga/pg-store.ts`, `src/lib/server/liga/memory-store.ts`, `src/lib/server/liga/registration.ts`, `src/lib/server/vipps/types.ts`, `src/lib/server/vipps/fake.ts`
- Modify: `package.json` (avhengigheten `@neondatabase/serverless` og skriptet `"db:migrate": "node --experimental-strip-types scripts/db-migrate.ts"`), `.env.example`
- Test: `src/lib/server/liga/registration.test.ts`

**Interfaces:**
- Consumes: typer og `rules.ts` fra Task 2.
- Produces:
  - `VippsApi` (i `vipps/types.ts`): `createPayment(p: { reference: string; amountNok: number; description: string; returnUrl: string; phone?: string }): Promise<{ redirectUrl: string }>`, `getPayment(reference: string): Promise<{ state: 'CREATED' | 'AUTHORIZED' | 'ABORTED' | 'EXPIRED' | 'TERMINATED'; capturedNok: number; refundedNok: number }>`, `capture(reference: string, amountNok: number): Promise<void>`, `cancel(reference: string): Promise<void>`, `refund(reference: string, amountNok: number): Promise<void>`
  - `FakeVipps implements VippsApi` (i `fake.ts`): holder tilstand i minnet, `authorize(reference)` og `abort(reference)` kan styres fra testene, og den teller kallene (`calls.capture` og så videre).
  - `LigaStore` (i `store.ts`) med metodene `getLeagueBySlug`, `getLeague`, `listLeagues`, `saveLeague`, `listRounds(leagueId)`, `getRound`, `saveRound`, `getPlayerByToken`, `savePlayer`, `listRegistrations(roundId)`, `listRegistrationsForLeague(leagueId)`, `getRegistration`, `saveRegistration`, `getPayment(reference)`, `getPaymentForRegistration(registrationId)`, `savePayment`, `listPendingPayments(olderThan: Date)`, `listPrizes(leagueId)`, `savePrize` og `deletePrize`. I tillegg `withRoundLock<T>(roundId: string, fn: () => Promise<T>): Promise<T>`, som i Postgres er `pg_advisory_xact_lock` i en transaksjon og i minnet en enkel kø.
  - `registration.ts`:
    - `startRegistration(deps: { store: LigaStore; vipps: VippsApi; now: Date; siteUrl: string }, input: { roundId: string; playerToken?: string; division: string; name: string; email: string; phone: string; pdgaNumber?: string; accountNumber?: string }): Promise<{ kind: 'redirect'; url: string; playerToken: string } | { kind: 'waitlist'; playerToken: string } | { kind: 'error'; message: string }>`
    - `syncPayment(deps: { store; vipps; mailer: Mailer; now: Date }, reference: string): Promise<RegistrationStatus>`
  - `Mailer = { sendConfirmation(player: Player, round: Round, league: League, reg: Registration): Promise<void> }` (falsk versjon i testene, ekte i Task 6).

- [ ] **Step 1: Skriv tester som feiler** (`registration.test.ts`, med `MemoryStore`, `FakeVipps` og en falsk mailer)

```ts
it('gyldig påmelding gir Vipps-redirect og ventende påmelding', async () => { /* kind === 'redirect', reg.status === 'pending', payment.state === 'CREATED', beløp 100 */ });
it('autorisert betaling captures og bekreftes én gang selv om sync kalles tre ganger', async () => {
  // vipps.authorize(ref); await Promise.all([sync(ref), sync(ref), sync(ref)]);
  // expect(vipps.calls.capture).toBe(1); expect(mailer.sent).toBe(1); expect(reg.status).toBe('confirmed');
});
it('avbrutt betaling gir status cancelled og frigjør plassen', async () => {});
it('siste plass: den som autoriseres sist blir kansellert med status full', async () => {
  // maxPlayers 1, to startRegistration, begge authorize, sync begge → én confirmed, én 'full', vipps.calls.cancel === 1, capture === 1
});
it('autorisering etter closesAt kanselleres med status closed', async () => {});
it('full runde gir venteliste uten Vipps', async () => {});
it('påmelding før vinduet åpner eller etter at det stenger gir feil', async () => {});
it('ugyldig divisjon, kontonummer eller PDGA-nr. gir feil før Vipps', async () => { /* vipps.calls.create === 0 */ });
it('kjent spiller-token gjenbruker spilleren og oppdaterer feltene', async () => {});
it('samme spiller kan ikke melde seg på samme runde to ganger', async () => {});
```
Hver test skal ha ferdige asserts som i eksemplene i kommentarene.

- [ ] **Step 2:** Kjør `npx vitest run src/lib/server/liga`. Forventet: FAIL.
- [ ] **Step 3:** Skriv `001_liga.sql` med én tabell per type fra Task 2 (`league`, `round`, `player`, `registration`, `payment`, `prize`). Bruk `uuid` som primærnøkkel med `gen_random_uuid()`, unik indeks på `(round_id, player_id)` der `status` ikke er `cancelled`, `expired`, `full` eller `closed`, unik `player.token` og `payment.reference` som primærnøkkel. `db-migrate.ts` kjører filene i rekkefølge og husker dem i tabellen `schema_migrations`.
- [ ] **Step 4:** Implementer `MemoryStore`, `FakeVipps` og `registration.ts`. Vipps-referansen har formen `liga-<første 8 tegn av registration.id>-<6 tilfeldige base36-tegn>`. Spiller-token er 32 tilfeldige byte i base64url. `syncPayment` gjør, inne i `withRoundLock`:
  - Hent status fra Vipps.
  - Er `AUTHORIZED` og plassen fortsatt ledig (innenfor vinduet og med plass, der påmeldingen selv ikke telles med) → capture, sett `confirmed` og send e-post.
  - Er `AUTHORIZED` men vinduet er stengt eller runden full → kanseller i Vipps og sett `closed` eller `full`.
  - Er `ABORTED`, `EXPIRED` eller `TERMINATED` → sett `cancelled` eller `expired`.
  - Allerede `CAPTURED` eller `confirmed` → gjør ingenting.
- [ ] **Step 5:** Implementer `PgStore` med `Pool` fra `@neondatabase/serverless`, ikke HTTP-funksjonen `neon()`, fordi `withRoundLock` trenger en ekte transaksjon med `pg_advisory_xact_lock(hashtext(roundId))`. Kontrakttest: kjør de samme testene mot `PgStore` når `TEST_DATABASE_URL` er satt (`describe.skipIf(!process.env.TEST_DATABASE_URL)`).
- [ ] **Step 6:** Kjør `npx vitest run src/lib/server/liga`. Forventet: PASS (Pg-testene hoppes over uten database).
- [ ] **Step 7:** Commit («Liga: database og påmeldingstjeneste»).

### Task 5: Vipps-klient

**Files:**
- Create: `src/lib/server/vipps/client.ts`
- Test: `src/lib/server/vipps/client.test.ts`

**Interfaces:**
- Consumes: `VippsApi` fra Task 4.
- Produces: `createVipps(env: { env: 'test' | 'prod'; clientId; clientSecret; subscriptionKey; msn }, fetchFn = fetch): VippsApi`

- [ ] **Step 1: Skriv tester som feiler** med en falsk `fetchFn` som tar opp forespørslene:
  - Token hentes med `POST {base}/accesstoken/get` med headerne `client_id`, `client_secret`, `Ocp-Apim-Subscription-Key` og `Merchant-Serial-Number`, og caches til `expires_in` minus 60 sekunder.
  - `createPayment` sender `POST /epayment/v1/payments` med `Idempotency-Key` lik referansen og body `{ amount: { currency: 'NOK', value: 10000 }, paymentMethod: { type: 'WALLET' }, reference, returnUrl, userFlow: 'WEB_REDIRECT', paymentDescription }`, og returnerer `redirectUrl`.
  - `capture` og `refund` sender `{ modificationAmount: { currency: 'NOK', value } }` med en ny `Idempotency-Key` hver gang.
  - `getPayment` tolker `state` og `aggregate.capturedAmount.value` og `refundedAmount.value` fra øre til kroner.
  - Svar som ikke er 2xx kaster `VippsError` med status og body.
- [ ] **Step 2:** Kjør `npx vitest run src/lib/server/vipps`. Forventet: FAIL.
- [ ] **Step 3:** Implementer klienten. Alle kall har headerne `Merchant-Serial-Number`, `Ocp-Apim-Subscription-Key`, `Vipps-System-Name: stovnerfrisbee` og `Vipps-System-Version: 1`.
- [ ] **Step 4:** Kjør testen igjen. Forventet: PASS.
- [ ] **Step 5:** Commit («Liga: Vipps ePayment-klient»).

### Task 6: Spillersider, retur, webhook og cron

**Files:**
- Create: `src/lib/server/liga/deps.ts` (bygger `{ store, vipps, mailer }` fra miljøvariablene), `src/lib/server/mail.ts` (Resend via `fetch`), `src/routes/liga/+page.server.ts` og `+page.svelte` (oversikt), `src/routes/liga/[slug]/[runde]/+page.server.ts` og `+page.svelte` (skjema med form action `default`), `src/routes/liga/retur/[reference]/+page.server.ts` og `+page.svelte`, `src/routes/liga/pamelding/[token]/+page.server.ts` og `+page.svelte` (spillerens påmeldinger), `src/routes/api/vipps/webhook/+server.ts`, `src/routes/api/cron/vipps-sync/+server.ts`, `vercel.json` (cron hvert 5. minutt)
- Test: `src/lib/server/mail.test.ts`

**Interfaces:**
- Consumes: `startRegistration`, `syncPayment` (Task 4), `createVipps` (Task 5), `windowState` og `spotsTaken` (Task 2).
- Produces: `createMailer(env: { apiKey: string; from: string; siteUrl: string }, fetchFn = fetch): Mailer`. URL-ene `/liga/retur/<reference>` og `/liga/pamelding/<playerToken>` brukes i e-post og admin.

- [ ] **Step 1:** Test for `createMailer`: emnet er `Du er påmeldt: <liga> runde <n>`, mottaker er spillerens e-post, og teksten inneholder dato, divisjon og lenken `{siteUrl}/liga/pamelding/{token}`.
- [ ] **Step 2:** Kjør `npx vitest run src/lib/server/mail.test.ts`. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** `/liga` henter åpne ligaer og neste runde, og viser det som i den godkjente mockupen, med den offentlige deltakerlisten per divisjon (bare navn, bare `confirmed`). Navn, telefon og e-post tas fra skjemaet. Vipps-profildeling er utenfor denne planen.
- [ ] **Step 4:** Påmeldingsskjemaet følger mockupen. Klienten fyller inn felt fra `localStorage['sf-liga-spiller']` (`{ token, name, email, phone, pdgaNumber, division }`). Kontonummeret lagres aldri i nettleseren. Skjemaet viser feltfeil fra `startRegistration`. Ved `redirect` lagres token, og nettleseren sendes til Vipps. Ved `waitlist` vises en melding om at spilleren står på venteliste.
- [ ] **Step 5:** Retursiden kaller `syncPayment(reference)` og viser «Du er påmeldt», «Betalingen ble avbrutt», «Runden ble full: reservasjonen er kansellert» eller «Påmeldingen stengte før betalingen». Er status fortsatt `pending`, oppdateres siden hvert 2. sekund i opptil 20 sekunder.
- [ ] **Step 6:** Webhooken leser bare `reference` fra JSON-bodyen, kaller `syncPayment` og svarer alltid 200. Cron-endepunktet krever `Authorization: Bearer ${CRON_SECRET}` og synkroniserer `listPendingPayments(now - 2 min)`.
- [ ] **Step 7:** Sporing etter `docs/analytics.md`: hendelsene `liga_pamelding_startet` (ved innsending) og `liga_pamelding_fullfort` (på retursiden ved `confirmed`), begge med `league` og `round`.
- [ ] **Step 8:** Ende-til-ende i Vipps-testmiljøet med testnøkler fra eier. Meld på med Vipps' testbruker, kontroller at påmeldingen blir `confirmed`, at e-posten kommer, og at `/liga` viser én plass mindre. Avbryt en betaling og kontroller at påmeldingen blir `cancelled`. Kjør `npm run check` og `npm test`. Forventet: ingen feil.
- [ ] **Step 9:** Commit («Liga: påmelding og betaling for spillere»).

### Task 7: Admin-innlogging

**Files:**
- Create: `src/lib/server/auth.ts`, `src/lib/server/admin.ts`, `src/routes/liga/admin/+layout.server.ts`, `src/routes/liga/admin/+layout.svelte`
- Modify: `src/hooks.server.ts` (pakk den eksisterende `handle` inn i `sequence(authHandle, handle)` uten å endre logikken i dag), `package.json` (`@auth/sveltekit`)
- Test: `src/lib/server/admin.test.ts`

**Interfaces:**
- Produces: `isAdmin(email: string | null | undefined, allowList: string): boolean` (uten forskjell på store og små bokstaver, ignorerer mellomrom) og `requireAdmin(event): Promise<{ email: string }>`, som sender til innlogging eller gir 403.

- [ ] **Step 1:** Tester for `isAdmin`: `('Styret@X.no', 'a@b.no, styret@x.no')` gir true, `(null, …)` gir false og `('a@b.no', '')` gir false.
- [ ] **Step 2:** Kjør testen. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** Sett opp Auth.js med Google. `+layout.server.ts` kaller `requireAdmin`, og layouten viser innlogget e-post og «Logg ut».
- [ ] **Step 4:** Manuell sjekk: `/liga/admin` uten innlogging sender til Google, en e-post utenfor listen gir 403, og en e-post i listen slipper inn. Kontroller at PostHog-proxyen og videresendingene fra `hooks.server.ts` fortsatt virker (`curl -I localhost:5173/reisestotte` gir 301).
- [ ] **Step 5:** Commit («Liga: admin-innlogging med Google»).

### Task 8: Admin for liga og runder

**Files:**
- Create: `src/routes/liga/admin/+page.server.ts` og `+page.svelte` (ligaliste og «Ny liga»), `src/routes/liga/admin/[slug]/+page.server.ts` og `+page.svelte` (innstillinger og runder)
- Test: `src/lib/liga/league-form.test.ts`, `src/lib/liga/league-form.ts`

**Interfaces:**
- Produces: `parseLeagueForm(form: FormData): { ok: true; league: Omit<League, 'id'>; roundDates: string[] } | { ok: false; errors: Record<string, string> }`. `roundDates` kommer fra et tekstfelt med én dato (`YYYY-MM-DD`) per linje. Runder lages med `defaultWindow` og startTime `18:00`, og vinduet kan overstyres per runde.

- [ ] **Step 1:** Tester for `parseLeagueForm`: fordelingen må summere til prisen (30+10+20+20+20 = 100 er OK, ellers feil på `split`), divisjonene er en kommaliste trimmet til store bokstaver (`'mpo, ma1'` gir `['MPO','MA1']`), ugyldig dato gir feil på `rounds`, og slug lages fra navnet (`'Vårligaen 2027'` gir `'varligaen-2027'`).
- [ ] **Step 2:** Kjør testen. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** Lag sidene med standardverdiene fra Global Constraints ferdig utfylt. En runde som har påmeldinger, kan ikke slettes, bare avlyses (Task 9).
- [ ] **Step 4:** Commit («Liga: admin for liga og runder»).

### Task 9: Rundekvelden i admin

**Files:**
- Create: `src/lib/server/liga/admin-actions.ts`, `src/routes/liga/admin/[slug]/[runde]/+page.server.ts` og `+page.svelte`
- Test: `src/lib/server/liga/admin-actions.test.ts`

**Interfaces:**
- Consumes: `LigaStore`, `VippsApi`, `syncPayment`.
- Produces:
  - `addCashRegistration(deps, roundId, input: { name; email?; phone?; pdgaNumber?; division }): Promise<Registration>`, som gir `confirmed` med `method: 'cash'` og kan gå over maks antall (arrangøren bestemmer).
  - `moveDivision(deps, registrationId, division): Promise<void>`
  - `setNoShow(deps, registrationId, noShow: boolean): Promise<void>`
  - `removeRegistration(deps, registrationId, refund: boolean): Promise<void>` frigjør plassen og sender e-post med betalingslenke til første spiller på ventelisten (`waitlist` blir `pending` via `startRegistration`-logikken).
  - `cancelRound(deps, roundId): Promise<{ refunded: number; cancelled: number; cashToRepay: { name: string; amountNok: number }[] }>`

- [ ] **Step 1: Skriv tester som feiler**
  - `cancelRound` med 2 capturede Vipps-betalinger, 1 autorisert men ikke capturet, og 1 kontant: refund kalles 2 ganger med 100, cancel kalles 1 gang, `cashToRepay` har lengde 1, alle påmeldinger blir `cancelled` og runden får `status 'cancelled'`.
  - `cancelRound` kalt to ganger refunderer ikke på nytt (sjekker `refundedNok` fra `getPayment`).
  - `removeRegistration` med refusjon refunderer og gir første spiller på ventelisten en `pending` påmelding med ny Vipps-referanse.
  - `addCashRegistration` på en full runde lykkes.
- [ ] **Step 2:** Kjør `npx vitest run src/lib/server/liga/admin-actions.test.ts`. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** Rundesiden følger mockupen: liste per divisjon, «Legg til spiller», flytt divisjon (select), ikke møtt (avkrysning) og «Avlys runde» med bekreftelse. Etter avlysning vises listen over kontantbeløp som må betales tilbake.
- [ ] **Step 4:** Commit («Liga: rundekvelden i admin»).

### Task 10: PDGA-uttrekk

**Files:**
- Create: `src/lib/liga/pdga-export.ts`, `src/routes/liga/admin/[slug]/[runde]/pdga.xlsx/+server.ts`
- Test: `src/lib/liga/pdga-export.test.ts`

**Interfaces:**
- Produces: `pdgaRows(regs: Registration[], players: Map<string, Player>): { DivCode: string; 'First Name': string; 'Last Name': string; PDGA: string }[]` og `pdgaWorkbook(rows): Buffer` (med `xlsx`, arket `Scores`).

- [ ] **Step 1:** Tester: bare `confirmed` og ikke `noShow` tas med, sortert på divisjon og så etternavn, navnet splittes med `splitName`, og tomt PDGA-nr. blir `''`. Arbeidsboken leses tilbake med `xlsx.read` og har overskriftene `DivCode, First Name, Last Name, PDGA` i den rekkefølgen.
- [ ] **Step 2:** Kjør testen. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** Endepunktet krever admin og svarer med `Content-Disposition: attachment; filename="<slug>-runde-<n>-pdga.xlsx"`.
- [ ] **Step 4:** Be eier om en Tjing-spillereksport fra Høstligaen 2026 og sammenlign kolonnene. Hvis PDGA Tournament Manager trenger andre eller flere kolonner, legg dem til i `pdgaRows` og testen.
- [ ] **Step 5:** Commit («Liga: PDGA-uttrekk»).

### Task 11: Premier, utbetalingsliste og sesongoppgjør

**Files:**
- Create: `src/routes/liga/admin/[slug]/premier/+page.server.ts` og `+page.svelte`, `src/lib/liga/payout.ts`
- Test: `src/lib/liga/payout.test.ts`

**Interfaces:**
- Consumes: `roundPrize`, `acePot`, `seasonPrize` og `seasonReport` (Task 3), `Prize` og `LigaStore`.
- Produces: `payoutList(prizes: Prize[], players: Map<string, Player>): { name: string; accountNumber: string | null; amountNok: number; items: string[] }[]`, som summerer per spiller og bare tar med premier der `paidAt === null`. `payoutCsv(list): string` gir semikolonseparert UTF-8 med BOM og kolonnene `Navn;Kontonummer;Beløp;Gjelder`.

- [ ] **Step 1:** Tester: to premier til samme spiller slås sammen, og `items` er `['Runde 1 MA1', 'Ace runde 1']`. En spiller uten kontonummer har `accountNumber: null` og kommer øverst. Betalte premier tas ikke med. CSV-en starter med `\uFEFFNavn;Kontonummer;Beløp;Gjelder`.
- [ ] **Step 2:** Kjør testen. Forventet: FAIL. Implementer, og forventet blir PASS.
- [ ] **Step 3:** Premiesiden: per runde velger admin vinner per divisjon og hvem som har fått ace (blant de påmeldte i runden). Beløpene regnes ut og lagres som `Prize`. Etter siste runde velges sammenlagtvinnere per divisjon. Siden viser også ace-potten som går videre, utbetalingslisten, «Last ned CSV» og «Marker som betalt», som setter `paidAt`.
- [ ] **Step 4:** Sesongoppgjøret vises på samme side med `seasonReport`: inntekt, premier, gebyrer og klubbens andel.
- [ ] **Step 5:** Commit («Liga: premier og utbetalingsliste»).

### Task 12: Subdomene, personvern, sletting, lenking og dokumentasjon

**Files:**
- Create: `src/routes/personvern/+page.svelte` (eller utvid en eksisterende personvernside hvis den finnes), `docs/liga.md`
- Modify: footeren (`src/lib/components/Footer.svelte`, lenke til personvern), ligaoppføringene i regnearket via eier (lenken peker til `/liga/<slug>`), `static/sitemap.xml` (legg til `/liga`)
- Create: `src/lib/server/liga/retention.ts`, med test `retention.test.ts`
- Modify: `src/lib/events/hosts.ts` (+ `hosts.test.ts`), `src/hooks.ts`/`src/hooks.server.ts`, `vite.config.ts` (`allowedHosts`), `docs/analytics.md` (nytt domene i Authorized URLs): `liga.stovnerfrisbee.no` viser `/liga` på `/`, beholder `/liga/*`, `/api/vipps/*`, `/api/cron/*`, `/_app/`, `/sponsorer/`, `/sf-data/` og bildene siden bruker, og sender andre stier til hoveddomenet. Tester: `liga.stovnerfrisbee.no/` rerutes til `/liga`, `liga.stovnerfrisbee.no/banene` gir 308 til `https://stovnerfrisbee.no/banene`, `nc.stovnerfrisbee.no` oppfører seg som før.

**Interfaces:**
- Produces: `purgeAccountNumbers(store, leagueId): Promise<number>`, som nuller `accountNumber` for alle spillere i ligaen når alle premiene er betalt, og returnerer antallet.

- [ ] **Step 1:** Test: med én ubetalt premie slettes ingenting (0). Når alt er betalt, slettes alle kontonumrene i ligaen.
- [ ] **Step 2:** Kjør testen. Forventet: FAIL. Implementer, og forventet blir PASS. Knappen «Avslutt sesong og slett kontonumre» legges på premiesiden.
- [ ] **Step 3:** Personvernsiden forklarer hva som lagres (navn, e-post, telefon, PDGA-nr., kontonummer), hvorfor, hvor lenge, hvem som er databehandlere (Vipps, Neon, Vercel, Resend) og hvordan man ber om sletting (`styret@stovnerfrisbee.no`). Påmeldingsskjemaet lenker dit.
- [ ] **Step 4:** `docs/liga.md` er en kort rutine for styret: opprette liga, rundekvelden, PDGA-uttrekk, premier, avlysning, hvem som får tilgang (`ADMIN_EMAILS`) og hva man gjør ved betalingsfeil (sjekk Vipps-portalen og kjør cron manuelt). Lenk til den fra `CLAUDE.md` under Project.
- [ ] **Step 5:** Se forsiden, `/liga` og påmeldingen på desktop og mobil med Playwright, i lyst og mørkt tema, og meld fra hvis noe ble travlere. Slett skjermbildene etterpå. Kjør `npm run check` og `npm test`. Forventet: ingen feil.
- [ ] **Step 6:** Commit («Liga: subdomene, personvern, sletting og driftsrutine»).

Utenfor koden: eier legger `liga.stovnerfrisbee.no` til som domene i Vercel og som CNAME hos DNS-leverandøren.

## Utenfor koden (eier)
- Bestille Vipps ePayment på salgsstedet og hente test- og produksjonsnøkler.
- Opprette Neon-database via Vercel Marketplace og Google OAuth-klient. Legge inn miljøvariablene i Vercel.
- Prøverunde i mars–april. Bytte `VIPPS_ENV` til `prod` før 28.04.2027.

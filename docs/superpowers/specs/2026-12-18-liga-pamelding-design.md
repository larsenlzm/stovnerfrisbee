# Ligapåmelding med Vipps: design

## Hvorfor
Ligaene på Stovner (Vårligaen og Høstligaen, PDGA L-tier på onsdager) har til nå hatt påmelding og betaling i Tjing. Tjing tar kortbetaling via Stripe/PayPal, men ikke Vipps, og spilleren må ha konto. Av 100 kr i avgift gikk cirka 20 kr til gebyrer (Tjing, PayPal, PDGA). Arrangørene synes ingen plattform gjør ligaarrangering enkelt nok. Vi bygger derfor egen påmelding på stovnerfrisbee.no med Vipps, uten innlogging for spillerne, og med et adminområde for deltakere, PDGA-uttrekk og premier.

## Mål
- Påmelding og betaling med Vipps på mobil på under 30 sekunder, uten konto.
- Adminområde for arrangøren: deltakere, manuelle påmeldinger, avlysning, PDGA-uttrekk, premieutbetaling og sesongoppgjør.
- Klar til Vårligaen 2027 (første runde 28.04.2027).

## Ikke mål
- Scoreføring, grupper og sammenlagtliste. Dette gjøres hos PDGA: uttrekket limes inn i PDGA-scoreføringen, og resultater og sammenlagt vises på PDGA-eventsiden.
- PayPal eller kort. Kan legges til senere.
- Innlogging for spillere.

## Det som ikke må skje
- At en spiller blir stående som påmeldt uten betaling, eller betaler uten å bli påmeldt.
- At ligasidene bryter designprinsippene (`docs/design-principles.md`) utover unntaket eier har godkjent for liga.stovnerfrisbee.no (se beslutningsloggen der).
- At kontonumre og kontaktinfo ligger lagret lenger enn nødvendig.

## Måter vi vurderte
- **A. Bygge inn i dagens SvelteKit-app, Postgres og Vipps ePayment (valgt).** Én kodebase og én deploy. Ligaen ligger på `liga.stovnerfrisbee.no`, på samme måte som Norges Cup-siden ligger på `nc.stovnerfrisbee.no` (`src/lib/events/hosts.ts`): rutene ligger under `/liga`, subdomenets `/` viser `/liga`, og andre stier sendes til hoveddomenet.
- B. Egen app på subdomene. Mer drift og dobbelt design, uten gevinst.
- C. Fortsette i Tjing eller bytte til UDisc eller DGScene. Ingen av dem har Vipps, og de har høyere gebyrer.
- Lagring: Google-regnearket ble vurdert og forkastet. Det har ingen transaksjoner og tåler ikke webhooks som kommer samtidig.

Eier valgte retningen gjennom samtalen: Vipps, ingen innlogging, ace pot med, scoring hos PDGA.

## Avklart med eier
- Vipps-avtale finnes. Integrasjonen (ePayment) må bestilles og nøkler hentes.
- Ace pot er en del av avgiften. Eier vurderer det som ferdighetsbasert, på linje med hole-in-one i golf.
- Vipps kan ikke betale ut til spillere. Refusjon går bare tilbake til den som betalte. Premier betales derfor med bankoverføring fra klubbkontoen.

## Antagelser (byggerens utgangspunkt, kan justeres i admin)
- PDGA-rangeringen blir den offisielle sammenlagtlisten. Ligateksten endres fra «5 av 6 tellende».
- 100 kr per runde, fordelt 30 kr rundepremie, 10 kr ace pot, 20 kr sammenlagtpremie, 20 kr gebyrer og 20 kr klubben. Satt per liga.
- Påmeldingen åpner kl. 08 mandagen før og stenger kl. 17 på spilledagen. Maks 90 spillere, deretter venteliste.
- Ingen refusjon ved avbud. Ved avlyst runde refunderes alle via Vipps.
- Rundepremie: klassevinner får 30 kr × antall i klassen. Sammenlagt: 20 kr × antall klassedeltakere totalt. Ace pot deles ved flere ace og går videre til neste runde hvis ingen får ace.

## Spilleren
- `liga.stovnerfrisbee.no` (rute `/liga`): utseende etter designet «D · Mer ekte» (Design-canvas `https://claude.ai/code/artifact/257f5489-7bc8-4d8a-b1c6-af8b416638a2`), godkjent av eier 2026-12-18. Mørkegrønt toppbånd med velkomst og bilde, nummerert rundeliste der den åpne runden har «Meld på» som åpner et felt med plasser igjen og påmeldingsknapp, «Fra forrige onsdag» (ace pot, siste ace, klassevinnere), bildegalleri, spilledagen, hva hundrelappen går til, regler, og klubben med sponsorlogoene (Innova, We Are Disc Golf) nederst. Nettsidens egne farger, skrift, meny og footer. Lenket fra Arrangementer.
- Første gang: divisjon, PDGA-nr. (valgfritt) og kontonummer for premie (valgfritt). Navn, telefon og e-post hentes fra Vipps ved betaling hvis profildeling er mulig, ellers fra et skjema.
- Spilleren huskes i nettleseren (localStorage med en hemmelig spiller-token), så neste påmelding er «Meld på» og deretter Vipps.
- Påmeldingen er bekreftet først når Vipps-betalingen er bekreftet. Kvittering på e-post med lenke til egen påmelding.
- Offentlig deltakerliste per divisjon som bare viser navn.

## Arrangøren (admin)
- Innlogging med Google, begrenset til en liste med e-poster i miljøvariabel.
- Liga: navn, runder (datoer), pris, fordeling, divisjoner, maks antall og påmeldingsvindu.
- Runde: deltakerliste, manuell påmelding (kontant), flytt divisjon, marker ikke møtt, avlys med refusjon til alle.
- PDGA-uttrekk: Excel per runde med divisjon, fornavn, etternavn og PDGA-nr. Prosjektet har allerede `xlsx`.
- Premier: legg inn klassevinnere og eventuelle ace per runde, og sammenlagtvinnere etter sesongen. Systemet regner beløp og pott og lager en utbetalingsliste med kontonumre.
- Sesongoppgjør: inntekt, premier, gebyrer og klubbens andel.

## Teknisk
- SvelteKit-servereruter på Vercel. Postgres hos Neon via Vercel Marketplace.
- Tabeller: `league`, `round`, `player`, `registration`, `payment`, `prize`.
- Vipps ePayment: opprett betaling (WEB_REDIRECT), capture når betalingen er reservert, webhook og polling (begge kreves), refusjon ved avlysning. Test i Vipps-testmiljø.
- E-post via Resend eller tilsvarende.
- Personvern: personvernerklæring. Kontonumre slettes etter sesongoppgjøret.
- Sporing etter `docs/analytics.md` (påmelding startet og fullført).

## Overlatt til byggeren
- Valg av databasebibliotek og migrering, oppsett av Google-innlogging og e-posttjeneste.
- Nøyaktig PDGA-kolonneformat, sammenlignet med en Tjing-eksport fra 2026.
- Om Vipps-profildeling er tilgjengelig. Hvis ikke brukes skjema for navn, telefon og e-post.

## Rekkefølge
1. Eier bestiller Vipps-integrasjon og henter testnøkler. Ligasiden er godkjent; påmelding og admin følger samme uttrykk.
2. Påmelding og Vipps i testmiljø.
3. Admin, PDGA-uttrekk og premier.
4. Prøverunde med medlemmer i mars–april, deretter lansering 28.04.2027.

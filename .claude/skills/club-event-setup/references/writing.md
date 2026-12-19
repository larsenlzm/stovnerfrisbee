# Writing event texts

Texts are in **Norwegian (bokmål)** unless asked otherwise. The readers are mostly local players; if the event clearly targets visitors (B-tier, Nordic tour), offer a short English paragraph at the end.

## Tone

Warm, plain, confident. Like a club member inviting people, not a press release. Short sentences. Facts before atmosphere. No exaggerated praise ("Norges beste …") unless it's an established claim the club already uses (e.g. "Norges eldste ukentlige turnering" for Torsdagsgolfen). No emoji walls; one is fine if the person likes it.

Formats: DGScene supports `**fet**`, `*kursiv*` and plain `https://` links (they become clickable). UDisc descriptions are plain text; use line breaks, not markdown.

## DGScene tournament description

Order, each as a short paragraph (skip what's not in the event file):

1. **Invitation:** who invites to what: tier, number of days/rounds, course, start format.
2. **Layout:** which layout, and what makes it interesting. Point to the layout PDF if there is one.
3. **Classes:** list exactly the divisions in the event file. If `min_players_per_division` is set, say that classes with fewer players may be merged into a suitable class.
4. **Registration:** where, when it opens, first come first served or priority rules, when pairings/start times are published.
5. **What you get:** player pack, prizes (or "mer info om premiering kommer").
6. **Practical:** PDGA membership needed or not ("ikke krav om PDGA-medlemskap, men vi forventer at alle kan reglene"), parking, food.
7. **Contact:** TD name, and that questions go through DGScene contact.

Say each fact once. The DGScene page already shows divisions, fees, schedule and refund as structured fields, so the text shouldn't repeat fee tables; it explains and invites.

## DGScene league description

1. What it is: number of rounds, weekday, period, course, presented by whom.
2. How a round works: start format, time window, layout, handicap if any.
3. Classes and fee (per round or season), PDGA-sanctioned or not.
4. Signup: season vs per round, where, deadline per round.
5. Results/standings: where they appear, how the season total is counted (best N of M).
6. Contact.

## UDisc event description (full event, e.g. Torsdagsgolfen)

Short. Who it's for, when, how it works, how to join. Example skeleton:

```
Torsdagsgolfen er klubbens ukentlige runde på Stovner – lavterskel og åpen for alle, uansett nivå.

Hver torsdag 17:30–20:30. Fram til fellesferien spiller vi flex start: kom når det passer innenfor tidsrommet, sett sammen en gruppe eller bli med en på stedet.

Vi spiller med handicap, så alle har en sjanse. Fokus på moro, fair play og god stemning.

Parkering ved Nye Rommen skole eller gateparkering i området.
```

## UDisc notice (for DGScene events)

Two or three lines, max. Purpose: tell people on the course that it's busy that day, and where the real event is.

```
Stovner Open 2027 (PDGA C-tier) spilles på banen lørdag 29. og søndag 30. mai, kl. 09–18 begge dager. Banen er opptatt i dette tidsrommet.

Påmelding og info: https://www.discgolfscene.com/tournaments/Stovner_Open_2027
```

Always state if/when the course is occupied. That's the information casual players need.

## Admin description (stovnerfrisbee.no, stored as `texts.sheet`)

One or two sentences, under 140 characters (admin warns above that). What it is and why come. Not the date (shown separately). Examples from the site:

- "Norges eldste ukentlige turnering! Åpen for alle nivåer."
- "Årets store turnering på hjemmebanen — PDGA C-tier."
- "8 runder ligaspill på Stovner, presentert av Stovner Frisbeeklubb og Team Innova Norge."

## Final check before showing texts

- Divisions in text == `divisions` in the file (codes and count).
- Dates, weekdays and times agree (check the weekday of each date).
- Every link is the real URL, or clearly marked `[lenke kommer]` if the page doesn't exist yet.
- No sentence repeated.

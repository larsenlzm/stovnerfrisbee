# Admin on stovnerfrisbee.no

Events on the website come from the admin at **https://www.stovnerfrisbee.no/admin/arrangementer**. Full guide: `docs/innholdsredigering.md`. Never edit `src/lib/data/innhold/*.json` by hand: the build writes them from the database.

The person logs in with their own club Google account (`@stovnerfrisbee.no`). If the login page shows, ask them to log in in the open browser window, then continue.

## Add the event

Open **+ Nytt arrangement** (`/admin/arrangementer/nytt`). For a recurring event that already exists from last year, use **Kopier fra {year}** at the bottom of the list instead, then open the copy and change only what differs.

Read the form with a snapshot and map fields by their labels:

| Field | From event file |
|---|---|
| Type | Enkeltarrangement for tournaments and one-offs, Liga for DGScene leagues with rounds, Ukentlig for weekly rounds |
| Navn | `title` |
| Datoer | Enkeltarrangement: `dates.start` and `dates.end` (only for multi-day). Liga: first round and number of rounds, then fix single dates or mark rounds Avlyst. Ukentlig: weekday, first and last date |
| Bane | `course` ("Stovner Discgolfpark" or "Forsheimer DiskGolfPark") |
| Egen datotekst | leave empty: the site builds it from the dates ("Onsdager 28. apr – 16. jun" for leagues). Only fill in when that would be wrong, e.g. "Hver torsdag 17:30–20:30" |
| Kort beskrivelse | `texts.sheet` (the key keeps its old name). Aim for under 140 characters |
| Lenke | the event's main URL (DGScene for DGScene kinds, UDisc for UDisc events). Leave empty if the page doesn't exist yet: the site then shows «Mer info kommer». Never guess a URL |
| Tekst på lenken | `sheet.link_text`, or a preset button (DGScene/UDisc). Only when Lenke is set |
| Kategori | `sheet.category` without PDGA, from: Ukentlig, Liga, Turnering, DOUBLES |
| PDGA | if `sheet.category` has PDGA: the tier (L/C/B/A-tier), or «PDGA (nivå ikke satt)» if not known yet. This sets the PDGA category on the site |

For a weekly event to show as "spilles i dag", Type must be Ukentlig and Bane must be set.

## After filling

Check the preview («Slik ser det ut på nettsiden») and the checklist («Sjekkliste før publisering»). Fix anything it lists. Then press **Lagre utkast** and **Send til godkjenning**: neither makes it public. Never press **Publiser**, even if the person is an approver, unless they explicitly tell you to. Tell the person it's waiting for an approver and that admin sends no notification, so they should message an approver themselves. The site updates 1–2 minutes after publishing.

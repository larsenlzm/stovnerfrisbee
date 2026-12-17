# Club sheet (stovnerfrisbee.no)

Events on the website come from the Google Sheet **Stovner Frisbee – nettsideinnhold** (Drive folder *stovnerfrisbee.no admin*). Full guide: `docs/innholdsredigering.md`. Never edit `src/lib/data/sheet/*.json` by hand.

Find the sheet with the Google Sheets/Drive connector (search the title), or use `CONTENT_SHEET_ID` from `.env` if it's set.

## Add the row

Tab **Arrangementer**, first empty row. Write only these columns, matched by the header names in row 1 (don't rely on column letters):

| Column | From event file |
|---|---|
| Tittel | `title` |
| Startdato | `dates.start` (`yyyy-mm-dd`) |
| Sluttdato | `dates.end`, only for multi-day; for weekly leagues, the last date of the season |
| Ukedag | `dates.weekday` (weekly only, e.g. `torsdag`) |
| Datotekst | only if the auto text would be wrong, e.g. "Hver torsdag 17:30–20:30" or "Onsdager 29. apr – 17. jun" |
| Bane | `course`, exactly "Stovner Discgolfpark" or "Forsheimer DiskGolfPark" |
| Beskrivelse | `texts.sheet` |
| Lenke | the event's main URL (DGScene for DGScene kinds, UDisc for UDisc events). Leave empty if the page doesn't exist yet: the site then shows «Mer info kommer». Never guess a URL |
| Lenketekst | `sheet.link_text`, e.g. "Mer info på DGScene" / "Meld deg på". Required only when Lenke is set |
| Kategori | `sheet.category`, from: Ukentlig, Liga, Turnering, PDGA, DOUBLES |

Never touch ID, Godkjent, Publisering, Hash, Status or Fjern. They're formulas or approver-only.

For a weekly league to show as "spilles i dag", Kategori must include Ukentlig, and Ukedag, Startdato, Sluttdato and Bane must all be set.

## After writing

Read the row back and check **Status** shows `✅`. If not, fix what it says. Then tell the person the row is waiting for an approver (admin@ or td@) to tick **Godkjent**. The site updates a few minutes after that.

To change an existing event, edit its row rather than adding a new one. A new row becomes a duplicate entry.

## Known quirks

- 2026-12-16: Rows written through the Sheets connector/API don't fire the sheet's `onEditInstalled` trigger. So ID stays empty, Publisering stays empty, and no approver email is sent. That's harmless: ticking Godkjent in the sheet runs the trigger, which assigns the ID before publishing. But tell the person to notify an approver themselves (or tick Godkjent if they are one).

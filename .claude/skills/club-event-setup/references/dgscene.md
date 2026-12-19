# DGScene (Disc Golf Scene)

No public API. Everything goes through the web forms while logged in as club staff (Stovner Frisbeeklubb, club 12603). Only club staff can create tournaments.

- Club page: https://www.discgolfscene.com/clubs (search Stovner Frisbeeklubb)
- New tournament: https://www.discgolfscene.com/tournaments/post
- Course: Stovner Disc Golf Park, https://www.discgolfscene.com/course/2776/stovner-disc-golf-park
- Help: https://www.discgolfscene.com/help (Tournaments, Leagues, Online Registration for TDs)

## Prefer copying for recurring events

DGScene can copy an existing tournament: open last year's event → manage → **Copy tournament**, give a new name and date. Staff, schedule and registration setup come along. Then edit only what changed. This is far less typing than a new post, so suggest it whenever last year's event exists (find the URL in last year's event file or `src/lib/data/innhold/events.json`).

## Tournament: what to fill

Map from the event file:

| DGScene section | From event file |
|---|---|
| Overview: name, dates, location/course | `title`, `dates`, `course` |
| PDGA tier / sanctioning | `pdga.tier` (the PDGA link appears once PDGA has the event, see pdga.md) |
| Staff | `staff` (TD first) |
| Schedule | `dates.schedule` |
| Divisions & fees (NOK) | `divisions` |
| Registration: opens/closes, limit | `registration` |
| Refund policy | `registration.refund` |
| About / description | `texts.dgscene` |
| Documents | layout PDF, if the person provides it |

Short URL: set it in Overview to the pattern used before, e.g. `Stovner_Open_2027`.

## League

Leagues have their own section (Leagues in the top menu; help category https://www.discgolfscene.com/help/category/2/leagues). Vårligaen moves here from Tjing for the 2027 season, so the first time through, read the league form carefully with a snapshot, fill what maps from the event file, and record what the form asked for in Known quirks below, so next time is quick.

## Before publishing

Screenshot each filled section. Let the person publish or open registration themselves. Opening paid registration is hard to undo: a tournament with paid online registration can't be deleted, only cancelled, and cancelling does not refund players automatically.

## Known quirks

<!-- Add dated, lasting quirks found while using the site. Example:
- 2027-02-10: Divisjonsavgift må legges inn per divisjon, ikke globalt.
-->
- Descriptions: `**bold**`, `*italic*`, and full http(s) URLs become links. No headings or lists.
- Results upload (after the event): spreadsheet with columns FirstName, LastName, Division, PDGANum, Place, Rd1, Total, Prize.

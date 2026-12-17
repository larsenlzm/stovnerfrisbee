# UDisc

No public API. Use the web while logged in with the organiser's account.

- Course: Stovner Discgolfpark, https://udisc.com/courses/iohl
- New event: https://udisc.com/events/add
- Torsdagsgolfen league: https://udisc.com/leagues/tordagsgolfen-b4qL0W (manage: `/leagues/torsdagsgolfen-b4qL0W/manage/`)
- Help: https://help.udisc.com/en/collections/11542427-leagues-events
  - Create event: https://help.udisc.com/en/articles/10705035-how-to-create-a-tournament-or-event-on-udisc
  - League event: https://help.udisc.com/en/articles/10705416-creating-a-udisc-league-event
  - Start formats: https://help.udisc.com/en/articles/10705423-what-does-each-start-format-mean

UDisc does not collect payment. Fees, if any, are paid elsewhere (Vipps, on site).

## Two uses

### Full UDisc event (kind `udisc-event`)

The real event lives here. Fill: name, course + layout, date(s)/time window, start format (flex/shotgun/tee times), divisions if any, handicap, description (`texts.udisc`), registration settings.

For a new round in an existing league (e.g. a Torsdagsgolfen week), create it from the league's manage page as a league event, not as a standalone event, so it counts in the league.

New leagues need UDisc's approval first (https://udisc.com/leagues/apply). Mention this early if someone wants a brand-new UDisc league.

### UDisc notice (DGScene kinds)

A minimal event on the course so it shows up for people opening Stovner in UDisc:

- Name: same as the DGScene event.
- Course: Stovner Discgolfpark, date(s) and time window the course is busy.
- Description: `texts.udisc` (the short notice with the DGScene link).
- Registration: off or closed if the form allows, since signup happens on DGScene. If it can't be turned off, say "Påmelding skjer på DGScene" first in the description.

## Before publishing

Screenshot, summarise, let the person press publish.

## Known quirks

<!-- Add dated, lasting quirks found while using the site. -->

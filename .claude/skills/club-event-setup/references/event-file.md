# Event file format

One YAML file per event, in `docs/arrangementer/<year>-<slug>.yaml`. It is the single source of facts for every text and form. Leave out fields that don't apply instead of filling them with placeholders.

```yaml
kind: dgscene-tournament        # udisc-event | dgscene-league | dgscene-tournament
title: Stovner Open 2027
slug: stovner-open-2027
course: Stovner Discgolfpark    # exact sheet value: "Stovner Discgolfpark" or "Forsheimer DiskGolfPark"

dates:
  start: 2027-05-29
  end: 2027-05-30               # omit for one day
  weekday: torsdag              # weekly events only
  time: "17:30–20:30"           # or per-round times under schedule
  schedule:                     # optional, per round/day
    - { date: 2027-05-29, time: "09:00", label: "Runde 1", start: golfstart }
    - { date: 2027-05-30, time: "09:00", label: "Runde 2", start: golfstart }

format:
  rounds: 2
  start: golfstart              # golfstart (shotgun) | flex | tee-times
  layout: "Turneringslayout 2026"   # name/description; mention PDF if there is one
  players: singles              # singles | doubles | teams
  handicap: false

pdga:
  sanctioned: true
  tier: C                       # A | B | C | XC | L (league)
  event_id:                     # fill in once PDGA assigns it

divisions:                      # PDGA codes; fee in NOK
  - { code: MPO, fee: 400 }
  - { code: FPO, fee: 400 }
  - { code: MJ18, fee: 200 }
  min_players_per_division: 4   # optional rule; text must mention it if set

registration:
  where: dgscene                # dgscene | udisc | on-site
  opens: 2027-03-01T20:00
  closes: 2027-05-20
  limit: 72
  priority: none                # none, or describe
  refund: "Full refusjon minus 75 kr fram til og med 30.04.2027, deretter ingen refusjon."

staff:
  - { name: Henrik Broum, role: TD }
  - { name: Herman Walther, role: Assisterende TD }

sponsors: [Innova Discs, We Are Disc Golf]
player_pack: "Spillerpakke laget i samarbeid med Innova Discs og We Are Disc Golf"
prizes: "Kommer senere"
extras:                         # anything else worth saying: parking, food, ace pot, CTP
  - "Parkering ved Nye Rommen skole eller gateparkering i området"

links:                          # filled in as steps publish
  dgscene:
  udisc:
  pdga:

sheet:
  category: [Turnering, PDGA]   # Ukentlig, Liga, Turnering, PDGA, DOUBLES
  link_text: Meld deg på        # or "Mer info på DGScene"

texts:                          # written in step 2
  dgscene: |
  udisc: |
  sheet: |
```

## Required before writing texts

- All kinds: `kind`, `title`, `course`, `dates`, `format.start`, how to sign up.
- DGScene kinds: `divisions` with fees, `registration.opens`, `staff` with a TD, `pdga.sanctioned` (and `tier` if true), refund policy.
- UDisc event: weekday/time window or date, who it's for, cost (often free / handicap).

Everything else is optional. Ask about it once, but don't block on it.

## Defaults from earlier club events (propose, don't assume)

- Course: Stovner Discgolfpark.
- Tournaments: golfstart both days, start 09:00, MPO/FPO/MA3/MA4 at 400 kr, juniors 200 kr, refund full minus 75 kr until about one month before.
- Torsdagsgolfen: every Thursday 17:30–20:30, flex start until fellesferien, handicap, free and open to everyone.
- Parking: Nye Rommen skole or street parking nearby.

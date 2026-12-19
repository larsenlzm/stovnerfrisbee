---
name: club-event-setup
description: Set up a Stovner Frisbeeklubb disc golf event end to end — write the Norwegian event texts and fill in the forms on UDisc, DGScene (Disc Golf Scene) and PDGA, then add the event in the admin on stovnerfrisbee.no so it shows on the site. Use this whenever someone wants to create, list, publish, announce, copy or prepare a club event, league, weekly round, tournament or PDGA event (e.g. Torsdagsgolfen, Vårligaen, Stovner Open, Stovner Doubles), or asks for an event description/invitation text for UDisc or DGScene — even if they only mention one platform or just say "lag arrangement for …".
---

# Club event setup

Setting up a club event today means writing descriptions and retyping the same facts into several sites, each with its own quirks. This skill turns that into: describe the event once → one event file → every text and form derived from it. The person stays in control: you prepare and fill, they review and press publish.

## The three kinds of event

Decide which kind it is first, because it decides every later step. Ask if it's unclear.

| Kind | Examples | Where it lives | Steps |
|---|---|---|---|
| **UDisc event** | Torsdagsgolfen, casual weekly/one-off rounds | UDisc is the real home (full description, signup) | UDisc → admin |
| **DGScene league** | Vårligaen | DGScene is the real home | DGScene → PDGA (if sanctioned) → UDisc notice → admin |
| **DGScene tournament** | Stovner Open, Stovner Doubles | DGScene is the real home | DGScene → PDGA (if sanctioned) → UDisc notice → admin |

A **UDisc notice** is a short UDisc event on the course for DGScene events. Its only job is that anyone opening Stovner in UDisc sees something is happening that day, with a link to DGScene. It is not a second signup.

Order matters: DGScene first, because the UDisc notice and the admin entry need its URL.

## Workflow

### 1. Gather the facts into an event file

Event files live in `docs/arrangementer/<year>-<slug>.yaml` (format: `references/event-file.md`).

- **Recurring event?** Look in `docs/arrangementer/` for last year's file, copy it, and only ask about what changes (dates, fees, layout, sponsors, staff). Also check `src/lib/data/innhold/events.json` for how it was listed before.
- **New event:** ask for the missing required fields from `references/event-file.md`. Ask in one compact message, grouped, not one question at a time. Propose sensible defaults from earlier club events and say they are defaults.

Show the finished file briefly and get a yes before writing texts. Every text is built from this file, so a fact fixed here is fixed everywhere.

### 2. Write the texts

Read `references/writing.md`, then write each text the event needs (DGScene description, UDisc description or notice, admin description, stored as `texts.sheet`). Put them in the event file under `texts:` so they're versioned with the facts.

Before showing them, cross-check against the facts: divisions named in the text must match `divisions` exactly, dates/times/fees/links must match. Mismatches like these have slipped into real pages before (a text listing six classes while the table had ten), so this check is worth the seconds.

Show the texts and let the person edit before going near a browser.

### 3. Fill in the platforms

For each platform in order, read its reference file and follow it:

- DGScene: `references/dgscene.md`
- PDGA: `references/pdga.md`
- UDisc: `references/udisc.md`

General rules for the browser (Playwright MCP):

- **Logins are the person's.** If a page asks to log in, stop and ask them to log in in the open browser window, then continue. Never type, store or ask for passwords.
- **Stop before anything goes public or costs money.** Fill the form, take a screenshot, summarise what you filled and what you couldn't, and let the person press publish/save/pay themselves (or explicitly tell you to). Drafts that aren't visible to players are fine to save.
- **Forms change.** Read the form with a snapshot before filling, map fields by their labels, and if something doesn't match the reference file, fill what you can and report the difference instead of guessing.
- When a step publishes, record the resulting URL in the event file (`links:`), since later steps need it.

### 4. Add the event in admin

Read `references/admin.md`. Create the event (or copy last year's) and send it for approval. It isn't live until an approver publishes it, so tell the person it's waiting for approval.

### 5. Wrap up

- Summarise: what's live, what's waiting (publish click, PDGA approval, publishing in admin), and the links.
- Ask: "Was anything awkward or different from what I expected?" Add real, lasting quirks to the **Known quirks** section of the relevant reference file, dated. This is how the skill gets better each season.
- Close the browser.

## When only part is wanted

People often want just one piece ("write the DGScene text for Doubles", "just put Vårligaen on UDisc"). Do that piece, still using the event file as the source of facts (create a minimal one if none exists), and mention in one line which other steps remain for this kind of event.

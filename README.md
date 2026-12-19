# stovnerfrisbee.no

Website for [Stovner Frisbeeklubb](https://stovnerfrisbee.no) — one of Norway's oldest disc sports clubs, founded in 1985.

## Stack

- [SvelteKit](https://kit.svelte.dev/) (Svelte 5)
- [Tailwind CSS v4](https://tailwindcss.com/)
- Deployed on [Vercel](https://vercel.com/) via `@sveltejs/adapter-vercel`

## Development

```bash
npm install
cp .env.example .env   # then set DATABASE_URL to a Neon dev branch, or leave it empty to use the checked-in content
npm run dev -- --port 5175
```

Admin runs at http://localhost:5175/admin. See `docs/innholdsredigering.md`.

## Type checking

```bash
npm run check
```

## Project structure

```
src/
  lib/
    components/   # Reusable UI components (Nav, Footer, StatusBanner, PageHeader, EventRow, Disclosure, ...)
    content/      # Admin content model: types, validation, workflow (draft → pending → published)
    data/         # Site content; data/innhold/*.json is written from the database at build time
    server/       # Database, roles, deploy hook (server only)
    analytics.ts  # PostHog setup and tracking (see docs/analytics.md)
  routes/         # Pages (/, /ny-til-discgolf, /banene, /arrangementer, /om-klubben, /bli-medlem, /kontakt, /for-medlemmer)
    admin/        # Admin: events, course status, board (login with Google)
db/migrations/    # SQL migrations, run with npm run db:migrate
scripts/          # content-pull (build), db-migrate, import-snapshot (one-time move from the Sheet)
```

## Design and docs

- `design.md`: design principles, colours, dark mode, typography and components. Read it before changing any UI.
- `docs/analytics.md`: PostHog setup, events and the dashboard.
- `docs/innholdsredigering.md`: how events, the board and course status are edited in `/admin`, and how the database, login and backups are set up.

## Norges Cup subdomain

The Norges Cup #4 page is served at `https://nc.stovnerfrisbee.no` (root rewritten to `/norges-cup`; other paths redirect to the main site). One-time owner setup:

1. Vercel: Project > Settings > Domains > add `nc.stovnerfrisbee.no`.
2. At the DNS host, add the record Vercel shows (normally `CNAME nc -> cname.vercel-dns.com`).
3. Wait for Vercel to show "Valid Configuration", then open `https://nc.stovnerfrisbee.no`.

Before DNS is live, the page is available at `/norges-cup` on any deployment.

Test the host routing before DNS is live:

```sh
npm run build && npm run preview
curl -H 'Host: nc.stovnerfrisbee.no' http://localhost:4173/            # the Norges Cup page
curl -sI -H 'Host: nc.stovnerfrisbee.no' http://localhost:4173/om-klubben   # 308 to stovnerfrisbee.no
```

Post-deploy checklist:

- `https://nc.stovnerfrisbee.no` shows the page.
- `nc.stovnerfrisbee.no/nc-share.jpg`, `/rocker.jpg` and `/stovnerlogo.jpg` load (`nc-share.jpg` is the share image).
- `nc.stovnerfrisbee.no/om-klubben` redirects to the main site.
- `nc.stovnerfrisbee.no/norges-cup-4.ics` downloads.
- PostHog shows events with `$host` = `nc.stovnerfrisbee.no`.
- Open `nc.stovnerfrisbee.no/?notrack` once on your own devices.

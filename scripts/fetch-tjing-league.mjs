// Henter resultatene for en liga (tour) fra Tjing og skriver dem i samme format som varligaen2026.json.
// Bruk: node scripts/fetch-tjing-league.mjs <tourId> <utfil>
// Eksempel: node scripts/fetch-tjing-league.mjs 35f47def-f801-4861-9528-912673606e10 src/lib/data/hostligaen2026.json
import { writeFileSync } from 'node:fs';

const [tourId, outFile] = process.argv.slice(2);
if (!tourId || !outFile) {
	console.error('Bruk: node scripts/fetch-tjing-league.mjs <tourId> <utfil>');
	process.exit(1);
}

async function gql(query, variables) {
	const res = await fetch('https://api.tjing.se/graphql', {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify({ query, variables })
	});
	const json = await res.json();
	if (json.errors) throw new Error(JSON.stringify(json.errors));
	return json.data;
}

const name = (p) => `${String(p.firstName ?? '').trim()} ${String(p.lastName ?? '').trim()}`.trim();

const { tour } = await gql(
	`query ($id: ID!) { tour(tourId: $id) { name events { id name startDate status } divisions { id type } } }`,
	{ id: tourId }
);

const events = [...tour.events].sort((a, b) => a.startDate.localeCompare(b.startDate));
const unfinished = events.filter((e) => e.status !== 'COMPLETED');
if (unfinished.length) console.warn('Ikke ferdig:', unfinished.map((e) => e.name).join(', '));

let holePars = null;
let holeMeters = null;
const rounds = [];

for (const [i, ev] of events.entries()) {
	// Tjing gir én divisjon om gangen, så vi spør per divisjon
	const { event } = await gql(
		`query ($id: ID!) { event(eventId: $id) { divisions { id type } rounds { pools { layoutVersion { holes { number par length } } } } } }`,
		{ id: ev.id }
	);
	const divisions = [];
	for (const d of event.divisions) {
		// En divisjon uten spillere i runden gir serverfeil hos Tjing: hopp over den
		const res = await gql(
			// divisionId som variabel gir serverfeil hos Tjing, så id-en (en UUID fra Tjing) settes rett inn
			`query ($id: ID!) { event(eventId: $id) { rounds { pools {
				leaderboard(divisionId: "${d.id}") { ... on PoolLeaderboardDivision { type players { place score firstName lastName pdgaNumber results { score } } } }
			} } } }`,
			{ id: ev.id }
		).catch(() => null);
		const lb = res?.event.rounds[0].pools[0].leaderboard;
		if (lb?.players?.length) divisions.push(lb);
	}
	const pool = event.rounds[0].pools[0];
	const holes = [...pool.layoutVersion.holes].sort((a, b) => a.number - b.number);
	const pars = holes.map((h) => h.par);
	if (!holePars) {
		holePars = pars;
		holeMeters = holes.map((h) => h.length);
	} else if (pars.join() !== holePars.join()) {
		console.warn(`${ev.name}: annen layout enn første runde`);
	}

	rounds.push({
		roundNumber: i + 1,
		date: ev.startDate.slice(0, 10),
		divisions: divisions.map((div) => ({
			code: div.type,
			players: div.players.map((p) => ({
				place: p.place,
				name: name(p),
				pdga: p.pdgaNumber ?? null,
				scores: p.results.map((r) => (r.score != null ? Number(r.score) : null)),
				total: p.score
			}))
		}))
	});
}

const eventIndex = new Map(events.map((e, i) => [e.id, i]));
const standings = [];
for (const div of tour.divisions) {
	const { tour: t } = await gql(
		`query ($id: ID!, $div: ID!) { tour(tourId: $id) { leaderboard(divisionId: $div) {
			type players { ... on TourLeaderboardPlayer { place points firstName lastName pdgaNumber eventScores { eventId points } } }
		} } }`,
		{ id: tourId, div: div.id }
	);
	const players = t.leaderboard?.players ?? [];
	if (!players.length) continue;
	standings.push({
		code: div.type,
		players: players.map((p) => {
			const roundPoints = events.map(() => null);
			for (const s of p.eventScores) roundPoints[eventIndex.get(s.eventId)] = s.points;
			return { position: p.place, name: name(p), pdga: p.pdgaNumber ?? null, roundPoints, total: p.points };
		})
	});
}

writeFileSync(outFile, JSON.stringify({ holePars, holeMeters, rounds, standings }, null, 2) + '\n');
console.log(`${tour.name}: ${rounds.length} runder, ${standings.length} divisjoner → ${outFile}`);

// Engangsflytting: legger dagens innhold (kopien fra regnearket og bildene i static/styret) inn i databasen som publisert.
// Kjør: npm run db:import. Stopper hvis databasen allerede har innhold.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { connect } from '../src/lib/server/db.ts';
import { newId, publishItem, saveItem } from '../src/lib/server/content.ts';
import { fromSiteEvent } from '../src/lib/content/import.ts';
import type { Actor } from '../src/lib/content/workflow.ts';
import type { BoardMember, SiteEvent } from '../src/lib/content/site.ts';

const root = new URL('../', import.meta.url);
const actor: Actor = { email: 'import fra regnearket', role: 'approver' };
const readJson = async <T>(p: string): Promise<T> => JSON.parse(await readFile(new URL(p, root), 'utf8'));

async function main() {
	const envFile = new URL('.env', root);
	if (existsSync(envFile)) process.loadEnvFile(envFile);
	if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL mangler');
	const db = connect(process.env.DATABASE_URL);
	try {
		const [{ n }] = await db.sql('select count(*)::int as n from content_items');
		if (Number(n) > 0) throw new Error(`Databasen har allerede ${n} elementer. Ingenting er endret.`);

		const events = await readJson<SiteEvent[]>('src/lib/data/innhold/events.json');
		for (const e of events) {
			const item = await saveItem(db.store, 'event', newId(), fromSiteEvent(e), actor);
			await publishItem(db.store, 'event', item.id, actor);
		}

		const board = await readJson<BoardMember[]>('src/lib/data/innhold/board.json');
		for (const [i, m] of board.entries()) {
			const id = m.image.match(/\/styret\/([\w-]+)\.jpg$/)?.[1];
			if (!id) throw new Error(`Fant ikke id i bildestien ${m.image}`);
			const bytes = new Uint8Array(await readFile(new URL(`static${m.image}`, root)));
			await saveItem(db.store, 'board', id, { order: i + 1, name: m.name, role: m.role, ...(m.email ? { email: m.email } : {}) }, actor, {
				image: { mime: 'image/jpeg', bytes }
			});
			await publishItem(db.store, 'board', id, actor);
		}

		// Samme som `closed` i content.ts per 2026-12-18
		await saveItem(db.store, 'course_status', 'stovner', { state: 'winter', from: '2026-11-29', message: 'Kurvene er tatt ned for vinteren. Vi åpner igjen i slutten av mars.' }, actor);
		await publishItem(db.store, 'course_status', 'stovner', actor);
		await saveItem(db.store, 'course_status', 'forsheimer', { state: 'open' }, actor);
		await publishItem(db.store, 'course_status', 'forsheimer', actor);

		console.log(`Importerte ${events.length} arrangementer, ${board.length} styremedlemmer og 2 banestatuser`);
	} finally {
		await db.end();
	}
}

if (import.meta.url === `file://${process.argv[1]}`) {
	main().catch((e) => {
		console.error(`db:import feilet: ${e instanceof Error ? e.message : String(e)}`);
		process.exit(1);
	});
}

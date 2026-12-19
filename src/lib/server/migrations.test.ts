// Kjører SQL-migreringene mot ekte Postgres (PGlite) og sjekker at 002 gir samme PDGA-nivå som koden.
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';
import events from '../data/innhold/events.json';
import { fromSiteEvent } from '../content/import.ts';
import { withPdgaTier } from '../content/edit.ts';
import type { SiteEvent } from '../content/site.ts';
import type { EventData } from '../content/types.ts';

const sql = (name: string) => readFile(new URL(`../../../db/migrations/${name}`, import.meta.url), 'utf8');

async function rows(db: PGlite) {
	const r = await db.query<{ id: string; status: string; data: EventData; published: EventData | null }>(
		"select id, status, data, published from content_items where kind = 'event' order by id"
	);
	return r.rows;
}

describe('migreringer', () => {
	it('002 setter PDGA-nivå likt i arbeidsversjon og publisert, uten å endre kategoriene', async () => {
		const db = new PGlite();
		await db.exec(await sql('001_innhold.sql'));

		const insert = (id: string, status: string, data: EventData, published: EventData | null) =>
			db.query("insert into content_items (kind, id, status, data, published, created_by, updated_by) values ('event', $1, $2, $3, $4, 'test', 'test')", [id, status, data, published]);

		const all = (events as SiteEvent[]).map(fromSiteEvent);
		for (const [i, e] of all.entries()) await insert(`e${String(i).padStart(2, '0')}`, 'published', e, e);
		// Utkast som aldri er publisert, og et arrangement som allerede har nivå
		await insert('x1', 'draft', { ...all[0], categories: ['Turnering', 'PDGA'], description: 'pdga a-tier' }, null);
		await insert('x2', 'published', { ...all[0], categories: ['PDGA'], pdgaTier: 'PDGA L-tier' }, { ...all[0], categories: ['PDGA'], pdgaTier: 'PDGA L-tier' });
		const before = await rows(db);

		await db.exec(await sql('002_pdga_niva.sql'));
		const after = await rows(db);

		for (const [i, a] of after.entries()) {
			const b = before[i];
			expect(a.data).toEqual(withPdgaTier(b.data));
			expect(a.published).toEqual(b.published && withPdgaTier(b.published));
			expect(a.data.categories).toEqual(b.data.categories);
			expect(a.status).toBe(b.status);
		}
		expect(after.find((r) => r.id === 'x1')!.data.pdgaTier).toBe('PDGA A-tier');
		expect(after.find((r) => r.id === 'x2')!.data.pdgaTier).toBe('PDGA L-tier');
		// Alle med kategorien PDGA har fått nivå, og bare de
		for (const r of after) expect(!!r.data.pdgaTier).toBe(r.data.categories.includes('PDGA'));

		const log = await db.query<{ n: number }>("select count(*)::int as n from audit_log where action = 'pdga_tier'");
		const changed = before.filter((b) => b.data.categories.includes('PDGA') && !b.data.pdgaTier).length;
		expect(log.rows[0].n).toBe(changed);
		await db.close();
	});
});


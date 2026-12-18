import { describe, expect, it } from 'vitest';
import events from '../data/sheet/events.json';
import board from '../data/sheet/board.json';
import { fromSiteEvent } from './import.ts';
import { memoryStore } from '../server/store.ts';
import { exportSite, publishItem, saveItem } from '../server/content.ts';
import type { Actor } from './workflow.ts';
import type { SiteEvent } from '../sheet/types.ts';

const actor: Actor = { email: 'import', role: 'approver' };

describe('flytting fra regnearket', () => {
	it('nettsiden får nøyaktig samme arrangementer og styre etter flyttingen', async () => {
		const store = memoryStore();
		for (const [i, e] of (events as SiteEvent[]).entries()) {
			await saveItem(store, 'event', `e${i}`, fromSiteEvent(e), actor);
			await publishItem(store, 'event', `e${i}`, actor);
		}
		for (const [i, m] of board.entries()) {
			const id = m.image.match(/\/styret\/([\w-]+)\.jpg$/)![1];
			await saveItem(store, 'board', id, { order: i + 1, name: m.name, role: m.role, ...(m.email ? { email: m.email } : {}) }, actor, {
				image: { mime: 'image/jpeg', bytes: new Uint8Array([1]) }
			});
			await publishItem(store, 'board', id, actor);
		}
		const site = await exportSite(store);
		expect(site.events).toEqual(events);
		expect(site.board.map(({ id: _id, ...m }) => m)).toEqual(board);
	});

	it('gjetter type fra kategori', () => {
		const base = { title: 'X', date: 'd', description: 'y' };
		expect(fromSiteEvent({ ...base, category: 'Liga, PDGA' }).type).toBe('league');
		expect(fromSiteEvent({ ...base, category: 'Ukentlig' }).type).toBe('weekly');
		expect(fromSiteEvent({ ...base, category: 'Turnering' }).type).toBe('single');
	});
});

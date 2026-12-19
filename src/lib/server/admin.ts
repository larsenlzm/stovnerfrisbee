// Innholdslageret admin bruker. Uten DATABASE_URL lokalt brukes et minnelager med dagens innhold.
import { readFile } from 'node:fs/promises';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { error } from '@sveltejs/kit';
import { connect } from './db.ts';
import { memoryStore, type ContentStore } from './store.ts';
import { publishItem, saveItem } from './content.ts';
import { fromSiteEvent } from '../content/import.ts';
import type { Actor } from '../content/workflow.ts';
import type { SiteEvent } from '../content/site.ts';
import events from '../data/innhold/events.json';
import board from '../data/innhold/board.json';

let store: ContentStore | null = null;

async function seededMemoryStore(): Promise<ContentStore> {
	const s = memoryStore();
	const actor: Actor = { email: 'lokal kopi', role: 'approver' };
	for (const [i, e] of (events as SiteEvent[]).entries()) {
		await saveItem(s, 'event', `e${i}`, fromSiteEvent(e), actor);
		await publishItem(s, 'event', `e${i}`, actor);
	}
	for (const [i, m] of board.entries()) {
		const id = m.image.match(/\/styret\/([\w-]+)\.jpg$/)![1];
		await saveItem(s, 'board', id, { order: i + 1, name: m.name, role: m.role, ...(m.email ? { email: m.email } : {}) }, actor, {
			image: { mime: 'image/jpeg', bytes: new Uint8Array(await readFile(`static/styret/${id}.jpg`).catch(() => new Uint8Array())) }
		});
		await publishItem(s, 'board', id, actor);
	}
	await saveItem(s, 'course_status', 'stovner', { state: 'winter', from: '2026-11-29', message: 'Kurvene er tatt ned for vinteren. Vi åpner igjen i slutten av mars.' }, actor);
	await publishItem(s, 'course_status', 'stovner', actor);
	await saveItem(s, 'course_status', 'forsheimer', { state: 'open' }, actor);
	await publishItem(s, 'course_status', 'forsheimer', actor);
	return s;
}

export async function getStore(): Promise<ContentStore> {
	if (store) return store;
	if (env.DATABASE_URL) store = connect(env.DATABASE_URL).store;
	else if (dev) store = await seededMemoryStore();
	else error(500, 'DATABASE_URL mangler');
	return store;
}

export function requireActor(locals: App.Locals): Actor {
	if (!locals.admin) error(401, 'Ikke innlogget');
	return { email: locals.admin.email, role: locals.admin.role };
}

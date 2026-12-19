import { describe, expect, it } from 'vitest';
import { memoryStore } from './store.ts';
import { exportSite, publishItem, publishMany, requestRemovalOf, saveItem, unpublishedChanges, unpublishItem } from './content.ts';
import type { Actor } from '../content/workflow.ts';
import type { EventData } from '../content/types.ts';

const editor: Actor = { email: 'red@x.no', role: 'editor' };
const approver: Actor = { email: 'td@x.no', role: 'approver' };
const ev: EventData = { type: 'single', title: 'Stovner Open', startDate: '2027-05-29', endDate: '2027-05-30', description: 'PDGA B-tier', categories: ['Turnering', 'PDGA'] };
const img = { mime: 'image/jpeg', bytes: new Uint8Array([1, 2, 3]) };

describe('innholdstjenesten', () => {
	it('bare publisert innhold kommer med til nettsiden', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, ev, editor, { submit: true });
		expect(a.status).toBe('pending');
		expect((await exportSite(store)).events).toEqual([]);
		await publishItem(store, 'event', a.id, approver);
		expect((await exportSite(store)).events.map((e) => e.title)).toEqual(['Stovner Open']);
		expect(store.audit.map((x) => x.action)).toEqual(['create', 'submit', 'publish']);
	});

	it('endringer vises ikke før de er godkjent', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, ev, approver);
		await publishItem(store, 'event', a.id, approver);
		await saveItem(store, 'event', a.id, { ...ev, title: 'Nytt navn' }, editor);
		expect((await exportSite(store)).events[0].title).toBe('Stovner Open');
	});

	it('ugyldig arrangement kan ikke publiseres', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, { ...ev, description: '' }, editor);
		await expect(publishItem(store, 'event', a.id, approver)).rejects.toThrow('Mangler beskrivelse');
	});

	it('styremedlem trenger bilde, og bildet publiseres sammen med teksten', async () => {
		const store = memoryStore();
		const m = await saveItem(store, 'board', 'rabc', { order: 1, name: 'Kari', role: 'Leder' }, editor);
		await expect(publishItem(store, 'board', m.id, approver)).rejects.toThrow('Mangler bilde');
		await saveItem(store, 'board', 'rabc', { order: 1, name: 'Kari', role: 'Leder' }, editor, { image: img });
		await publishItem(store, 'board', 'rabc', approver);
		expect(await store.getImage('board', 'rabc', 'published')).toEqual(img);
		expect((await exportSite(store)).board).toEqual([{ id: 'rabc', name: 'Kari', role: 'Leder', email: '', image: '/styret/rabc.jpg' }]);
		await unpublishItem(store, 'board', 'rabc', approver);
		expect(await store.getImage('board', 'rabc', 'published')).toBeNull();
	});

	it('fjerning tar arrangementet av nettsiden når det godkjennes', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, ev, approver);
		await publishItem(store, 'event', a.id, approver);
		await requestRemovalOf(store, 'event', a.id, editor);
		expect((await exportSite(store)).events).toHaveLength(1);
		await publishItem(store, 'event', a.id, approver);
		expect((await exportSite(store)).events).toEqual([]);
	});

	it('banestatus får banenavnet nettsiden bruker', async () => {
		const store = memoryStore();
		await saveItem(store, 'course_status', 'stovner', { state: 'winter', message: 'Kurvene er tatt ned.', from: '2026-11-29' }, approver);
		await publishItem(store, 'course_status', 'stovner', approver);
		expect((await exportSite(store)).courseStatus).toEqual([
			{ course: 'Stovner Discgolfpark', state: 'winter', message: 'Kurvene er tatt ned.', from: '2026-11-29' }
		]);
	});
});

describe('publisere flere', () => {
	it('lister alt som ikke er publisert, og velger det som er sendt eller endret av godkjenneren selv', async () => {
		const store = memoryStore();
		const sent = await saveItem(store, 'event', null, { ...ev, title: 'Sendt' }, editor, { submit: true });
		const mine = await saveItem(store, 'event', null, { ...ev, title: 'Mitt utkast' }, approver);
		const theirs = await saveItem(store, 'event', null, { ...ev, title: 'Annens utkast' }, editor);
		const broken = await saveItem(store, 'event', null, { ...ev, title: 'Uten beskrivelse', description: '' }, approver);
		const done = await saveItem(store, 'event', null, { ...ev, title: 'Ferdig' }, approver);
		await publishItem(store, 'event', done.id, approver);

		const list = await unpublishedChanges(store, approver);
		const byId = Object.fromEntries(list.map((c) => [c.id, c]));
		expect(list.map((c) => c.id).sort()).toEqual([sent.id, mine.id, theirs.id, broken.id].sort());
		expect(byId[sent.id].selected).toBe(true);
		expect(byId[mine.id].selected).toBe(true);
		expect(byId[theirs.id].selected).toBe(false);
		expect(byId[broken.id].selected).toBe(false);
		expect(byId[broken.id].problems).toContain('Mangler beskrivelse');
	});

	it('publiserer de valgte og forteller hvilke som ikke kunne publiseres', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, { ...ev, title: 'A' }, approver);
		const b = await saveItem(store, 'event', null, { ...ev, title: 'B' }, editor, { submit: true });
		const bad = await saveItem(store, 'event', null, { ...ev, title: 'C', description: '' }, approver);

		const r = await publishMany(store, [{ kind: 'event', id: a.id }, { kind: 'event', id: b.id }, { kind: 'event', id: bad.id }], approver);
		expect(r.published).toEqual(['A', 'B']);
		expect(r.failed).toEqual([{ title: 'C', error: 'Kan ikke publiseres: Mangler beskrivelse' }]);
		expect((await exportSite(store)).events.map((e) => e.title).sort()).toEqual(['A', 'B']);
	});

	it('bare godkjennere kan publisere flere', async () => {
		const store = memoryStore();
		const a = await saveItem(store, 'event', null, ev, editor);
		const r = await publishMany(store, [{ kind: 'event', id: a.id }], editor);
		expect(r.published).toEqual([]);
		expect(r.failed[0].error).toMatch(/godkjenner/i);
	});
});

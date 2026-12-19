// Handlinger admin utfører: lagre, sende til godkjenning, publisere og ta ned. Samler store, regler og logg.
import type { ContentStore, Image } from './store.ts';
import type { BoardMember, SiteEvent } from '../content/site.ts';
import type { BoardData, ContentItem, ContentKind, CourseStatusData, DataOf, EventData } from '../content/types.ts';
import { toSiteEvents, validateBoard, validateCourseStatus, validateEvent } from '../content/validate.ts';
import { createItem, publish, reject, requestRemoval, save, unpublish, WorkflowError } from '../content/workflow.ts';
import type { Actor } from '../content/workflow.ts';

export { WorkflowError };

export async function problemsFor(store: ContentStore, item: ContentItem): Promise<string[]> {
	if (item.kind === 'event') return validateEvent(item.data as EventData);
	if (item.kind === 'board') return validateBoard(item.data as BoardData, !!(await store.getImage('board', item.id, 'draft')));
	return validateCourseStatus(item.data as CourseStatusData);
}

export function newId(): string {
	return 'r' + crypto.randomUUID().replace(/-/g, '').slice(0, 7);
}

async function mustGet<K extends ContentKind>(store: ContentStore, kind: K, id: string) {
	const item = await store.get(kind, id);
	if (!item) throw new WorkflowError('Fant ikke elementet');
	return item;
}

export async function saveItem<K extends ContentKind>(
	store: ContentStore, kind: K, id: string | null, data: DataOf<K>, actor: Actor,
	opts: { submit?: boolean; image?: Image; now?: Date } = {}
): Promise<ContentItem<K>> {
	const now = opts.now ?? new Date();
	const existing = id ? await store.get(kind, id) : null;
	let result = existing
		? save(existing, data, actor, now, { submit: opts.submit, imageChanged: !!opts.image })
		: createItem(kind, id ?? newId(), data, actor, now);
	if (!existing && opts.submit) {
		await store.put(result.item, result.audit, opts.image);
		result = save(result.item, data, actor, now, { submit: true });
		await store.put(result.item, result.audit);
		return result.item;
	}
	await store.put(result.item, result.audit, opts.image);
	return result.item;
}

export async function submitItem(store: ContentStore, kind: ContentKind, id: string, actor: Actor, now = new Date()) {
	const item = await mustGet(store, kind, id);
	const r = save(item, item.data, actor, now, { submit: true });
	await store.put(r.item, r.audit);
	return r.item;
}

export async function publishItem(store: ContentStore, kind: ContentKind, id: string, actor: Actor, now = new Date()) {
	const item = await mustGet(store, kind, id);
	const r = publish(item, actor, now, item.removeRequested ? [] : await problemsFor(store, item));
	await store.put(r.item, r.audit);
	if (kind === 'board') await store.syncPublishedImage(kind, id, r.item.published === null);
	return r.item;
}

export async function unpublishItem(store: ContentStore, kind: ContentKind, id: string, actor: Actor, now = new Date()) {
	const r = unpublish(await mustGet(store, kind, id), actor, now);
	await store.put(r.item, r.audit);
	if (kind === 'board') await store.syncPublishedImage(kind, id, true);
	return r.item;
}

export async function requestRemovalOf(store: ContentStore, kind: ContentKind, id: string, actor: Actor, now = new Date()) {
	const r = requestRemoval(await mustGet(store, kind, id), actor, now);
	await store.put(r.item, r.audit);
	return r.item;
}

export async function rejectItem(store: ContentStore, kind: ContentKind, id: string, actor: Actor, reason?: string, now = new Date()) {
	const r = reject(await mustGet(store, kind, id), actor, now, reason);
	await store.put(r.item, r.audit);
	return r.item;
}

// Tittelen admin viser for et element.
export function itemTitle(item: ContentItem): string {
	if (item.kind === 'event') return (item.data as EventData).title;
	if (item.kind === 'board') return (item.data as BoardData).name;
	return COURSE_IDS[item.id as keyof typeof COURSE_IDS] ?? item.id;
}

export type UnpublishedChange = {
	kind: ContentKind; id: string; title: string; status: ContentItem['status'];
	removeRequested: boolean; updatedBy: string; problems: string[]; selected: boolean;
};

// Alt som har endringer som ikke er ute på nettsiden: sendt til godkjenning, eller lagret som utkast.
// Forhåndsvalgt er det som er sendt, og godkjennerens egne utkast. Andres utkast kan være uferdige.
export async function unpublishedChanges(store: ContentStore, actor: Actor): Promise<UnpublishedChange[]> {
	const items = [...(await store.list('event')), ...(await store.list('board')), ...(await store.list('course_status'))];
	const out: UnpublishedChange[] = [];
	for (const item of items) {
		if (item.status !== 'pending' && item.status !== 'draft') continue;
		const problems = item.removeRequested ? [] : await problemsFor(store, item);
		const wanted = item.status === 'pending' || item.updatedBy === actor.email;
		out.push({
			kind: item.kind, id: item.id, title: itemTitle(item), status: item.status,
			removeRequested: item.removeRequested, updatedBy: item.updatedBy, problems,
			selected: wanted && problems.length === 0
		});
	}
	return out;
}

// Publiserer flere på én gang. Et element som feiler stopper ikke de andre.
export async function publishMany(store: ContentStore, refs: { kind: ContentKind; id: string }[], actor: Actor, now = new Date()) {
	const published: string[] = [];
	const failed: { title: string; error: string }[] = [];
	for (const ref of refs) {
		const item = await store.get(ref.kind, ref.id);
		if (!item) continue;
		try {
			await publishItem(store, ref.kind, ref.id, actor, now);
			published.push(itemTitle(item));
		} catch (e) {
			if (!(e instanceof WorkflowError)) throw e;
			failed.push({ title: itemTitle(item), error: e.message });
		}
	}
	return { published, failed };
}

// Banenavnene nettsiden bruker. Nøkkelen er id-en på banestatusen.
export const COURSE_IDS = { stovner: 'Stovner Discgolfpark', forsheimer: 'Forsheimer DiskGolfPark' } as const;
export type SiteCourseStatus = CourseStatusData & { course: string };

export type SiteContent = {
	events: SiteEvent[];
	board: (BoardMember & { id: string })[];
	courseStatus: SiteCourseStatus[];
};

// Det som er publisert, i formatet nettsiden bygges fra.
export async function exportSite(store: ContentStore): Promise<SiteContent> {
	const published = <K extends ContentKind>(items: ContentItem<K>[]) =>
		items.filter((i) => i.published !== null) as (ContentItem<K> & { published: DataOf<K> })[];
	const events = toSiteEvents(published(await store.list('event')).map((i) => i.published));
	const board = published(await store.list('board'))
		.sort((a, b) => a.published.order - b.published.order || a.id.localeCompare(b.id))
		.map((i) => ({ id: i.id, name: i.published.name, role: i.published.role, email: i.published.email ?? '', image: `/styret/${i.id}.jpg` }));
	const courseStatus = published(await store.list('course_status')).map((i) => ({
		course: COURSE_IDS[i.id as keyof typeof COURSE_IDS] ?? i.id, ...i.published
	}));
	return { events, board, courseStatus };
}

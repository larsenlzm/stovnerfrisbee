// Utkast → godkjenning → publisert. Ren logikk: tar et element og gir det nye elementet og en loggrad.
import type { ContentItem, ContentKind, DataOf } from './types.ts';

export type Role = 'editor' | 'approver';
export type Actor = { email: string; role: Role };
export type AuditEntry = { actor: string; kind: ContentKind; itemId: string; action: string; details?: unknown };
export type Result<K extends ContentKind> = { item: ContentItem<K>; audit: AuditEntry };

export class WorkflowError extends Error {
	constructor(message: string) {
		super(message);
		this.name = 'WorkflowError';
	}
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const log = (actor: Actor, item: ContentItem, action: string, details?: unknown): AuditEntry => ({
	actor: actor.email, kind: item.kind, itemId: item.id, action, ...(details !== undefined ? { details } : {})
});

export function createItem<K extends ContentKind>(kind: K, id: string, data: DataOf<K>, actor: Actor, now: Date): Result<K> {
	const item: ContentItem<K> = {
		kind, id, status: 'draft', data, published: null, removeRequested: false,
		createdAt: now, createdBy: actor.email, updatedAt: now, updatedBy: actor.email, publishedAt: null, publishedBy: null
	};
	return { item, audit: log(actor, item, 'create') };
}

// Lagre arbeidsversjonen. Nettsiden endres ikke før en godkjenner publiserer.
export function save<K extends ContentKind>(item: ContentItem<K>, data: DataOf<K>, actor: Actor, now: Date, opts: { submit?: boolean; imageChanged?: boolean } = {}): Result<K> {
	const unchanged = item.published !== null && same(data, item.published) && !opts.imageChanged;
	const status = opts.submit ? 'pending' : unchanged ? 'published' : item.status === 'pending' && same(data, item.data) ? 'pending' : 'draft';
	const next = { ...item, data, status, removeRequested: false, updatedAt: now, updatedBy: actor.email } as ContentItem<K>;
	return { item: next, audit: log(actor, item, opts.submit ? 'submit' : 'save') };
}

export function requestRemoval<K extends ContentKind>(item: ContentItem<K>, actor: Actor, now: Date): Result<K> {
	if (item.published === null) throw new WorkflowError('Elementet er ikke publisert');
	const next = { ...item, status: 'pending', removeRequested: true, updatedAt: now, updatedBy: actor.email } as ContentItem<K>;
	return { item: next, audit: log(actor, item, 'request_removal') };
}

function requireApprover(actor: Actor) {
	if (actor.role !== 'approver') throw new WorkflowError('Bare godkjennere kan publisere');
}

// Publiserer arbeidsversjonen, eller tar ned elementet hvis det er bedt om.
export function publish<K extends ContentKind>(item: ContentItem<K>, actor: Actor, now: Date, problems: string[]): Result<K> {
	requireApprover(actor);
	if (item.removeRequested) return unpublish(item, actor, now);
	if (problems.length) throw new WorkflowError(`Kan ikke publiseres: ${problems.join(', ')}`);
	const next = { ...item, status: 'published', published: item.data, removeRequested: false, publishedAt: now, publishedBy: actor.email, updatedAt: now, updatedBy: actor.email } as ContentItem<K>;
	return { item: next, audit: log(actor, item, 'publish') };
}

export function unpublish<K extends ContentKind>(item: ContentItem<K>, actor: Actor, now: Date): Result<K> {
	requireApprover(actor);
	const next = { ...item, status: 'removed', published: null, removeRequested: false, publishedAt: now, publishedBy: actor.email, updatedAt: now, updatedBy: actor.email } as ContentItem<K>;
	return { item: next, audit: log(actor, item, 'unpublish') };
}

// Godkjenneren sender endringen tilbake. Den publiserte versjonen står urørt.
export function reject<K extends ContentKind>(item: ContentItem<K>, actor: Actor, now: Date, reason?: string): Result<K> {
	requireApprover(actor);
	if (item.status !== 'pending') throw new WorkflowError('Elementet venter ikke på godkjenning');
	const next = { ...item, status: 'draft', removeRequested: false, updatedAt: now, updatedBy: actor.email } as ContentItem<K>;
	return { item: next, audit: log(actor, item, 'reject', reason ? { reason } : undefined) };
}

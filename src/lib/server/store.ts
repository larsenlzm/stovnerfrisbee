// Tilgang til innholdet i Postgres. Grensesnittet gjør at logikken kan testes med memoryStore.
import type { AuditEntry } from '../content/workflow.ts';
import type { ContentItem, ContentKind } from '../content/types.ts';

export type Image = { mime: string; bytes: Uint8Array };
export type Slot = 'draft' | 'published';

export interface ContentStore {
	list<K extends ContentKind>(kind: K): Promise<ContentItem<K>[]>;
	get<K extends ContentKind>(kind: K, id: string): Promise<ContentItem<K> | null>;
	// Lagrer elementet og loggraden sammen. Bildet (draft) lagres hvis det er gitt.
	put(item: ContentItem, audit: AuditEntry, image?: Image): Promise<void>;
	// Ved publisering: kopier draft-bildet til published, eller slett published ved fjerning.
	syncPublishedImage(kind: ContentKind, id: string, removed: boolean): Promise<void>;
	getImage(kind: ContentKind, id: string, slot: Slot): Promise<Image | null>;
	history(kind: ContentKind, id: string, limit?: number): Promise<(AuditEntry & { at: Date })[]>;
}

type Row = {
	kind: ContentKind; id: string; status: ContentItem['status']; data: unknown; published: unknown;
	remove_requested: boolean; created_at: string | Date; created_by: string; updated_at: string | Date;
	updated_by: string; published_at: string | Date | null; published_by: string | null;
};

export function fromRow<K extends ContentKind>(r: Row): ContentItem<K> {
	return {
		kind: r.kind as K, id: r.id, status: r.status, data: r.data as ContentItem<K>['data'],
		published: (r.published ?? null) as ContentItem<K>['published'], removeRequested: r.remove_requested,
		createdAt: new Date(r.created_at), createdBy: r.created_by, updatedAt: new Date(r.updated_at), updatedBy: r.updated_by,
		publishedAt: r.published_at ? new Date(r.published_at) : null, publishedBy: r.published_by
	};
}

// Minimalt grensesnitt for en SQL-klient (neon() eller en Pool-klient), så skriptene kan bruke samme kode.
export type Sql = (text: string, params?: unknown[]) => Promise<Record<string, unknown>[]>;
export type Tx = (statements: { text: string; params: unknown[] }[]) => Promise<void>;

const toBytes = (v: unknown): Uint8Array => {
	if (v instanceof Uint8Array) return v;
	if (typeof v === 'string' && v.startsWith('\\x')) {
		const hex = v.slice(2);
		const out = new Uint8Array(hex.length / 2);
		for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
		return out;
	}
	throw new Error('Ukjent bildeformat fra databasen');
};

export function sqlStore(sql: Sql, tx: Tx): ContentStore {
	return {
		async list(kind) {
			return (await sql('select * from content_items where kind = $1 order by created_at', [kind])).map((r) => fromRow(r as Row));
		},
		async get(kind, id) {
			const [r] = await sql('select * from content_items where kind = $1 and id = $2', [kind, id]);
			return r ? fromRow(r as Row) : null;
		},
		async put(item, audit, image) {
			const statements: { text: string; params: unknown[] }[] = [
				{
					text: `insert into content_items (kind, id, status, data, published, remove_requested, created_at, created_by, updated_at, updated_by, published_at, published_by)
						values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
						on conflict (kind, id) do update set status = excluded.status, data = excluded.data, published = excluded.published,
							remove_requested = excluded.remove_requested, updated_at = excluded.updated_at, updated_by = excluded.updated_by,
							published_at = excluded.published_at, published_by = excluded.published_by`,
					params: [item.kind, item.id, item.status, JSON.stringify(item.data), item.published === null ? null : JSON.stringify(item.published),
						item.removeRequested, item.createdAt, item.createdBy, item.updatedAt, item.updatedBy, item.publishedAt, item.publishedBy]
				},
				{
					text: 'insert into audit_log (actor, kind, item_id, action, details) values ($1, $2, $3, $4, $5)',
					params: [audit.actor, audit.kind, audit.itemId, audit.action, audit.details === undefined ? null : JSON.stringify(audit.details)]
				}
			];
			if (image) {
				statements.push({
					text: `insert into content_images (kind, id, slot, mime, bytes) values ($1, $2, 'draft', $3, $4)
						on conflict (kind, id, slot) do update set mime = excluded.mime, bytes = excluded.bytes`,
					params: [item.kind, item.id, image.mime, image.bytes]
				});
			}
			await tx(statements);
		},
		async syncPublishedImage(kind, id, removed) {
			if (removed) {
				await sql(`delete from content_images where kind = $1 and id = $2 and slot = 'published'`, [kind, id]);
				return;
			}
			await sql(
				`insert into content_images (kind, id, slot, mime, bytes)
					select kind, id, 'published', mime, bytes from content_images where kind = $1 and id = $2 and slot = 'draft'
					on conflict (kind, id, slot) do update set mime = excluded.mime, bytes = excluded.bytes`,
				[kind, id]
			);
		},
		async getImage(kind, id, slot) {
			const [r] = await sql('select mime, bytes from content_images where kind = $1 and id = $2 and slot = $3', [kind, id, slot]);
			return r ? { mime: r.mime as string, bytes: toBytes(r.bytes) } : null;
		},
		async history(kind, id, limit = 20) {
			const rows = await sql('select * from audit_log where kind = $1 and item_id = $2 order by at desc limit $3', [kind, id, limit]);
			return rows.map((r) => ({ actor: r.actor as string, kind: r.kind as ContentKind, itemId: r.item_id as string, action: r.action as string,
				...(r.details ? { details: r.details } : {}), at: new Date(r.at as string) }));
		}
	};
}

// For tester og lokal utvikling uten database.
export function memoryStore(): ContentStore & { audit: AuditEntry[]; images: Map<string, Image> } {
	const items = new Map<string, ContentItem>();
	const images = new Map<string, Image>();
	const audit: AuditEntry[] = [];
	const key = (kind: string, id: string) => `${kind}/${id}`;
	return {
		audit,
		images,
		async list(kind) {
			return [...items.values()].filter((i) => i.kind === kind) as never;
		},
		async get(kind, id) {
			return (items.get(key(kind, id)) ?? null) as never;
		},
		async put(item, entry, image) {
			items.set(key(item.kind, item.id), structuredClone(item));
			audit.push(entry);
			if (image) images.set(`${key(item.kind, item.id)}/draft`, image);
		},
		async syncPublishedImage(kind, id, removed) {
			const draft = images.get(`${key(kind, id)}/draft`);
			if (removed || !draft) images.delete(`${key(kind, id)}/published`);
			else images.set(`${key(kind, id)}/published`, draft);
		},
		async getImage(kind, id, slot) {
			return images.get(`${key(kind, id)}/${slot}`) ?? null;
		},
		async history(kind, id) {
			return audit.filter((a) => a.kind === kind && a.itemId === id).reverse().map((a) => ({ ...a, at: new Date(0) }));
		}
	};
}

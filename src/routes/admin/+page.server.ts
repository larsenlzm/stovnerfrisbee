import { fail } from '@sveltejs/kit';
import { getStore, requireActor } from '$lib/server/admin';
import { triggerDeploy } from '$lib/server/deploy';
import type { ContentKind } from '$lib/content/types';
import { eventTab, missing, shortRange, sortByDate, statusBadge } from '$lib/content/admin-view';
import { osloToday } from '$lib/events/live';
import { COURSE_IDS, publishMany, unpublishedChanges } from '$lib/server/content';

const KIND_LABEL = { event: 'Arrangement', board: 'Styret', course_status: 'Banestatus' } as const;
const editHref = (kind: keyof typeof KIND_LABEL, id: string) =>
	kind === 'event' ? `/admin/arrangementer/${id}` : kind === 'board' ? `/admin/styret/${id}` : '/admin/banestatus';

export const load = async ({ locals }) => {
	const store = await getStore();
	const actor = requireActor(locals);
	const today = osloToday();
	const events = await store.list('event');
	const board = await store.list('board');
	const courses = await store.list('course_status');

	const pending = [...events, ...board, ...courses]
		.filter((i) => i.status === 'pending')
		.map((i) => ({
			href: editHref(i.kind, i.id),
			kind: KIND_LABEL[i.kind],
			title: i.kind === 'event' ? (i.data as { title: string }).title : i.kind === 'board' ? (i.data as { name: string }).name : COURSE_IDS[i.id as keyof typeof COURSE_IDS] ?? i.id,
			by: i.updatedBy,
			removal: i.removeRequested
		}));

	const upcoming = sortByDate(events.filter((e) => eventTab(e, today) === 'kommende' && e.data.startDate)).slice(0, 5).map((e) => ({
		id: e.id, title: e.data.title, date: shortRange(e.data), badge: statusBadge(e), missing: missing(e.data)[0]
	}));
	const drafts = events.filter((e) => eventTab(e, today) === 'utkast').length;

	const status = (['stovner', 'forsheimer'] as const).map((id) => {
		const c = courses.find((x) => x.id === id);
		const s = c?.published?.state ?? 'open';
		return { name: id === 'stovner' ? 'Stovner' : 'Forsheimer', label: { open: 'Åpen', closed: 'Stengt', winter: 'Vinterpause' }[s], open: s === 'open', changed: !!c && c.status !== 'published' };
	});

	const changes = actor.role === 'approver'
		? (await unpublishedChanges(store, actor)).map((c) => ({ ...c, key: `${c.kind}:${c.id}`, href: editHref(c.kind, c.id), kindLabel: KIND_LABEL[c.kind] }))
		: [];

	return { pending, upcoming, drafts, status, changes };
};

const DEPLOY_TEXT = {
	started: 'Nettsiden er oppdatert om ca. 1–2 minutter.',
	'not-configured': 'Nettsiden bygges ikke automatisk (DEPLOY_HOOK_URL mangler).',
	failed: 'Nytt bygg av nettsiden kunne ikke startes. Si fra til admin.'
} as const;

const KINDS: ContentKind[] = ['event', 'board', 'course_status'];

export const actions = {
	publiserValgte: async ({ request, locals }) => {
		const actor = requireActor(locals);
		if (actor.role !== 'approver') return fail(403, { message: 'Bare godkjennere kan publisere.' });
		const refs = (await request.formData()).getAll('item').map(String).flatMap((v) => {
			const [kind, ...rest] = v.split(':');
			return KINDS.includes(kind as ContentKind) && rest.length ? [{ kind: kind as ContentKind, id: rest.join(':') }] : [];
		});
		if (!refs.length) return fail(400, { message: 'Velg minst én endring.' });
		const r = await publishMany(await getStore(), refs, actor);
		// Ett bygg for alle, ikke ett per element
		const deploy = r.published.length ? DEPLOY_TEXT[await triggerDeploy()] : '';
		const lines = [
			r.published.length ? `${r.published.length} publisert: ${r.published.join(', ')}.` : '',
			deploy,
			...r.failed.map((f) => `${f.title}: ${f.error}.`)
		].filter(Boolean);
		return { message: lines.join(' '), failed: r.failed.length > 0 };
	}
};

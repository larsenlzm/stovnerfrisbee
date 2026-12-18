import { getStore } from '$lib/server/admin';
import { eventTab, missing, shortRange, sortByDate, statusBadge } from '$lib/content/admin-view';
import { osloToday } from '$lib/events/live';
import { COURSE_IDS } from '$lib/server/content';

const KIND_LABEL = { event: 'Arrangement', board: 'Styret', course_status: 'Banestatus' } as const;
const editHref = (kind: keyof typeof KIND_LABEL, id: string) =>
	kind === 'event' ? `/admin/arrangementer/${id}` : kind === 'board' ? `/admin/styret/${id}` : '/admin/banestatus';

export const load = async () => {
	const store = await getStore();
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

	return { pending, upcoming, drafts, status };
};

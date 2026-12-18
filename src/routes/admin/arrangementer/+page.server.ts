import { getStore } from '$lib/server/admin';
import { eventSubline, eventTab, shortRange, sortByDate, statusBadge, TYPE_LABELS } from '$lib/content/admin-view';
import { osloToday } from '$lib/events/live';

export const load = async () => {
	const store = await getStore();
	const today = osloToday();
	const events = await store.list('event');
	const row = (e: (typeof events)[number]) => ({
		id: e.id,
		title: e.data.title || '(uten navn)',
		sub: eventSubline(e.data),
		date: shortRange(e.data),
		type: TYPE_LABELS[e.data.type],
		registration: e.data.link ? e.data.linkText || 'Lenke' : 'Ingen lenke ennå',
		badge: statusBadge(e),
		tab: eventTab(e, today),
		year: (e.data.startDate ?? e.data.endDate ?? '').slice(0, 4)
	});
	const upcoming = sortByDate(events.filter((e) => eventTab(e, today) !== 'tidligere')).map(row);
	const past = sortByDate(events.filter((e) => eventTab(e, today) === 'tidligere'), -1).map(row);
	const lastYear = String(Number(today.slice(0, 4)) - (Number(today.slice(5, 7)) >= 9 ? 0 : 1));
	return { rows: [...upcoming, ...past], lastYear };
};

// Fra formatet regnearket ga (events.json) til admin-data. Brukes ved engangsflyttingen.
import type { SiteEvent } from '../sheet/types.ts';
import type { EventData, EventType } from './types.ts';

function eventType(categories: string[], e: SiteEvent): EventType {
	if (categories.includes('Liga')) return 'league';
	if (categories.includes('Ukentlig') || e.weekday !== undefined) return 'weekly';
	return 'single';
}

export function fromSiteEvent(e: SiteEvent): EventData {
	const categories = e.category.split(',').map((c) => c.trim()).filter(Boolean);
	return {
		type: eventType(categories, e),
		title: e.title,
		...(e.course ? { course: e.course } : {}),
		...(e.startDate ? { startDate: e.startDate } : {}),
		...(e.endDate && e.endDate !== e.startDate ? { endDate: e.endDate } : {}),
		...(e.endDate && !e.startDate ? { endDate: e.endDate } : {}),
		...(e.weekday !== undefined ? { weekday: e.weekday } : {}),
		dateText: e.date,
		description: e.description,
		...(e.link ? { link: e.link, linkText: e.linkText } : {}),
		categories,
		...(e.resultsLink ? { resultsLink: e.resultsLink } : {})
	};
}

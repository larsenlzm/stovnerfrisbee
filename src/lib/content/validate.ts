// Samme regler som Status-kolonnen i regnearket hadde. Tom liste betyr klar til publisering.
import { dateLabel, sortEvents } from '../sheet/parse.ts';
import type { SiteEvent } from '../sheet/types.ts';
import type { BoardData, CourseStatusData, EventData } from './types.ts';
import { COURSE_STATES, DESCRIPTION_MAX, EVENT_TYPES } from './types.ts';

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const okLink = (s: string) => s.startsWith('https://') || s.startsWith('/');
const isDate = (s: string | undefined) => !!s && ISO.test(s) && !Number.isNaN(Date.parse(`${s}T00:00:00Z`)) && new Date(`${s}T00:00:00Z`).toISOString().startsWith(s);

export function validateEvent(e: EventData): string[] {
	const p: string[] = [];
	if (!EVENT_TYPES.includes(e.type)) p.push('Velg type');
	if (!e.title?.trim()) p.push('Mangler tittel');
	if (!e.startDate && !e.endDate && !e.dateText?.trim()) p.push('Mangler dato');
	if (e.startDate && !isDate(e.startDate)) p.push('Ugyldig startdato');
	if (e.endDate && !isDate(e.endDate)) p.push('Ugyldig sluttdato');
	if (e.startDate && e.endDate && e.endDate < e.startDate) p.push('Sluttdato før startdato');
	if (e.weekday !== undefined && !(Number.isInteger(e.weekday) && e.weekday >= 0 && e.weekday <= 6)) p.push('Ugyldig ukedag');
	if (!e.description?.trim()) p.push('Mangler beskrivelse');
	if (e.link && !okLink(e.link)) p.push('Lenken må starte med https:// eller /');
	if (e.link && !e.linkText?.trim()) p.push('Mangler lenketekst');
	if (!e.categories?.length) p.push('Mangler kategori');
	if (e.resultsLink && !okLink(e.resultsLink)) p.push('Resultatlenken må starte med https:// eller /');
	for (const [i, r] of (e.rounds ?? []).entries()) if (!isDate(r.date)) p.push(`Runde ${i + 1} har ugyldig dato`);
	return p;
}

// Råd som ikke stopper publisering.
export function eventWarnings(e: EventData): string[] {
	const w: string[] = [];
	if ((e.description?.trim().length ?? 0) > DESCRIPTION_MAX) w.push(`Beskrivelsen er lengre enn ${DESCRIPTION_MAX} tegn og kan bli lang i listen`);
	if (!e.link) w.push('Uten lenke viser siden «Mer info kommer»');
	return w;
}

export function validateBoard(b: BoardData, hasImage: boolean): string[] {
	const p: string[] = [];
	if (!Number.isFinite(b.order)) p.push('Mangler rekkefølge');
	if (!b.name?.trim()) p.push('Mangler navn');
	if (!b.role?.trim()) p.push('Mangler rolle');
	if (b.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b.email)) p.push('Ugyldig e-post');
	if (!hasImage) p.push('Mangler bilde');
	return p;
}

export function validateCourseStatus(c: CourseStatusData): string[] {
	const p: string[] = [];
	if (!COURSE_STATES.includes(c.state)) p.push('Velg status');
	if (c.state !== 'open' && !c.message?.trim()) p.push('Skriv en kort forklaring');
	if (c.from && !isDate(c.from)) p.push('Ugyldig fra-dato');
	if (c.to && !isDate(c.to)) p.push('Ugyldig til-dato');
	if (c.from && c.to && c.to < c.from) p.push('Til-dato før fra-dato');
	return p;
}

// Fra admin-data til formatet nettsiden har brukt siden regnearket (events.json).
export function toSiteEvent(e: EventData): SiteEvent {
	const startDate = e.startDate || undefined;
	const endDate = e.endDate || startDate;
	const dateText = e.dateText?.trim();
	return {
		title: e.title.trim(),
		date: dateText || dateLabel(startDate, endDate),
		...(startDate ? { startDate } : {}),
		...(endDate ? { endDate } : {}),
		...(e.weekday !== undefined ? { weekday: e.weekday } : {}),
		...(e.course ? { course: e.course } : {}),
		description: e.description.trim(),
		...(e.link ? { link: e.link, linkText: e.linkText!.trim() } : {}),
		category: e.categories.join(', '),
		...(e.resultsLink ? { resultsLink: e.resultsLink } : {})
	};
}

export function toSiteEvents(items: EventData[]): SiteEvent[] {
	return sortEvents(items.filter((e) => validateEvent(e).length === 0).map(toSiteEvent));
}

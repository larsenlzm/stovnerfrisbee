// Visning i admin: statusmerker, korte datoer og sortering. Ren logikk, testes uten nettleser.
import type { ContentItem, EventData } from './types.ts';
import { validateEvent } from './validate.ts';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'mai', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'des'];
export const WEEKDAYS = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];

export function shortDate(iso: string): string {
	const [, m, d] = iso.split('-').map(Number);
	return `${d}. ${MONTHS[m - 1]}`;
}

export function shortRange(e: EventData): string {
	if (e.type === 'weekly' && e.weekday !== undefined) return `Hver ${WEEKDAYS[e.weekday]}`;
	if (e.startDate && e.endDate && e.endDate !== e.startDate) return `${shortDate(e.startDate)}–${shortDate(e.endDate)}`;
	if (e.startDate) return shortDate(e.startDate);
	return e.dateText ?? '';
}

export type Badge = { label: string; tone: 'published' | 'draft' | 'neutral' };

export function statusBadge(item: Pick<ContentItem, 'status' | 'published' | 'removeRequested'>): Badge {
	if (item.status === 'pending') return { label: item.removeRequested ? 'Venter: ta ned' : 'Venter på godkjenning', tone: 'draft' };
	if (item.status === 'published') return { label: 'Publisert', tone: 'published' };
	if (item.status === 'removed') return { label: 'Tatt ned', tone: 'neutral' };
	return { label: item.published ? 'Endret, ikke sendt' : 'Utkast', tone: 'draft' };
}

export const TYPE_LABELS = { single: 'Enkeltarrangement', league: 'Liga', weekly: 'Ukentlig' } as const;

// Siste dato arrangementet gjelder. Uten dato regnes det som kommende.
const lastDate = (e: EventData) => e.endDate ?? e.startDate ?? e.rounds?.at(-1)?.date;

export type EventTab = 'kommende' | 'utkast' | 'tidligere';

export function eventTab(item: ContentItem<'event'>, today: string): EventTab {
	if (item.status === 'draft' && !item.published) return 'utkast';
	const last = lastDate(item.data);
	return last && last < today ? 'tidligere' : 'kommende';
}

export function sortByDate(items: ContentItem<'event'>[], dir: 1 | -1 = 1) {
	const key = (i: ContentItem<'event'>) => i.data.startDate ?? i.data.endDate ?? '';
	return [...items].sort((a, b) => (key(a) < key(b) ? -dir : key(a) > key(b) ? dir : 0));
}

export function eventSubline(e: EventData): string {
	const course = e.course?.replace(/ Disc ?golf ?park( \d+)?/i, '').replace(/ DiskGolfPark/i, '');
	const parts = [course, e.pdgaTier, e.type === 'league' && e.rounds?.length ? `${e.rounds.length} runder` : undefined];
	return parts.filter(Boolean).join(' · ');
}

export function missing(e: EventData): string[] {
	return validateEvent(e);
}

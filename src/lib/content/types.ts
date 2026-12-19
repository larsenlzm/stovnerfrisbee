// Innholdet admin redigerer. Lagres som JSON i content_items.data og content_items.published.

export type ContentKind = 'event' | 'board' | 'course_status';
export type ItemStatus = 'draft' | 'pending' | 'published' | 'removed';

export const EVENT_TYPES = ['single', 'league', 'weekly'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export const CATEGORIES = ['Ukentlig', 'Liga', 'Turnering', 'PDGA', 'DOUBLES'] as const;
// PDGA velges bare her. Et nivå gir kategorien PDGA på nettsiden. «PDGA» alene betyr at nivået ikke er satt.
export const PDGA_TIERS = ['PDGA', 'PDGA L-tier', 'PDGA C-tier', 'PDGA B-tier', 'PDGA A-tier'] as const;
export const COURSES = ['Stovner Discgolfpark', 'Forsheimer DiskGolfPark'] as const;
export const DESCRIPTION_MAX = 140;

export type EventRound = { date: string; cancelled?: boolean };

export type EventData = {
	type: EventType;
	title: string;
	course?: string;
	startDate?: string; // YYYY-MM-DD
	endDate?: string;
	weekday?: number; // 0 = søndag
	dateText?: string;
	description: string;
	link?: string;
	linkText?: string;
	categories: string[];
	resultsLink?: string;
	pdgaTier?: string;
	showOnFrontpage?: boolean;
	rounds?: EventRound[];
};

export type BoardData = { order: number; name: string; role: string; email?: string };

export const COURSE_STATES = ['open', 'closed', 'winter'] as const;
export type CourseState = (typeof COURSE_STATES)[number];
export type CourseStatusData = { state: CourseState; message?: string; from?: string; to?: string };

export type DataOf<K extends ContentKind> = K extends 'event'
	? EventData
	: K extends 'board'
		? BoardData
		: CourseStatusData;

export type ContentItem<K extends ContentKind = ContentKind> = {
	kind: K;
	id: string;
	status: ItemStatus;
	data: DataOf<K>;
	published: DataOf<K> | null;
	removeRequested: boolean;
	createdAt: Date;
	createdBy: string;
	updatedAt: Date;
	updatedBy: string;
	publishedAt: Date | null;
	publishedBy: string | null;
};

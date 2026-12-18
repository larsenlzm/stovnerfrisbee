// Hjelpere for skjemaet: rydde input, lage ligarunder og kopiere til neste sesong.
import type { EventData, EventRound, EventType } from './types.ts';
import { EVENT_TYPES } from './types.ts';

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const opt = (v: unknown) => str(v) || undefined;

function addDays(iso: string, days: number): string {
	const d = new Date(`${iso}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + days);
	return d.toISOString().slice(0, 10);
}

export function weekdayOf(iso: string): number {
	return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

export function generateRounds(first: string, count: number): EventRound[] {
	const n = Math.max(1, Math.min(30, Math.floor(count) || 1));
	return Array.from({ length: n }, (_, i) => ({ date: addDays(first, 7 * i) }));
}

// Tar det skjemaet sender (JSON) og gir gyldig form på dataene. Reglene sjekkes etterpå av validateEvent.
export function normalizeEvent(raw: unknown): EventData {
	const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
	const type = (EVENT_TYPES as readonly string[]).includes(r.type as string) ? (r.type as EventType) : 'single';
	const rounds = type === 'league' && Array.isArray(r.rounds)
		? r.rounds.map((x) => ({ date: str((x as EventRound)?.date), ...((x as EventRound)?.cancelled ? { cancelled: true } : {}) })).filter((x) => x.date)
		: undefined;
	let startDate = opt(r.startDate);
	let endDate = opt(r.endDate);
	// For ligaer følger start og slutt rundene
	if (rounds?.length) {
		startDate = rounds[0].date;
		endDate = rounds.at(-1)!.date;
	}
	const weekday = typeof r.weekday === 'number' ? r.weekday : type !== 'single' && startDate ? weekdayOf(startDate) : undefined;
	const link = opt(r.link);
	return {
		type,
		title: str(r.title),
		...(opt(r.course) ? { course: opt(r.course) } : {}),
		...(startDate ? { startDate } : {}),
		...(endDate && endDate !== startDate ? { endDate } : {}),
		...(weekday !== undefined ? { weekday } : {}),
		...(opt(r.dateText) ? { dateText: opt(r.dateText) } : {}),
		description: str(r.description),
		...(link ? { link, linkText: str(r.linkText) } : {}),
		categories: Array.isArray(r.categories) ? [...new Set(r.categories.map(str).filter(Boolean))] : [],
		...(opt(r.resultsLink) ? { resultsLink: opt(r.resultsLink) } : {}),
		...(opt(r.pdgaTier) ? { pdgaTier: opt(r.pdgaTier) } : {}),
		...(r.showOnFrontpage ? { showOnFrontpage: true } : {}),
		...(rounds?.length ? { rounds } : {})
	};
}

// Samme oppsett neste år: datoer flyttes 52 uker (samme ukedag), årstall i tittelen oppdateres,
// lenker til påmelding og resultater fjernes fordi de gjelder i fjor.
export function copyForNextYear(e: EventData): EventData {
	const shift = (iso?: string) => (iso ? addDays(iso, 364) : undefined);
	const year = e.startDate ? Number(e.startDate.slice(0, 4)) : undefined;
	const title = year ? e.title.replace(String(year), String(year + 1)) : e.title;
	const { link: _l, linkText: _t, resultsLink: _r, ...rest } = e;
	return {
		...rest,
		title,
		...(e.startDate ? { startDate: shift(e.startDate) } : {}),
		...(e.endDate ? { endDate: shift(e.endDate) } : {}),
		...(e.rounds ? { rounds: e.rounds.map((r) => ({ date: shift(r.date)! })) } : {}),
		// Datoteksten gjelder fjorårets datoer. Uten den lager siden teksten fra datoene.
		...(e.type === 'weekly' && e.dateText ? { dateText: e.dateText } : { dateText: undefined })
	};
}

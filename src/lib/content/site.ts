// Formen nettsiden bruker. content:pull skriver den til src/lib/data/innhold/ ved bygg.

export type SiteEvent = {
	title: string;
	date: string;
	startDate?: string;
	endDate?: string;
	weekday?: number;
	course?: string;
	description: string;
	link?: string;
	linkText?: string;
	category: string;
	resultsLink?: string;
};

export type BoardMember = { name: string; role: string; email: string; image: string };

const MONTHS = [
	'januar', 'februar', 'mars', 'april', 'mai', 'juni',
	'juli', 'august', 'september', 'oktober', 'november', 'desember'
];

function parts(iso: string): { y: number; m: number; d: number } {
	const [y, m, d] = iso.split('-').map(Number);
	return { y, m, d };
}

export function dateLabel(start?: string, end?: string): string {
	const s = start || end;
	const e = end || start;
	if (!s || !e) return '';
	const a = parts(s);
	const b = parts(e);
	if (s === e) return `${a.d}. ${MONTHS[a.m - 1]} ${a.y}`;
	if (a.y === b.y && a.m === b.m) return `${a.d}.–${b.d}. ${MONTHS[a.m - 1]} ${a.y}`;
	if (a.y === b.y) return `${a.d}. ${MONTHS[a.m - 1]} – ${b.d}. ${MONTHS[b.m - 1]} ${a.y}`;
	return `${a.d}. ${MONTHS[a.m - 1]} ${a.y} – ${b.d}. ${MONTHS[b.m - 1]} ${b.y}`;
}

export function sortEvents(events: SiteEvent[]): SiteEvent[] {
	const undated = events.filter((e) => !e.startDate);
	const dated = events
		.filter((e) => e.startDate)
		.sort((a, b) => (a.startDate! < b.startDate! ? -1 : a.startDate! > b.startDate! ? 1 : 0));
	return [...undated, ...dated];
}

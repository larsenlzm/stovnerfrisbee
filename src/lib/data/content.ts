import type { SiteEvent, BoardMember } from '../content/site.ts';
import eventsJson from './innhold/events.json';
import boardJson from './innhold/board.json';
import courseStatusJson from './innhold/course-status.json';

export const courses = [
	{
		name: 'Stovner Discgolfpark',
		description:
			'18-hulls bane gjennom variert terreng i Stovnerlia. En av Norges eldste discgolfbaner, etablert i 1993. Byr på tekniske og lengre kast med betydelig høydeforskjell.',
		holes: 18,
		par: 57,
		distanceM: 2034,
		difficulty: 'Vanskelig',
		roundTimeMin: 120,
		established: 1993,
		designer: 'Espen Møkkelgjerd',
		rating: 3.9,
		ratingCount: 3984,
		baskets: 'DISCatcher Pro (28 kjeder)',
		tees: 'Kunstgress',
		amenities: { dogs: true, cart: true, stroller: true, restrooms: false, water: false },
		udiscLink: 'https://udisc.com/courses/stovner-discgolfpark-iohl',
		beginners: [
			'Nybegynnere kan spille en kortbane med de ni korteste hullene.',
			'Det er en kasteplass ved klubbhuset ved hull 2.'
		],
		directions: [
			'T-bane linje 5 til Rommen, ca. 6 minutter å gå til banen.',
			'Med bil: parker ved Rommen skole og kultursenter, Karen Platous vei 31. Sjekk skiltingen og følg parkeringsreglene der.'
		],
		coords: { lat: 59.967007, lng: 10.915872 }
	},
	{
		name: 'Forsheimer DiscgolfPark 2023',
		// Navnet arrangementene bruker i `course`
		eventCourse: 'Forsheimer DiskGolfPark',
		description:
			'18-hulls bane ved Forsheimer med utfordrende terreng og stor høydeforskjell.',
		holes: 18,
		par: 57,
		distanceM: 1589,
		difficulty: 'Vanskelig',
		roundTimeMin: 120,
		established: 2012,
		rating: 3.5,
		ratingCount: 834,
		baskets: 'DiscGolfPark Pro',
		tees: 'Kunstgress',
		amenities: { dogs: true, cart: false, stroller: false, restrooms: false, water: false },
		udiscLink: 'https://udisc.com/courses/forsheimer-discgolf-park-2023-NtdI',
		directions: ['T-bane linje 5 til Rommen eller Stovner, ca. 10 minutter å gå til banen.'],
		coords: { lat: 59.957847, lng: 10.9149 }
	}
];

// Banestatus fra admin (course-status.json). `course` er banenavnet arrangementene bruker.
export type CourseStatus = { course: string; state: 'open' | 'closed' | 'winter'; message?: string; from?: string; to?: string };
export const courseStatus = courseStatusJson as CourseStatus[];

export type Closure = { label: string; text: string };

// Er banen stengt i dag? Fra og til er valgfrie og gjelder hele dager.
export function courseClosure(courseName: string, today: string, statuses: CourseStatus[] = courseStatus): Closure | undefined {
	const s = statuses.find((x) => x.course === courseName);
	if (!s || s.state === 'open') return undefined;
	if ((s.from && today < s.from) || (s.to && today > s.to)) return undefined;
	return { label: s.state === 'winter' ? 'Vinterstengt' : 'Stengt', text: s.message ?? '' };
}

// Første bane som er stengt i dag, hvis noen (vises i statusstripen)
export function closedCourse(today: string, statuses: CourseStatus[] = courseStatus) {
	for (const c of courses) {
		const closure = courseClosure(c.eventCourse ?? c.name, today, statuses);
		if (closure) return { name: c.name, ...closure };
	}
	return undefined;
}

export const events: SiteEvent[] = eventsJson;

export const boardMembers: BoardMember[] = boardJson;

export const socialLinks = [
	{ name: 'Facebook', href: 'https://www.facebook.com/Stovnerfrisbeeklubb', label: 'Følg oss på Facebook' },
	{ name: 'Instagram', href: 'https://www.instagram.com/stovnerfrisbee', label: 'Instagram' },
	{ name: 'UDisc', href: 'https://udisc.com/events?courseId=ZiBrXtmJjmsj8DWRe', label: 'UDisc' },
	{ name: 'DGScene', href: 'https://www.discgolfscene.com/course/2776/stovner-disc-golf-park/tournaments', label: 'PDGA' }
];

export const navLinks = [
	{ href: '/ny-til-discgolf', label: 'Ny til discgolf' },
	{ href: '/banene', label: 'Banene' },
	{ href: '/arrangementer', label: 'Arrangementer' },
	{ href: '/om-klubben', label: 'Om klubben' },
	{ href: '/bli-medlem', label: 'Bli medlem', cta: true }
];

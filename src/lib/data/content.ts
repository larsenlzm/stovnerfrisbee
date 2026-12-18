import type { SiteEvent, BoardMember } from '../sheet/types.ts';
import eventsJson from './sheet/events.json';
import boardJson from './sheet/board.json';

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
			'Kort layout med ni av de korteste hullene, laget for nybegynnere.',
			'Treningsområde med driving range finnes ved klubbhuset ved hull 2.'
		],
		directions: [
			'T-bane linje 5 til Rommen, ca. 6 minutter å gå til banen.',
			'Med bil: parker ved Rommen skole og kultursenter, Karen Platous vei 31. Sjekk skiltingen og følg parkeringsreglene der.'
		],
		coords: { lat: 59.967007, lng: 10.915872 },
		// Vinterstengt fra og med `from` (YYYY-MM-DD). Fjern blokken når kurvene er oppe igjen.
		closed: {
			from: '2026-11-29',
			text: 'Kurvene er tatt ned for vinteren. Vi åpner igjen i slutten av mars.'
		}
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

// Banen som er stengt i dag, hvis noen (vises på forsiden og banekortet)
export function closedCourse(today: string) {
	return courses.find((c) => 'closed' in c && c.closed && today >= c.closed.from);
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

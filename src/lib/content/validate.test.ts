import { describe, expect, it } from 'vitest';
import { eventWarnings, toSiteEvent, toSiteEvents, validateBoard, validateCourseStatus, validateEvent } from './validate.ts';
import type { EventData } from './types.ts';

const vaarliga: EventData = {
	type: 'league',
	title: 'Vårligaen 2026',
	course: 'Stovner Discgolfpark',
	startDate: '2026-04-29',
	endDate: '2026-06-17',
	weekday: 3,
	dateText: 'Onsdager 29. apr – 17. jun',
	description: '8 runder ligaspill på Stovner, presentert av Stovner Frisbeeklubb og Team Innova Norge.',
	link: 'https://tjing.se/tour/3fa54bea-456c-4e48-b75c-6748ad2a1b00/',
	linkText: 'Mer info på Tjing',
	categories: ['Ukentlig', 'PDGA'],
	resultsLink: '/arrangementer/varligaen-2026'
};

describe('validateEvent', () => {
	it('godtar et komplett arrangement', () => expect(validateEvent(vaarliga)).toEqual([]));
	it('lenke er valgfri, men krever lenketekst når den er satt', () => {
		expect(validateEvent({ ...vaarliga, link: undefined, linkText: undefined })).toEqual([]);
		expect(validateEvent({ ...vaarliga, linkText: '' })).toEqual(['Mangler lenketekst']);
	});
	it('finner manglende felt og dårlige datoer', () => {
		expect(validateEvent({ ...vaarliga, title: ' ', startDate: '2026-02-30', categories: [] })).toEqual([
			'Mangler tittel', 'Ugyldig startdato', 'Mangler kategori'
		]);
	});
	it('stopper sluttdato før start, men lang beskrivelse er bare en advarsel', () => {
		const e = { ...vaarliga, description: 'x'.repeat(141), endDate: '2026-04-01' };
		expect(validateEvent(e)).toEqual(['Sluttdato før startdato']);
		expect(eventWarnings(e)).toEqual(['Beskrivelsen er lengre enn 140 tegn og kan bli lang i listen']);
	});
	it('krever dato eller datotekst', () => {
		expect(validateEvent({ ...vaarliga, startDate: undefined, endDate: undefined, dateText: '' })).toEqual(['Mangler dato']);
	});
});

describe('toSiteEvent', () => {
	it('gir samme format som events.json fra regnearket', () => {
		expect(toSiteEvent(vaarliga)).toEqual({
			title: 'Vårligaen 2026',
			date: 'Onsdager 29. apr – 17. jun',
			startDate: '2026-04-29',
			endDate: '2026-06-17',
			weekday: 3,
			course: 'Stovner Discgolfpark',
			description: vaarliga.description,
			link: vaarliga.link,
			linkText: 'Mer info på Tjing',
			category: 'Ukentlig, PDGA',
			resultsLink: '/arrangementer/varligaen-2026'
		});
	});
	it('lager datotekst og sluttdato når de mangler', () => {
		const e = toSiteEvent({ type: 'single', title: 'Doubles', startDate: '2027-05-01', description: 'Lag', categories: ['DOUBLES'] });
		expect(e).toMatchObject({ date: '1. mai 2027', endDate: '2027-05-01', category: 'DOUBLES' });
		expect(e).not.toHaveProperty('link');
	});
	it('toSiteEvents hopper over ugyldige og sorterer udaterte først', () => {
		const list = toSiteEvents([
			vaarliga,
			{ type: 'weekly', title: 'Torsdagsgolf', dateText: 'Hver torsdag', description: 'Åpen', categories: ['Ukentlig'] },
			{ ...vaarliga, title: '' }
		]);
		expect(list.map((e) => e.title)).toEqual(['Torsdagsgolf', 'Vårligaen 2026']);
	});
});

describe('styret og banestatus', () => {
	it('styremedlem trenger navn, rolle og bilde', () => {
		expect(validateBoard({ order: 1, name: 'A', role: 'Leder', email: 'a@b.no' }, true)).toEqual([]);
		expect(validateBoard({ order: 1, name: '', role: 'Leder', email: 'feil' }, false)).toEqual(['Mangler navn', 'Ugyldig e-post', 'Mangler bilde']);
	});
	it('stengt bane trenger forklaring, åpen gjør ikke', () => {
		expect(validateCourseStatus({ state: 'open' })).toEqual([]);
		expect(validateCourseStatus({ state: 'winter' })).toEqual(['Skriv en kort forklaring']);
		expect(validateCourseStatus({ state: 'closed', message: 'Turnering', from: '2027-05-02', to: '2027-05-01' })).toEqual(['Til-dato før fra-dato']);
	});
});

describe('lenker', () => {
	it('godtar sider her på nettsiden (starter med /), som /norges-cup', () => {
		expect(validateEvent({ ...vaarliga, link: '/norges-cup', linkText: 'Til Norges Cup-siden' })).toEqual([]);
		expect(validateEvent({ ...vaarliga, link: 'norges-cup' })).toContain('Lenken må starte med https:// eller /');
	});
});

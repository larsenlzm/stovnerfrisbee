import { describe, expect, it } from 'vitest';
import { autoDateText, dateLabel, sortEvents, type SiteEvent } from './site.ts';

describe('dateLabel', () => {
	it('formats ranges in Norwegian', () => {
		expect(dateLabel('2026-05-30', '2026-05-31')).toBe('30.–31. mai 2026');
		expect(dateLabel('2026-06-15', '2026-06-15')).toBe('15. juni 2026');
		expect(dateLabel('2026-05-30', '2026-06-02')).toBe('30. mai – 2. juni 2026');
		expect(dateLabel('2026-12-30', '2027-01-02')).toBe('30. desember 2026 – 2. januar 2027');
		expect(dateLabel(undefined, '2026-11-05')).toBe('5. november 2026');
	});
});

describe('sortEvents', () => {
	const e = (title: string, startDate?: string): SiteEvent => ({
		title, date: '', ...(startDate ? { startDate } : {}), description: '', category: ''
	});
	it('puts undated first (stable), then ascending', () => {
		const out = sortEvents([e('c', '2026-05-30'), e('a'), e('d', '2026-04-29'), e('b')]);
		expect(out.map((x) => x.title)).toEqual(['a', 'b', 'd', 'c']);
	});
});

describe('autoDateText', () => {
	const base = { title: 'X', description: 'Y', categories: [] as string[] };
	it('ligaer og ukentlige med ukedag får kort form', () => {
		expect(autoDateText({ ...base, type: 'league', weekday: 3, startDate: '2027-04-28', endDate: '2027-06-16' })).toBe('Onsdager 28. apr – 16. jun');
		expect(autoDateText({ ...base, type: 'weekly', weekday: 4, startDate: '2027-01-07', endDate: '2027-12-30' })).toBe('Torsdager 7. jan – 30. des');
	});
	it('enkeltarrangementer får samme tekst som før', () => {
		expect(autoDateText({ ...base, type: 'single', startDate: '2027-05-29', endDate: '2027-05-30' })).toBe('29.–30. mai 2027');
		expect(autoDateText({ ...base, type: 'single', startDate: '2027-09-18' })).toBe('18. september 2027');
	});
	it('liga uten sluttdato eller ukedag faller tilbake til vanlig tekst', () => {
		expect(autoDateText({ ...base, type: 'league', weekday: 3, startDate: '2027-04-28' })).toBe('28. april 2027');
		expect(autoDateText({ ...base, type: 'weekly', startDate: '2027-04-28', endDate: '2027-06-16' })).toBe('28. april – 16. juni 2027');
	});
});

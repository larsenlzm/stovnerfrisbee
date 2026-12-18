import { describe, expect, it } from 'vitest';
import { copyForNextYear, generateRounds, normalizeEvent } from './edit.ts';

describe('skjemahjelpere', () => {
	it('lager ukentlige runder', () => {
		expect(generateRounds('2027-04-28', 3)).toEqual([{ date: '2027-04-28' }, { date: '2027-05-05' }, { date: '2027-05-12' }]);
	});

	it('rydder input og setter liga-datoer fra rundene', () => {
		const e = normalizeEvent({
			type: 'league', title: ' Vårligaen 2027 ', description: 'x', categories: ['Liga', 'Liga', ''], link: '', linkText: 'ignoreres',
			rounds: [{ date: '2027-04-28' }, { date: '2027-05-05', cancelled: true }], startDate: '2000-01-01'
		});
		expect(e).toEqual({
			type: 'league', title: 'Vårligaen 2027', startDate: '2027-04-28', endDate: '2027-05-05', weekday: 3,
			description: 'x', categories: ['Liga'], rounds: [{ date: '2027-04-28' }, { date: '2027-05-05', cancelled: true }]
		});
	});

	it('ukjent type blir enkeltarrangement uten runder', () => {
		const e = normalizeEvent({ type: 'tull', title: 'A', rounds: [{ date: '2027-01-01' }] });
		expect(e.type).toBe('single');
		expect(e).not.toHaveProperty('rounds');
	});

	it('kopierer til neste år med samme ukedag og uten fjorårets lenker', () => {
		const next = copyForNextYear({
			type: 'league', title: 'Vårligaen 2026', startDate: '2026-04-29', endDate: '2026-06-17', weekday: 3, dateText: 'Onsdager 29. apr – 17. jun',
			description: 'd', categories: ['Liga'], link: 'https://tjing.se/x', linkText: 'Tjing', resultsLink: '/r', rounds: [{ date: '2026-04-29' }]
		});
		expect(next).toMatchObject({ title: 'Vårligaen 2027', startDate: '2027-04-28', endDate: '2027-06-16', weekday: 3, rounds: [{ date: '2027-04-28' }] });
		expect(next.dateText).toBeUndefined();
		expect(next).not.toHaveProperty('link');
		expect(next).not.toHaveProperty('resultsLink');
	});
});

import { describe, expect, it } from 'vitest';
import { copyForNextYear, generateRounds, normalizeEvent, pdgaTierFromText, withoutAutoDateText, withPdgaTier } from './edit.ts';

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

describe('PDGA', () => {
	const base = { type: 'single', title: 'X', description: 'Y', startDate: '2027-05-01' };

	it('nivået styrer kategorien PDGA', () => {
		expect(normalizeEvent({ ...base, categories: ['Turnering'], pdgaTier: 'PDGA C-tier' }).categories).toEqual(['Turnering', 'PDGA']);
		// «Ikke PDGA» fjerner kategorien, selv om den lå i kategoriene fra før
		const off = normalizeEvent({ ...base, categories: ['Turnering', 'PDGA'] });
		expect(off.categories).toEqual(['Turnering']);
		expect(off.pdgaTier).toBeUndefined();
	});

	it('kategoriene står i fast rekkefølge, som på nettsiden i dag', () => {
		const e = normalizeEvent({ ...base, categories: ['DOUBLES', 'Turnering'], pdgaTier: 'PDGA' });
		expect(e.categories).toEqual(['Turnering', 'PDGA', 'DOUBLES']);
	});

	it('ukjente nivåer godtas ikke', () => {
		const e = normalizeEvent({ ...base, categories: ['Turnering'], pdgaTier: 'PDGA Z-tier' });
		expect(e.pdgaTier).toBeUndefined();
		expect(e.categories).toEqual(['Turnering']);
	});

	it('finner nivået i beskrivelsen', () => {
		expect(pdgaTierFromText('Årets store turnering — PDGA C-tier.')).toBe('PDGA C-tier');
		expect(pdgaTierFromText('PDGA b-tier presentert av MVP')).toBe('PDGA B-tier');
		expect(pdgaTierFromText('Sesongåpning, ikke PDGA.')).toBeUndefined();
	});

	it('gamle arrangementer med kategorien PDGA får nivå når de åpnes', () => {
		const e = { type: 'single' as const, title: 'X', description: 'PDGA C-tier med to runder', categories: ['Turnering', 'PDGA'] };
		expect(withPdgaTier(e).pdgaTier).toBe('PDGA C-tier');
		expect(withPdgaTier({ ...e, description: 'Ukentlig' }).pdgaTier).toBe('PDGA');
		expect(withPdgaTier({ ...e, categories: ['Turnering'] }).pdgaTier).toBeUndefined();
		// Et nivå som er satt, beholdes
		expect(withPdgaTier({ ...e, pdgaTier: 'PDGA B-tier' }).pdgaTier).toBe('PDGA B-tier');
	});
});

describe('datotekst', () => {
	const e = { type: 'single' as const, title: 'X', description: 'Y', categories: ['Turnering'], startDate: '2027-05-29', endDate: '2027-05-30' };
	it('fjerner en datotekst som bare gjentar datoene, så den følger datoene videre', () => {
		expect(withoutAutoDateText({ ...e, dateText: '29.–30. mai 2027' }).dateText).toBeUndefined();
		expect(withoutAutoDateText({ ...e, type: 'league', weekday: 3, startDate: '2027-04-28', endDate: '2027-06-16', dateText: 'Onsdager 28. apr – 16. jun' }).dateText).toBeUndefined();
	});
	it('beholder egen tekst', () => {
		expect(withoutAutoDateText({ ...e, dateText: 'Hver torsdag 17:30–20:30' }).dateText).toBe('Hver torsdag 17:30–20:30');
	});
	it('skjemaet lagrer ikke en tekst som er lik den automatiske', () => {
		expect(normalizeEvent({ ...e, dateText: '29.–30. mai 2027' }).dateText).toBeUndefined();
	});
});

import { describe, it, expect } from 'vitest';
import { events, boardMembers } from './content';
import eventsJson from './innhold/events.json';
import boardJson from './innhold/board.json';

// Innholdet endres i admin, så testene sjekker formen og ikke antall eller titler.
describe('content snapshots', () => {
	it('events', () => {
		expect(events.length).toBeGreaterThan(0);
		expect(events).toEqual(eventsJson);
		for (const e of events) {
			expect(e.title).toBeTruthy();
			expect(e.date).toBeTruthy();
			expect(typeof e.category).toBe('string');
		}
		const dated = events.filter((e) => e.startDate).map((e) => e.startDate!);
		expect(dated).toEqual([...dated].sort());
	});
	it('board', () => {
		expect(boardMembers.length).toBeGreaterThan(0);
		expect(boardMembers).toEqual(boardJson);
		for (const m of boardMembers) {
			expect(m.name).toBeTruthy();
			expect(m.role).toBeTruthy();
			expect(m.image).toMatch(/^\/styret\/r[0-9a-f]+\.jpg$/);
		}
	});
});

describe('banestatus', async () => {
	const { closedCourse, courseClosure } = await import('./content');
	const statuses = [
		{ course: 'Stovner Discgolfpark', state: 'winter' as const, from: '2026-11-29', message: 'Kurvene er tatt ned.' },
		{ course: 'Forsheimer DiskGolfPark', state: 'closed' as const, from: '2027-05-01', to: '2027-05-02', message: 'Turnering.' }
	];
	it('vinterstengt fra og med fra-datoen', () => {
		expect(courseClosure('Stovner Discgolfpark', '2026-11-28', statuses)).toBeUndefined();
		expect(courseClosure('Stovner Discgolfpark', '2026-11-29', statuses)).toEqual({ label: 'Vinterstengt', text: 'Kurvene er tatt ned.' });
	});
	it('stengt bare mellom fra og til', () => {
		expect(courseClosure('Forsheimer DiskGolfPark', '2027-05-02', statuses)?.label).toBe('Stengt');
		expect(courseClosure('Forsheimer DiskGolfPark', '2027-05-03', statuses)).toBeUndefined();
	});
	it('stripen viser banens visningsnavn', () => {
		expect(closedCourse('2027-05-01', [statuses[1]])).toEqual({ name: 'Forsheimer DiscgolfPark 2023', label: 'Stengt', text: 'Turnering.' });
		expect(closedCourse('2027-05-01', [])).toBeUndefined();
	});
});

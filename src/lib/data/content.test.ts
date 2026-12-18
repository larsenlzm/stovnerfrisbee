import { describe, it, expect } from 'vitest';
import { events, boardMembers } from './content';
import eventsJson from './sheet/events.json';
import boardJson from './sheet/board.json';

describe('content snapshots', () => {
	it('events', () => {
		expect(events).toHaveLength(12);
		expect(events[0].title).toBe('Torsdagsgolf');
		expect(events.at(-1)?.title).toBe('Norges Cup #4');
		const liga = events.find((e) => e.title.startsWith('Vårligaen'));
		expect(liga?.weekday).toBe(3);
		expect(liga?.resultsLink).toBe('/arrangementer/varligaen-2026');
	});
	it('board', () => {
		expect(boardMembers).toHaveLength(6);
		expect(boardMembers[0]).toEqual({
			name: 'Herman Walther',
			role: 'Leder',
			email: 'herman@stovnerfrisbee.no',
			image: '/styret/rabb0462.jpg'
		});
	});
	it('snapshot files back the exports', () => {
		expect(eventsJson).toHaveLength(12);
		expect(boardJson).toHaveLength(6);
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

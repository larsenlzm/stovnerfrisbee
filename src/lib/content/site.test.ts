import { describe, expect, it } from 'vitest';
import { dateLabel, sortEvents, type SiteEvent } from './site.ts';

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

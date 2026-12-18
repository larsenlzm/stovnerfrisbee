import { describe, expect, it } from 'vitest';
import { assertSiteContent, decideContentSource } from './source.ts';

describe('innholdskilde', () => {
	it('bruker databasen når DATABASE_URL er satt', () => expect(decideContentSource({ DATABASE_URL: 'x', VERCEL: '1' })).toBe('db'));
	it('stopper bygget på Vercel uten database', () => expect(decideContentSource({ VERCEL: '1' })).toHaveProperty('error'));
	it('bruker kopien lokalt', () => expect(decideContentSource({})).toBe('snapshot'));
	it('stopper når noe er tomt', () => {
		expect(() => assertSiteContent({ events: [], board: [1] })).toThrow('arrangementer');
		expect(() => assertSiteContent({ events: [1], board: [] })).toThrow('styremedlemmer');
	});
});

import { describe, expect, it } from 'vitest';
import { eventSubline, eventTab, shortRange, statusBadge } from './admin-view.ts';
import type { ContentItem, EventData } from './types.ts';

const ev = (data: Partial<EventData>, rest: Partial<ContentItem<'event'>> = {}): ContentItem<'event'> => ({
	kind: 'event', id: 'x', status: 'published', data: { type: 'single', title: 'T', description: 'd', categories: ['Turnering'], ...data },
	published: null, removeRequested: false, createdAt: new Date(), createdBy: '', updatedAt: new Date(), updatedBy: '', publishedAt: null, publishedBy: null, ...rest
});

describe('admin-visning', () => {
	it('korte datoer', () => {
		expect(shortRange({ type: 'league', title: '', description: '', categories: [], startDate: '2027-04-28', endDate: '2027-06-16' })).toBe('28. apr–16. jun');
		expect(shortRange({ type: 'weekly', title: '', description: '', categories: [], weekday: 4 })).toBe('Hver torsdag');
	});
	it('statusmerker', () => {
		expect(statusBadge({ status: 'draft', published: null, removeRequested: false }).label).toBe('Utkast');
		expect(statusBadge({ status: 'draft', published: {} as never, removeRequested: false }).label).toBe('Endret, ikke sendt');
		expect(statusBadge({ status: 'pending', published: null, removeRequested: true }).label).toBe('Venter: ta ned');
	});
	it('faner', () => {
		expect(eventTab(ev({ endDate: '2026-01-01' }), '2027-01-01')).toBe('tidligere');
		expect(eventTab(ev({ startDate: '2027-05-01' }), '2027-01-01')).toBe('kommende');
		expect(eventTab(ev({}, { status: 'draft' }), '2027-01-01')).toBe('utkast');
		expect(eventTab(ev({ dateText: 'Hver torsdag' }), '2027-01-01')).toBe('kommende');
	});
	it('underlinje', () => {
		expect(eventSubline({ type: 'league', title: '', description: '', categories: [], course: 'Stovner Discgolfpark', pdgaTier: 'PDGA L-tier', rounds: [{ date: '2027-04-28' }, { date: '2027-05-05' }] })).toBe('Stovner · PDGA L-tier · 2 runder');
	});
});

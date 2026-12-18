import { describe, expect, it } from 'vitest';
import { createItem, publish, reject, requestRemoval, save, unpublish, WorkflowError } from './workflow.ts';
import type { Actor } from './workflow.ts';
import type { CourseStatusData } from './types.ts';

const editor: Actor = { email: 'red@x.no', role: 'editor' };
const approver: Actor = { email: 'td@x.no', role: 'approver' };
const t = new Date('2027-01-01T10:00:00Z');
const open: CourseStatusData = { state: 'open' };
const winter: CourseStatusData = { state: 'winter', message: 'Kurvene er tatt ned.' };

describe('arbeidsflyt', () => {
	it('nytt element er utkast og ikke publisert', () => {
		const { item, audit } = createItem('course_status', 'stovner', open, editor, t);
		expect(item.status).toBe('draft');
		expect(item.published).toBeNull();
		expect(audit).toEqual({ actor: 'red@x.no', kind: 'course_status', itemId: 'stovner', action: 'create' });
	});

	it('redaktør kan sende til godkjenning, men ikke publisere', () => {
		const { item } = createItem('course_status', 'stovner', open, editor, t);
		const sent = save(item, winter, editor, t, { submit: true }).item;
		expect(sent.status).toBe('pending');
		expect(() => publish(sent, editor, t, [])).toThrow(WorkflowError);
	});

	it('publisering kopierer arbeidsversjonen og registrerer godkjenneren', () => {
		const { item } = createItem('course_status', 'stovner', winter, editor, t);
		const pub = publish(item, approver, t, []).item;
		expect(pub).toMatchObject({ status: 'published', published: winter, publishedBy: 'td@x.no' });
	});

	it('stopper publisering når noe mangler', () => {
		const { item } = createItem('course_status', 'stovner', winter, editor, t);
		expect(() => publish(item, approver, t, ['Mangler tittel'])).toThrow('Mangler tittel');
	});

	it('endring av publisert element beholder publisert versjon til ny godkjenning', () => {
		const pub = publish(createItem('course_status', 'stovner', winter, editor, t).item, approver, t, []).item;
		const edited = save(pub, open, editor, t).item;
		expect(edited.status).toBe('draft');
		expect(edited.published).toEqual(winter);
	});

	it('lagres samme innhold som publisert, er status publisert igjen', () => {
		const pub = publish(createItem('course_status', 'stovner', winter, editor, t).item, approver, t, []).item;
		expect(save(save(pub, open, editor, t).item, winter, editor, t).item.status).toBe('published');
	});

	it('nytt bilde regnes som endring selv om teksten er lik', () => {
		const pub = publish(createItem('course_status', 'stovner', winter, editor, t).item, approver, t, []).item;
		expect(save(pub, winter, editor, t, { imageChanged: true }).item.status).toBe('draft');
	});

	it('forespurt fjerning tar ned elementet når det godkjennes', () => {
		const pub = publish(createItem('course_status', 'stovner', winter, editor, t).item, approver, t, []).item;
		const req = requestRemoval(pub, editor, t).item;
		expect(req).toMatchObject({ status: 'pending', removeRequested: true, published: winter });
		const { item, audit } = publish(req, approver, t, ['ignoreres ved fjerning']);
		expect(item).toMatchObject({ status: 'removed', published: null, removeRequested: false });
		expect(audit.action).toBe('unpublish');
	});

	it('kan ikke be om fjerning av noe som ikke er publisert', () => {
		expect(() => requestRemoval(createItem('course_status', 's', open, editor, t).item, editor, t)).toThrow(WorkflowError);
	});

	it('avvisning sender tilbake til utkast og logger grunnen', () => {
		const sent = save(createItem('course_status', 's', open, editor, t).item, winter, editor, t, { submit: true }).item;
		const { item, audit } = reject(sent, approver, t, 'Feil dato');
		expect(item.status).toBe('draft');
		expect(audit.details).toEqual({ reason: 'Feil dato' });
	});

	it('bare godkjennere kan ta ned', () => {
		const pub = publish(createItem('course_status', 's', winter, editor, t).item, approver, t, []).item;
		expect(() => unpublish(pub, editor, t)).toThrow(WorkflowError);
	});
});

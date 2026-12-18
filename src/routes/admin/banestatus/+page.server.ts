import { fail } from '@sveltejs/kit';
import { getStore, requireActor } from '$lib/server/admin';
import { COURSE_IDS, publishItem, rejectItem, saveItem, WorkflowError } from '$lib/server/content';
import { deployMessage, triggerDeploy } from '$lib/server/deploy';
import { courses as siteCourses } from '$lib/data/content';
import { statusBadge } from '$lib/content/admin-view';
import { validateCourseStatus } from '$lib/content/validate';
import { COURSE_STATES, type CourseState, type CourseStatusData } from '$lib/content/types';

type CourseId = keyof typeof COURSE_IDS;
const IDS = Object.keys(COURSE_IDS) as CourseId[];

export const load = async () => {
	const store = await getStore();
	const items = await store.list('course_status');
	return {
		courses: IDS.map((id) => {
			const item = items.find((i) => i.id === id);
			return {
				id,
				name: siteCourses.find((c) => (c.eventCourse ?? c.name) === COURSE_IDS[id])?.name ?? COURSE_IDS[id],
				data: (item?.data ?? { state: 'open' }) as CourseStatusData,
				badge: item ? statusBadge(item) : null,
				pending: item?.status === 'pending',
				updatedBy: item?.updatedBy ?? null
			};
		})
	};
};

function readForm(form: FormData): { id: CourseId; data: CourseStatusData } | null {
	const id = String(form.get('id')) as CourseId;
	if (!IDS.includes(id)) return null;
	const state = String(form.get('state')) as CourseState;
	const s = (k: string) => String(form.get(k) ?? '').trim() || undefined;
	const data: CourseStatusData = { state: COURSE_STATES.includes(state) ? state : 'open' };
	if (data.state !== 'open') Object.assign(data, Object.fromEntries(Object.entries({ message: s('message'), from: s('from'), to: s('to') }).filter(([, v]) => v)));
	return { id, data };
}

export const actions = {
	lagre: async ({ request, locals }) => {
		const actor = requireActor(locals);
		const form = await request.formData();
		const parsed = readForm(form);
		if (!parsed) return fail(400, { error: true, message: 'Ukjent bane' });
		const submit = form.get('send') === '1';
		const problems = validateCourseStatus(parsed.data);
		if (submit && problems.length) return fail(400, { error: true, id: parsed.id, message: `${problems.join('. ')}.` });
		await saveItem(await getStore(), 'course_status', parsed.id, parsed.data, actor, { submit });
		return { id: parsed.id, message: submit ? 'Sendt til godkjenning.' : 'Lagret.' };
	},
	publiser: async ({ request, locals }) => {
		const actor = requireActor(locals);
		const parsed = readForm(await request.formData());
		if (!parsed) return fail(400, { error: true, message: 'Ukjent bane' });
		if (actor.role !== 'approver') return fail(403, { error: true, id: parsed.id, message: 'Bare godkjennere kan publisere.' });
		const problems = validateCourseStatus(parsed.data);
		if (problems.length) return fail(400, { error: true, id: parsed.id, message: `${problems.join('. ')}.` });
		const store = await getStore();
		try {
			await saveItem(store, 'course_status', parsed.id, parsed.data, actor);
			await publishItem(store, 'course_status', parsed.id, actor);
		} catch (e) {
			if (e instanceof WorkflowError) return fail(400, { error: true, id: parsed.id, message: e.message });
			throw e;
		}
		return { id: parsed.id, message: deployMessage(await triggerDeploy()) };
	},
	avvis: async ({ request, locals }) => {
		const actor = requireActor(locals);
		const id = String((await request.formData()).get('id'));
		try {
			await rejectItem(await getStore(), 'course_status', id, actor);
		} catch (e) {
			if (e instanceof WorkflowError) return fail(400, { error: true, id, message: e.message });
			throw e;
		}
		return { id, message: 'Sendt tilbake.' };
	}
};

import { error, fail, redirect } from '@sveltejs/kit';
import { getStore, requireActor } from '$lib/server/admin';
import { publishItem, rejectItem, requestRemovalOf, saveItem, unpublishItem, WorkflowError } from '$lib/server/content';
import { deployMessage, triggerDeploy } from '$lib/server/deploy';
import { copyForNextYear, normalizeEvent, withoutAutoDateText, withPdgaTier } from '$lib/content/edit';
import { eventWarnings, validateEvent } from '$lib/content/validate';
import { statusBadge } from '$lib/content/admin-view';
import type { EventData } from '$lib/content/types';

const EMPTY: EventData = { type: 'single', title: '', description: '', categories: [] };

export const load = async ({ params }) => {
	const store = await getStore();
	if (params.id === 'nytt') return { id: null, data: EMPTY, status: null, badge: null, published: false, removeRequested: false, history: [] };
	const item = await store.get('event', params.id);
	if (!item) error(404, 'Fant ikke arrangementet');
	return {
		id: item.id,
		data: withoutAutoDateText(withPdgaTier(item.data)),
		status: item.status,
		badge: statusBadge(item),
		published: item.published !== null,
		removeRequested: item.removeRequested,
		history: (await store.history('event', item.id, 8)).map((h) => ({ ...h, at: h.at.toISOString() }))
	};
};

function readData(form: FormData): EventData {
	try {
		return normalizeEvent(JSON.parse(String(form.get('data') ?? '{}')));
	} catch {
		return normalizeEvent({});
	}
}

const failWith = (e: unknown, data?: EventData) => {
	if (e instanceof WorkflowError) return fail(400, { message: e.message, data });
	throw e;
};

export const actions = {
	// Lagre utkast, eller lagre og sende til godkjenning
	lagre: async ({ request, locals, params }) => {
		const actor = requireActor(locals);
		const form = await request.formData();
		const data = readData(form);
		const submit = form.get('send') === '1';
		if (!data.title) return fail(400, { message: 'Gi arrangementet et navn før du lagrer.', data });
		if (submit && validateEvent(data).length) return fail(400, { message: 'Fyll ut det som mangler før du sender til godkjenning.', data });
		const store = await getStore();
		const item = await saveItem(store, 'event', params.id === 'nytt' ? null : params.id, data, actor, { submit });
		const message = submit ? 'Sendt til godkjenning.' : 'Utkast lagret.';
		if (params.id === 'nytt') redirect(303, `/admin/arrangementer/${item.id}?melding=${encodeURIComponent(message)}`);
		return { message };
	},

	// Godkjenner lagrer det som står i skjemaet og publiserer
	publiser: async ({ request, locals, params }) => {
		const actor = requireActor(locals);
		const data = readData(await request.formData());
		if (actor.role !== 'approver') return fail(403, { message: 'Bare godkjennere kan publisere.', data });
		const problems = validateEvent(data);
		if (problems.length) return fail(400, { message: `Kan ikke publiseres: ${problems.join(', ')}.`, data });
		const store = await getStore();
		try {
			const existing = params.id === 'nytt' ? null : await store.get('event', params.id);
			const saved = existing?.removeRequested
				? existing
				: await saveItem(store, 'event', existing?.id ?? null, data, actor);
			await publishItem(store, 'event', saved.id, actor);
			const message = deployMessage(await triggerDeploy());
			if (params.id === 'nytt') redirect(303, `/admin/arrangementer/${saved.id}?melding=${encodeURIComponent(message)}`);
			return { message };
		} catch (e) {
			return failWith(e, data);
		}
	},

	avvis: async ({ request, locals, params }) => {
		const actor = requireActor(locals);
		const reason = String((await request.formData()).get('grunn') ?? '').trim() || undefined;
		try {
			await rejectItem(await getStore(), 'event', params.id, actor, reason);
			return { message: 'Sendt tilbake som utkast.' };
		} catch (e) {
			return failWith(e);
		}
	},

	// Redaktør ber om å ta ned. Godkjenner tar ned med en gang.
	taNed: async ({ locals, params }) => {
		const actor = requireActor(locals);
		const store = await getStore();
		try {
			if (actor.role === 'approver') {
				await unpublishItem(store, 'event', params.id, actor);
				const r = await triggerDeploy();
				return { message: r === 'started' ? 'Tatt ned. Det er borte fra nettsiden om ca. 1–2 minutter.' : deployMessage(r) };
			}
			await requestRemovalOf(store, 'event', params.id, actor);
			return { message: 'Godkjennerne får beskjed om å ta det ned.' };
		} catch (e) {
			return failWith(e);
		}
	},

	kopier: async ({ request, locals }) => {
		const actor = requireActor(locals);
		const from = String((await request.formData()).get('from') ?? '');
		const store = await getStore();
		const source = await store.get('event', from);
		if (!source) error(404, 'Fant ikke arrangementet');
		const item = await saveItem(store, 'event', null, copyForNextYear(withPdgaTier(source.data)), actor);
		redirect(303, `/admin/arrangementer/${item.id}?melding=${encodeURIComponent('Kopiert som utkast. Sjekk datoene og legg inn ny lenke.')}`);
	}
};

export type Warnings = ReturnType<typeof eventWarnings>;

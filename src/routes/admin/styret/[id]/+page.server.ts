import { error, fail, redirect } from '@sveltejs/kit';
import sharp from 'sharp';
import { getStore, requireActor } from '$lib/server/admin';
import { publishItem, rejectItem, requestRemovalOf, saveItem, unpublishItem, WorkflowError } from '$lib/server/content';
import { deployMessage, triggerDeploy } from '$lib/server/deploy';
import { statusBadge } from '$lib/content/admin-view';
import { validateBoard } from '$lib/content/validate';
import type { BoardData } from '$lib/content/types';
import type { Image } from '$lib/server/store';

const MAX_UPLOAD = 15 * 1024 * 1024;

export const load = async ({ params }) => {
	const store = await getStore();
	if (params.id === 'nytt') {
		const order = Math.max(0, ...(await store.list('board')).map((i) => i.data.order)) + 1;
		return { id: null, data: { order, name: '', role: '', email: '' } as BoardData, badge: null, hasImage: false, published: false, pending: false, removeRequested: false, v: 0 };
	}
	const item = await store.get('board', params.id);
	if (!item) error(404, 'Fant ikke styremedlemmet');
	const img = await store.getImage('board', item.id, 'draft');
	return {
		id: item.id, data: item.data, badge: statusBadge(item), hasImage: !!img && img.bytes.length > 0,
		published: item.published !== null, pending: item.status === 'pending', removeRequested: item.removeRequested, v: item.updatedAt.getTime()
	};
};

// Sjekker filsignaturen før sharp ser filen: JPEG, PNG eller WebP.
function isPhoto(b: Buffer): boolean {
	const jpeg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
	const png = b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
	const webp = b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP';
	return jpeg || png || webp;
}

async function readForm(form: FormData): Promise<{ data: BoardData; image?: Image; error?: string }> {
	const s = (k: string) => String(form.get(k) ?? '').trim();
	const data: BoardData = { order: Number(s('order').replace(',', '.')), name: s('name'), role: s('role'), ...(s('email') ? { email: s('email') } : {}) };
	const file = form.get('image');
	if (!(file instanceof File) || file.size === 0) return { data };
	if (file.size > MAX_UPLOAD) return { data, error: 'Bildet er for stort (maks 15 MB).' };
	try {
		const input = Buffer.from(await file.arrayBuffer());
		// Bare vanlige bildeformater. Andre (SVG, HEIF, TIFF …) dekodes aldri, så feil i de dekoderne kan ikke nås.
		if (!isPhoto(input)) throw new Error('format');
		const bytes = await sharp(input).rotate().resize(400, 400, { fit: 'cover' }).jpeg({ quality: 85 }).toBuffer();
		return { data, image: { mime: 'image/jpeg', bytes: new Uint8Array(bytes) } };
	} catch {
		return { data, error: 'Kunne ikke lese bildet. Bruk JPG, PNG eller WebP.' };
	}
}

const bad = (message: string) => fail(400, { error: true, message });

export const actions = {
	lagre: async ({ request, locals, params }) => {
		const actor = requireActor(locals);
		const form = await request.formData();
		const { data, image, error: imgError } = await readForm(form);
		if (imgError) return bad(imgError);
		if (!data.name) return bad('Skriv navnet før du lagrer.');
		const store = await getStore();
		const submit = form.get('send') === '1';
		const id = params.id === 'nytt' ? null : params.id;
		const hasImage = !!image || (!!id && !!(await store.getImage('board', id, 'draft'))?.bytes.length);
		if (submit && validateBoard(data, hasImage).length) return bad(`${validateBoard(data, hasImage).join('. ')}.`);
		const item = await saveItem(store, 'board', id, data, actor, { submit, image });
		const message = submit ? 'Sendt til godkjenning.' : 'Lagret.';
		if (!id) redirect(303, `/admin/styret/${item.id}?melding=${encodeURIComponent(message)}`);
		return { message };
	},
	publiser: async ({ request, locals, params }) => {
		const actor = requireActor(locals);
		if (actor.role !== 'approver') return fail(403, { error: true, message: 'Bare godkjennere kan publisere.' });
		const { data, image, error: imgError } = await readForm(await request.formData());
		if (imgError) return bad(imgError);
		const store = await getStore();
		try {
			const existing = params.id === 'nytt' ? null : await store.get('board', params.id);
			const saved = existing?.removeRequested ? existing : await saveItem(store, 'board', existing?.id ?? null, data, actor, { image });
			await publishItem(store, 'board', saved.id, actor);
			const message = deployMessage(await triggerDeploy());
			if (!existing) redirect(303, `/admin/styret/${saved.id}?melding=${encodeURIComponent(message)}`);
			return { message };
		} catch (e) {
			if (e instanceof WorkflowError) return bad(e.message);
			throw e;
		}
	},
	avvis: async ({ locals, params }) => {
		try {
			await rejectItem(await getStore(), 'board', params.id, requireActor(locals));
			return { message: 'Sendt tilbake.' };
		} catch (e) {
			if (e instanceof WorkflowError) return bad(e.message);
			throw e;
		}
	},
	taNed: async ({ locals, params }) => {
		const actor = requireActor(locals);
		const store = await getStore();
		try {
			if (actor.role === 'approver') {
				await unpublishItem(store, 'board', params.id, actor);
				return { message: deployMessage(await triggerDeploy()).replace('Publisert', 'Tatt ned') };
			}
			await requestRemovalOf(store, 'board', params.id, actor);
			return { message: 'Godkjennerne får beskjed om å ta det ned.' };
		} catch (e) {
			if (e instanceof WorkflowError) return bad(e.message);
			throw e;
		}
	}
};

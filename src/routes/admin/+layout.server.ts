import { getStore } from '$lib/server/admin';

export const load = async ({ locals }) => {
	if (!locals.admin) return { admin: null, pending: 0 };
	const store = await getStore();
	const all = [...(await store.list('event')), ...(await store.list('board')), ...(await store.list('course_status'))];
	return { admin: locals.admin, pending: all.filter((i) => i.status === 'pending').length };
};

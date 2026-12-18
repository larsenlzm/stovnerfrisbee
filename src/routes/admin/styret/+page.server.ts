import { getStore } from '$lib/server/admin';
import { statusBadge } from '$lib/content/admin-view';

export const load = async () => {
	const items = await (await getStore()).list('board');
	return {
		members: items
			.filter((i) => i.status !== 'removed')
			.sort((a, b) => a.data.order - b.data.order)
			.map((i) => ({ id: i.id, name: i.data.name, role: i.data.role, email: i.data.email ?? '', badge: statusBadge(i), v: i.updatedAt.getTime() })),
		removed: items.filter((i) => i.status === 'removed').map((i) => ({ id: i.id, name: i.data.name }))
	};
};

import { error } from '@sveltejs/kit';
import { getStore } from '$lib/server/admin';

// Bildet i arbeidsversjonen, bare for admin (hooks krever innlogging under /admin)
export const GET = async ({ params }) => {
	const img = await (await getStore()).getImage('board', params.id, 'draft');
	if (!img || img.bytes.length === 0) error(404, 'Ingen bilde');
	return new Response(img.bytes as BodyInit, { headers: { 'content-type': img.mime, 'cache-control': 'private, max-age=3600' } });
};

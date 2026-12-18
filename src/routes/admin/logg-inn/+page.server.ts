import { redirect } from '@sveltejs/kit';
import { signIn } from '../../../auth';

export const load = async ({ locals, url }) => {
	if (locals.admin) redirect(303, '/admin');
	return { error: url.searchParams.get('error') };
};

export const actions = { default: signIn };

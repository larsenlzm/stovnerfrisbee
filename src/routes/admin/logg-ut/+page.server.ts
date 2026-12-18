import { redirect } from '@sveltejs/kit';
import { signOut } from '../../../auth';

export const load = () => redirect(303, '/admin');
export const actions = { default: signOut };

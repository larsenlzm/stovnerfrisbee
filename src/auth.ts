// Google-innlogging for admin. Bare e-poster i ADMIN_EMAILS eller APPROVER_EMAILS slipper inn.
import { SvelteKitAuth } from '@auth/sveltekit';
import Google from '@auth/sveltekit/providers/google';
import { env } from '$env/dynamic/private';
import { roleFor } from '$lib/server/roles';

export const { handle, signIn, signOut } = SvelteKitAuth({
	trustHost: true,
	providers: [Google],
	pages: { signIn: '/admin/logg-inn', error: '/admin/logg-inn' },
	session: { maxAge: 60 * 60 * 24 * 14 },
	callbacks: {
		signIn: ({ profile }) => !!profile?.email_verified && roleFor(profile.email, env) !== null
	}
});

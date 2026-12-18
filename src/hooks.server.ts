import { redirect, type Handle } from '@sveltejs/kit';
import { sequence } from '@sveltejs/kit/hooks';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';
import { handle as authHandle } from './auth';
import { roleFor } from '$lib/server/roles';
import { eventHostRedirect } from '$lib/events/hosts';
import { legacyRedirect } from '$lib/legacy-redirects';

// Videresender PostHog-trafikk via eget domene, så adblockere ikke stopper den
const PROXY_PATH = '/sf-data';

const siteHandle: Handle = async ({ event, resolve }) => {
	// Arrangementsdomenet viser bare Norges Cup-siden; alt annet går til hovedsiden
	const target = eventHostRedirect(event.url);
	if (target) return new Response(null, { status: 308, headers: { location: target } });

	// Gamle WordPress-adresser fra bokmerker
	const legacy = legacyRedirect(event.url);
	if (legacy) return new Response(null, { status: 301, headers: { location: legacy } });

	const { pathname, search } = event.url;
	if (!pathname.startsWith(`${PROXY_PATH}/`)) return resolve(event);

	const path = pathname.slice(PROXY_PATH.length);
	const host = path.startsWith('/static/') || path.startsWith('/array/') ? 'eu-assets.i.posthog.com' : 'eu.i.posthog.com';

	const headers = new Headers(event.request.headers);
	headers.delete('cookie');
	headers.delete('host');
	headers.delete('accept-encoding');
	headers.set('x-forwarded-for', event.getClientAddress());

	const method = event.request.method;
	const res = await fetch(`https://${host}${path}${search}`, {
		method,
		headers,
		body: method === 'GET' || method === 'HEAD' ? undefined : await event.request.arrayBuffer()
	});

	// fetch har allerede pakket ut svaret
	const resHeaders = new Headers(res.headers);
	resHeaders.delete('content-encoding');
	resHeaders.delete('content-length');
	return new Response(res.body, { status: res.status, headers: resHeaders });
};

// Alt under /admin krever innlogging med en e-post på listene. Rollen legges i locals.
const adminGuard: Handle = async ({ event, resolve }) => {
	const { pathname } = event.url;
	if (!pathname.startsWith('/admin')) return resolve(event);
	// Lokalt kan ADMIN_DEV_EMAIL hoppe over Google-innloggingen. Virker aldri i produksjon.
	const devEmail = dev ? env.ADMIN_DEV_EMAIL : undefined;
	const session = devEmail ? null : await event.locals.auth();
	const email = devEmail ?? session?.user?.email ?? null;
	const role = roleFor(email, env);
	event.locals.admin = role && email ? { email: email.toLowerCase(), name: session?.user?.name ?? email, role } : null;
	if (!event.locals.admin && pathname !== '/admin/logg-inn') redirect(303, '/admin/logg-inn');
	const response = await resolve(event);
	response.headers.set('x-robots-tag', 'noindex, nofollow');
	response.headers.set('cache-control', 'private, no-store');
	return response;
};

export const handle = sequence(siteHandle, authHandle, adminGuard);

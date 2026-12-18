import posthog from 'posthog-js';
import { env } from '$env/dynamic/public';
import { EVENT_HOST } from '$lib/events/hosts';

// Kun det ekte nettstedet teller, så lokal utvikling og forhåndsvisninger havner ikke i statistikken
const PRODUCTION_HOSTS = ['stovnerfrisbee.no', 'www.stovnerfrisbee.no', EVENT_HOST];

const OPT_OUT_KEY = 'sf-notrack';

// ?notrack slår av sporing i denne nettleseren, ?track slår den på igjen
function isOptedOut() {
	try {
		const params = new URLSearchParams(location.search);
		if (params.has('notrack')) localStorage.setItem(OPT_OUT_KEY, '1');
		if (params.has('track')) localStorage.removeItem(OPT_OUT_KEY);
		return localStorage.getItem(OPT_OUT_KEY) === '1';
	} catch {
		return false;
	}
}

// Rød strek øverst i nettlesere med ?notrack, så eier ser at egne besøk ikke telles. Besøkende ser den aldri.
function showOptOutLine() {
	const line = document.createElement('div');
	line.title = 'Sporing er av i denne nettleseren (?track slår den på igjen)';
	line.style.cssText = 'position:fixed;top:0;left:0;right:0;height:4px;background:red;z-index:9999';
	document.body.append(line);
}

export function initAnalytics() {
	if (isOptedOut()) {
		showOptOutLine();
		return;
	}
	if (!env.PUBLIC_POSTHOG_KEY || !PRODUCTION_HOSTS.includes(location.hostname)) return;

	posthog.init(env.PUBLIC_POSTHOG_KEY, {
		// Proxy i hooks.server.ts
		api_host: '/sf-data',
		ui_host: 'https://eu.posthog.com',
		// Ingen cookies eller localStorage, så vi trenger ikke samtykkebanner. PostHog kjenner igjen besøkende
		// i løpet av en dag med en hash av IP og nettleser (krever cookieless tracking på i prosjektet).
		cookieless_mode: 'always',
		capture_pageview: 'history_change',
		capture_pageleave: true,
		disable_session_recording: true,
		// Admin spores ikke
		before_send: (e) => (e && location.pathname.startsWith('/admin') ? null : e)
	});
	initialized = true;

	// Følger med på hver hendelse, så vi ser hvor mange som bruker mørk modus
	posthog.register({ theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light' });

	document.addEventListener('click', trackLinkClick, { capture: true });
}

let initialized = false;

// Egne hendelser fra komponenter (knapper, filtre o.l.). Gjør ingenting når sporing er av.
export function track(event: string, props: Record<string, unknown> = {}) {
	if (!initialized) return;
	posthog.capture(event, { from_path: location.pathname, ...props });
}

// Kalles når besøkende bytter tema, så `theme` på senere hendelser stemmer
export function setThemeProperty(theme: 'light' | 'dark') {
	if (!initialized) return;
	posthog.register({ theme });
}

// Hvor på siden lenken står: nærmeste data-track-section (toppmeny, mobilmeny, bunntekst, hero …),
// ellers seksjonens overskrift-id
function sectionOf(a: HTMLElement): string | undefined {
	const marked = a.closest<HTMLElement>('[data-track-section]');
	if (marked) return marked.dataset.trackSection;
	const section = a.closest('section');
	return section?.getAttribute('aria-labelledby') ?? (section?.id || undefined);
}

function trackLinkClick(e: MouseEvent) {
	const a = (e.target as Element | null)?.closest('a');
	if (!a?.href) return;

	const url = new URL(a.href);
	const props = {
		href: a.href,
		from_path: location.pathname,
		location: a.dataset.track ?? location.pathname,
		section: sectionOf(a),
		label: a.textContent?.trim().replace(/\s+/g, ' ')
	};

	if (a.dataset.calendar) {
		posthog.capture('calendar_click', { ...props, method: a.dataset.calendar });
		return;
	}

	// E-post og telefon: egen hendelse, ikke «utgående lenke» uten domene
	if (url.protocol === 'mailto:' || url.protocol === 'tel:') {
		posthog.capture('contact_click', {
			...props,
			method: url.protocol === 'mailto:' ? 'email' : 'phone',
			address: decodeURIComponent(url.pathname)
		});
		return;
	}

	if (url.origin !== location.origin) {
		posthog.capture('outbound_click', {
			...props,
			destination: url.hostname.replace(/^www\./, ''),
			event_title: a.closest<HTMLElement>('[data-event]')?.dataset.event
		});
	} else if (url.pathname === '/bli-medlem') {
		posthog.capture('member_cta_click', props);
	} else {
		// Interne lenker: hvilke knapper og kort som faktisk brukes for å komme videre
		posthog.capture('internal_click', {
			...props,
			to_path: url.pathname,
			to_hash: url.hash || undefined,
			event_title: a.closest<HTMLElement>('[data-event]')?.dataset.event
		});
	}
}

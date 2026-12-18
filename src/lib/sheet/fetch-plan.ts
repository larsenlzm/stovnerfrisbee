import type { SiteEvent, PublishedBoardRow } from './types.ts';

export function decideSource(
	env: Record<string, string | undefined>
): 'sheet' | 'snapshot' | { error: string } {
	if (env.GOOGLE_SERVICE_ACCOUNT_JSON && env.CONTENT_SHEET_ID) return 'sheet';
	// Forhåndsvisninger fra grener har ikke nøklene og bruker den innsjekkede kopien.
	// Produksjon (og ukjent miljø) må hente fra regnearket, ellers stoppes bygget.
	if (env.VERCEL && env.VERCEL_ENV !== 'preview' && env.VERCEL_ENV !== 'development') {
		return {
			error:
				'GOOGLE_SERVICE_ACCOUNT_JSON og CONTENT_SHEET_ID må være satt på Vercel. Bygget stoppes så forrige deploy beholdes.'
		};
	}
	if (env.GOOGLE_SERVICE_ACCOUNT_JSON || env.CONTENT_SHEET_ID) {
		return {
			error:
				'Bare én av GOOGLE_SERVICE_ACCOUNT_JSON og CONTENT_SHEET_ID er satt. Sett begge, eller ingen for å bruke den innsjekkede kopien.'
		};
	}
	return 'snapshot';
}

export function assertPublishable(events: SiteEvent[], board: PublishedBoardRow[]): void {
	if (events.length === 0) {
		throw new Error('Publisert – arrangementer har ingen gyldige rader. Bygget stoppes.');
	}
	if (board.length === 0) {
		throw new Error('Publisert – styret har ingen gyldige rader. Bygget stoppes.');
	}
}

export function boardImagePath(id: string): string {
	return `/styret/${id}.jpg`;
}

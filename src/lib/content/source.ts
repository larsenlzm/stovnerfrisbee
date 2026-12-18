// Hvor bygget henter innholdet fra. Uten database lokalt brukes den innsjekkede kopien.
export function decideContentSource(env: Record<string, string | undefined>): 'db' | 'snapshot' | { error: string } {
	if (env.DATABASE_URL) return 'db';
	if (env.VERCEL) return { error: 'DATABASE_URL må være satt på Vercel. Bygget stoppes så forrige deploy beholdes.' };
	return 'snapshot';
}

export function assertSiteContent(c: { events: unknown[]; board: unknown[] }): void {
	if (c.events.length === 0) throw new Error('Ingen publiserte arrangementer. Bygget stoppes.');
	if (c.board.length === 0) throw new Error('Ingen publiserte styremedlemmer. Bygget stoppes.');
}

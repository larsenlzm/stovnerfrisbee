// Hvem som slipper inn i admin. Listene er kommaseparerte e-poster i miljøvariabler.
import type { Role } from '../content/workflow.ts';

const list = (v: string | undefined) => new Set((v ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));

export function roleFor(email: string | null | undefined, env: Record<string, string | undefined>): Role | null {
	if (!email) return null;
	const e = email.trim().toLowerCase();
	if (list(env.APPROVER_EMAILS).has(e)) return 'approver';
	if (list(env.ADMIN_EMAILS).has(e)) return 'editor';
	return null;
}

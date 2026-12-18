// Starter et nytt bygg på Vercel etter publisering. Bygget henter innholdet fra databasen.
import { env } from '$env/dynamic/private';

export type DeployResult = 'started' | 'not-configured' | 'failed';

export async function triggerDeploy(): Promise<DeployResult> {
	if (!env.DEPLOY_HOOK_URL) return 'not-configured';
	try {
		const res = await fetch(env.DEPLOY_HOOK_URL, { method: 'POST' });
		return res.ok ? 'started' : 'failed';
	} catch {
		return 'failed';
	}
}

export function deployMessage(r: DeployResult): string {
	if (r === 'started') return 'Publisert. Endringen er på nettsiden om ca. 1–2 minutter.';
	if (r === 'not-configured') return 'Publisert i admin. Nettsiden bygges ikke automatisk ennå (DEPLOY_HOOK_URL mangler).';
	return 'Publisert i admin, men nytt bygg av nettsiden kunne ikke startes. Si fra til admin.';
}

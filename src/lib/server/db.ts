// Kobler til Postgres (Neon) over WebSocket. Brukes av admin-rutene og av skriptene.
import { Pool } from '@neondatabase/serverless';
import { sqlStore } from './store.ts';
import type { ContentStore, Sql, Tx } from './store.ts';

export function connect(url: string): { store: ContentStore; sql: Sql; end: () => Promise<void> } {
	const pool = new Pool({ connectionString: url });
	const sql: Sql = async (text, params) => (await pool.query(text, params as unknown[])).rows;
	const tx: Tx = async (statements) => {
		const client = await pool.connect();
		try {
			await client.query('begin');
			for (const s of statements) await client.query(s.text, s.params);
			await client.query('commit');
		} catch (e) {
			await client.query('rollback').catch(() => {});
			throw e;
		} finally {
			client.release();
		}
	};
	return { store: sqlStore(sql, tx), sql, end: () => pool.end() };
}

// Kjører nye SQL-filer i db/migrations/ i rekkefølge. Hver fil kjøres én gang, i en transaksjon.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { Pool } from '@neondatabase/serverless';

const root = new URL('../', import.meta.url);
const dir = new URL('db/migrations/', root);

async function main() {
	const envFile = new URL('.env', root);
	if (existsSync(envFile)) process.loadEnvFile(envFile);
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL mangler');

	const pool = new Pool({ connectionString: url });
	const client = await pool.connect();
	try {
		await client.query('create table if not exists schema_migrations (name text primary key, run_at timestamptz not null default now())');
		const done = new Set((await client.query('select name from schema_migrations')).rows.map((r) => r.name));
		const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
		let ran = 0;
		for (const name of files) {
			if (done.has(name)) continue;
			const sql = await readFile(new URL(name, dir), 'utf8');
			await client.query('begin');
			try {
				await client.query(sql);
				await client.query('insert into schema_migrations (name) values ($1)', [name]);
				await client.query('commit');
			} catch (e) {
				await client.query('rollback');
				throw new Error(`${name}: ${e instanceof Error ? e.message : e}`);
			}
			console.log(`Kjørte ${name}`);
			ran++;
		}
		console.log(ran ? `${ran} migrering(er) kjørt` : 'Databasen er oppdatert');
	} finally {
		client.release();
		await pool.end();
	}
}

main().catch((e) => {
	console.error(`db:migrate feilet: ${e instanceof Error ? e.message : String(e)}`);
	process.exit(1);
});

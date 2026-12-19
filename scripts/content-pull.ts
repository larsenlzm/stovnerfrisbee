// Henter publisert innhold fra databasen til filene nettsiden bygges fra.
import { existsSync } from 'node:fs';
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { connect } from '../src/lib/server/db.ts';
import { exportSite } from '../src/lib/server/content.ts';
import { assertSiteContent, decideContentSource } from '../src/lib/content/source.ts';

const root = new URL('../', import.meta.url);
const imageDir = new URL('static/styret/', root);
const writeJson = (name: string, data: unknown) =>
	writeFile(new URL(`src/lib/data/innhold/${name}`, root), JSON.stringify(data, null, 2) + '\n');

async function main() {
	const envFile = new URL('.env', root);
	if (existsSync(envFile)) process.loadEnvFile(envFile);
	const source = decideContentSource(process.env);
	if (typeof source === 'object') throw new Error(source.error);
	if (source === 'snapshot') {
		console.log('Bruker innsjekket snapshot');
		return;
	}

	const db = connect(process.env.DATABASE_URL as string);
	try {
		const site = await exportSite(db.store);
		assertSiteContent(site);

		await mkdir(imageDir, { recursive: true });
		const keep = new Set<string>();
		for (const m of site.board) {
			const img = await db.store.getImage('board', m.id, 'published');
			if (!img) throw new Error(`Styremedlem ${m.name} (${m.id}) mangler publisert bilde`);
			// Admin lagrer allerede 400x400 jpeg. Skriv det som det er, så bildet ikke komprimeres på nytt ved hvert bygg.
			const meta = await sharp(img.bytes).metadata();
			const ready = meta.format === 'jpeg' && meta.width === 400 && meta.height === 400;
			const jpg = ready ? img.bytes : await sharp(img.bytes).resize(400, 400, { fit: 'cover' }).jpeg({ quality: 82 }).toBuffer();
			await writeFile(new URL(`${m.id}.jpg`, imageDir), jpg);
			keep.add(`${m.id}.jpg`);
		}
		for (const f of await readdir(imageDir)) if (!keep.has(f)) await unlink(new URL(f, imageDir));

		await writeJson('events.json', site.events);
		await writeJson('board.json', site.board.map(({ id: _id, ...m }) => m));
		await writeJson('course-status.json', site.courseStatus);
		console.log(`Hentet ${site.events.length} arrangementer, ${site.board.length} styremedlemmer og ${site.courseStatus.length} banestatuser`);
	} finally {
		await db.end();
	}
}

main().catch((e) => {
	console.error(`content:pull feilet: ${e instanceof Error ? e.message : String(e)}`);
	process.exit(1);
});

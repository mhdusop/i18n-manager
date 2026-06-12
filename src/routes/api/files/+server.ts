import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { json, error } from '@sveltejs/kit';
import type { RequestEvent } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';

function getBasePath(): string {
	const base = env.SIGMA_I18N_PATH;
	if (!base) throw error(500, 'SIGMA_I18N_PATH not configured in .env.local');
	return base;
}

export function GET() {
	const base = getBasePath();

	const idPath = `${base}/id.json`;
	const enPath = `${base}/en.json`;

	if (!existsSync(idPath) || !existsSync(enPath)) {
		throw error(404, `Files not found at ${base}`);
	}

	const id = JSON.parse(readFileSync(idPath, 'utf-8'));
	const en = JSON.parse(readFileSync(enPath, 'utf-8'));

	// derive project name from path (e.g. /…/sigma-frontend/src/i18n/locales → "sigma-frontend")
	const parts = base.replace(/\\/g, '/').split('/').filter(Boolean);
	const projectName = parts.find((_, i) => parts[i + 1] === 'src') ?? parts[parts.length - 1];

	return json({ id, en, projectName, projectPath: base });
}

export async function PUT({ request }: RequestEvent) {
	const base = getBasePath();
	const { id, en } = await request.json();

	mkdirSync(base, { recursive: true });	
	writeFileSync(`${base}/id.json`, JSON.stringify(id, null, 2) + '\n');
	writeFileSync(`${base}/en.json`, JSON.stringify(en, null, 2) + '\n');

	return json({ ok: true });
}

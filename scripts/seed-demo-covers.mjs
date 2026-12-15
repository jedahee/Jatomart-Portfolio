import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createClient } from '@supabase/supabase-js';
import sharp from 'sharp';

function parseEnvFile(source) {
	const values = {};
	for (const line of source.split(/\r?\n/)) {
		const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
		if (!match || match[1].startsWith('#')) continue;
		values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
	}
	return values;
}

const fileEnv = parseEnvFile(await readFile(new URL('../.env', import.meta.url), 'utf8').catch(() => ''));
const config = { ...fileEnv, ...process.env };
const serviceKey = config.SUPABASE_SERVICE_ROLE_KEY;
const supabaseUrl = config.SUPABASE_URL;

if (!serviceKey || !supabaseUrl) {
	console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Configure them in .env.');
	process.exit(1);
}

const localHosts = new Set(['localhost', '127.0.0.1', '::1']);
if (!localHosts.has(new URL(supabaseUrl).hostname)) {
	console.error('This script only uploads demo covers to local Supabase.');
	process.exit(1);
}

const assetsDir = new URL('../supabase/seed-assets/social/', import.meta.url);
const bucket = 'portfolio-private';
const widths = [640, 1200, 1920];

const covers = [
	{ title: 'Venomized Gengar', file: 'artstation-venomized-gengar.jpg', alt: 'Venomized Gengar character artwork by JATOMART' },
	{ title: 'CLONE WARS Maul 3D Artwork', file: 'artstation-clone-wars-maul.jpg', alt: 'VFX-ready CLONE WARS Maul 3D artwork by JATOMART' },
	{ title: 'Lizard- 3D Animation', file: 'artstation-lizard-animation.jpg', alt: 'Still from the Shading-shifter 3D Lizard animation by JATOMART' },
	{ title: 'Almu la Almohada RIG - El juego de tus sueños', file: 'youtube-almu-rig.jpg', alt: 'Video thumbnail for the Almu la Almohada rig presentation' },
	{ title: '3D Cráneo x Bejo Fan Animation WIP', file: 'youtube-skull-wip.jpg', alt: 'Video thumbnail for the 3D skull animation work in progress' },
	{ title: 'RIGGING para PRINCIPIANTES - BLENDER 4.1.1 - RTVE Instituto', file: 'youtube-blender-rigging.jpg', alt: 'Video thumbnail for the beginner rigging tutorial in Blender' }
];

const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

for (const cover of covers) {
	const { data: publication, error: lookupError } = await supabase
		.from('publications')
		.select('id,cover_path')
		.eq('title', cover.title)
		.maybeSingle();
	if (lookupError || !publication) {
		console.warn(`Skipped "${cover.title}": publication not found. Run npm run db:reset first.`);
		continue;
	}

	const original = await readFile(new URL(cover.file, assetsDir));
	const assetId = randomUUID();
	const paths = [];
	for (const width of widths) {
		const path = `publications/${publication.id}/${assetId}-${width}.webp`;
		const optimized = await sharp(original, { limitInputPixels: 80_000_000 })
			.resize({ width, fit: 'inside', withoutEnlargement: true })
			.webp({ quality: 82, effort: 4 })
			.toBuffer();
		const { error } = await supabase.storage.from(bucket).upload(path, optimized, {
			contentType: 'image/webp',
			cacheControl: '31536000',
			upsert: false
		});
		if (error) throw new Error(`Upload failed for ${path}: ${error.message}`);
		paths.push(path);
	}

	const { error: updateError } = await supabase
		.from('publications')
		.update({ cover_path: `publications/${publication.id}/${assetId}-1200.webp`, cover_alt: cover.alt })
		.eq('id', publication.id);
	if (updateError) throw new Error(`Could not update "${cover.title}": ${updateError.message}`);

	if (publication.cover_path) {
		const previous = [640, 1200, 1920].map((width) => publication.cover_path.replace(/-1200\.webp$/, `-${width}.webp`));
		await supabase.storage.from(bucket).remove(previous);
	}
	console.log(`Cover set for "${cover.title}"`);
}

const galleryProjectSlug = 'character-rig-study';
const galleryImages = [
	{ file: 'gallery-01.jpg', alt: 'Demo gallery image 1 for the character rig study' },
	{ file: 'gallery-02.jpg', alt: 'Demo gallery image 2 for the character rig study' },
	{ file: 'gallery-03.jpg', alt: 'Demo gallery image 3 for the character rig study' },
	{ file: 'gallery-04.jpg', alt: 'Demo gallery image 4 for the character rig study' }
];
const galleryAssetsDir = new URL('../supabase/seed-assets/gallery/', import.meta.url);

const { data: galleryProject } = await supabase.from('projects').select('id').eq('slug', galleryProjectSlug).maybeSingle();
if (!galleryProject) {
	console.warn(`Skipped gallery: project "${galleryProjectSlug}" not found.`);
} else {
	const { data: previousAssets } = await supabase.from('project_assets').select('storage_path').eq('project_id', galleryProject.id);
	const previousPaths = (previousAssets ?? []).flatMap((asset) =>
		[640, 1200, 1920].map((width) => asset.storage_path.replace(/-1200\.webp$/, `-${width}.webp`))
	);
	if (previousPaths.length) await supabase.storage.from(bucket).remove(previousPaths);
	await supabase.from('project_assets').delete().eq('project_id', galleryProject.id);

	for (const [position, image] of galleryImages.entries()) {
		const original = await readFile(new URL(image.file, galleryAssetsDir));
		const assetId = randomUUID();
		for (const width of widths) {
			const path = `projects/${galleryProject.id}/gallery/${assetId}-${width}.webp`;
			const optimized = await sharp(original, { limitInputPixels: 80_000_000 })
				.resize({ width, fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 82, effort: 4 })
				.toBuffer();
			const { error } = await supabase.storage.from(bucket).upload(path, optimized, {
				contentType: 'image/webp',
				cacheControl: '31536000',
				upsert: false
			});
			if (error) throw new Error(`Upload failed for ${path}: ${error.message}`);
		}
		const { error: insertError } = await supabase.from('project_assets').insert({
			project_id: galleryProject.id,
			storage_bucket: bucket,
			storage_path: `projects/${galleryProject.id}/gallery/${assetId}-1200.webp`,
			alt_text: image.alt,
			caption: `Demo image ${position + 1}. Replace it from the admin panel.`,
			media_type: 'image',
			sort_order: (position + 1) * 10
		});
		if (insertError) throw new Error(`Could not save gallery image ${position + 1}: ${insertError.message}`);
	}
	console.log(`Gallery set for "${galleryProjectSlug}" (${galleryImages.length} images)`);
}

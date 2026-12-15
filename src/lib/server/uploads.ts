import { randomUUID } from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import sharp from 'sharp';
import type { Database } from '#lib/database.types';
import { allowedImageTypes, validImage } from '#lib/server/project-form';

export async function uploadPrivateImage(
	supabase: SupabaseClient<Database>,
	file: File,
	folder: string
): Promise<{ path: string } | { error: string }> {
	if (!validImage(file)) {
		return {
			error: 'Use a JPG, PNG, WebP or AVIF image up to 25 MB.'
		};
	}
	if (!allowedImageTypes.has(file.type)) return { error: 'That image format is not allowed.' };
	if (!(await hasValidImageSignature(file))) return { error: 'The file content does not match its image format.' };

	const original = Buffer.from(await file.arrayBuffer());
	const assetId = randomUUID();
	const paths: string[] = [];
	for (const width of [640, 1200, 1920]) {
		const path = `${folder}/${assetId}-${width}.webp`;
		let optimized: Buffer;
		try {
			optimized = await sharp(original, { limitInputPixels: 80_000_000 })
				.rotate()
				.resize({ width, fit: 'inside', withoutEnlargement: true })
				.webp({ quality: 82, effort: 4 })
				.toBuffer();
		} catch {
			await removePrivateFiles(supabase, paths);
			return { error: 'Could not process the image. Check that it is not corrupt.' };
		}

		const { error } = await supabase.storage.from('portfolio-private').upload(path, optimized, {
			contentType: 'image/webp',
			cacheControl: '31536000',
			upsert: false
		});
		if (error) {
			await removePrivateFiles(supabase, paths);
			return { error: 'Could not upload the image. Check permissions and available space.' };
		}
		paths.push(path);
	}
	return { path: `${folder}/${assetId}-1200.webp` };
}

export async function uploadPrivateResource(
	supabase: SupabaseClient<Database>,
	file: File,
	folder: string
): Promise<{ path: string; mimeType: string } | { error: string }> {
	if (!file.size || file.size > 25 * 1024 * 1024) return { error: 'The file must be 25 MB or smaller.' };
	const allowed = new Map([
		['application/pdf', { ext: 'pdf', signature: (b: Uint8Array) => b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46 }],
		['application/zip', { ext: 'zip', signature: (b: Uint8Array) => b[0] === 0x50 && b[1] === 0x4b }],
		['application/x-zip-compressed', { ext: 'zip', signature: (b: Uint8Array) => b[0] === 0x50 && b[1] === 0x4b }],
		['video/mp4', { ext: 'mp4', signature: (b: Uint8Array) => String.fromCharCode(...b.slice(4, 8)) === 'ftyp' }],
		['video/webm', { ext: 'webm', signature: (b: Uint8Array) => b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3 }]
	]);
	const type = allowed.get(file.type);
	if (!type) return { error: 'Only PDF documents, ZIP archives and MP4/WebM videos are allowed.' };
	const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	if (!type.signature(header)) return { error: 'The file content does not match its declared format.' };

	const path = `${folder}/${randomUUID()}.${type.ext}`;
	const { error } = await supabase.storage.from('portfolio-private').upload(path, file, {
		contentType: file.type,
		cacheControl: '3600',
		upsert: false
	});
	if (error) return { error: 'Could not upload the file.' };
	return { path, mimeType: file.type };
}

async function hasValidImageSignature(file: File): Promise<boolean> {
	const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	if (file.type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
	if (file.type === 'image/png') return bytes.slice(0, 8).join(',') === '137,80,78,71,13,10,26,10';
	if (file.type === 'image/webp') return String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' && String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP';
	if (file.type === 'image/avif') return String.fromCharCode(...bytes.slice(4, 8)) === 'ftyp' && /avif|avis/.test(String.fromCharCode(...bytes.slice(8, 12)));
	return false;
}

export async function removePrivateFiles(
	supabase: SupabaseClient<Database>,
	paths: Array<string | null | undefined>
): Promise<void> {
	const expandedPaths = paths.flatMap((path) => {
		if (!path) return [];
		const match = path.match(/^(.*)-1200\.webp$/);
		if (!match) return [path];
		return [640, 1200, 1920].map((width) => `${match[1]}-${width}.webp`);
	});
	const uniquePaths = [...new Set(expandedPaths)];
	if (!uniquePaths.length) return;
	// One request for every variant; Storage ignores paths that no longer exist.
	await supabase.storage.from('portfolio-private').remove(uniquePaths);
}

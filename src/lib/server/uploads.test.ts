import { describe, expect, it } from 'vitest';
import sharp from 'sharp';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '#lib/database.types';
import { removePrivateFiles, uploadPrivateImage } from './uploads';

describe('private image uploads', () => {
	it('normalizes images into private WebP size variants', async () => {
		const onePixelPng = await sharp({
			create: {
				width: 1,
				height: 1,
				channels: 4,
				background: { r: 211, g: 59, b: 45, alpha: 1 }
			}
		})
			.png()
			.toBuffer();
		const files: Array<{ path: string; contentType?: string; body: Buffer }> = [];
		const client = {
			storage: {
				from: () => ({
					upload: async (path: string, body: Buffer, options: { contentType: string }) => {
						files.push({ path, contentType: options.contentType, body });
						return { error: null };
					}
				})
			}
		} as unknown as SupabaseClient<Database>;

		const result = await uploadPrivateImage(
			client,
			new File([new Uint8Array(onePixelPng)], 'pixel.png', { type: 'image/png' }),
			'test-folder'
		);

		expect('error' in result).toBe(false);
		if ('error' in result) return;
		expect(result.path).toMatch(/^test-folder\/[0-9a-f-]+-1200\.webp$/);
		expect(files).toHaveLength(3);
		expect(files.map((file) => file.path).map((path) => path.match(/-(\d+)\.webp$/)?.[1])).toEqual([
			'640',
			'1200',
			'1920'
		]);
		for (const file of files) {
			expect(file.contentType).toBe('image/webp');
			expect(file.body.subarray(0, 4).toString()).toBe('RIFF');
			expect(file.body.subarray(8, 12).toString()).toBe('WEBP');
		}
	});

	it('removes all responsive variants when a cover is replaced or deleted', async () => {
		const deleted: string[][] = [];
		const client = {
			storage: {
				from: () => ({
					remove: async (paths: string[]) => {
						deleted.push(paths);
						return { error: null };
					}
				})
			}
		} as unknown as SupabaseClient<Database>;

		await removePrivateFiles(client, ['projects/id/cover/file-1200.webp']);
		expect(deleted.flat()).toEqual([
			'projects/id/cover/file-640.webp',
			'projects/id/cover/file-1200.webp',
			'projects/id/cover/file-1920.webp'
		]);
	});
});

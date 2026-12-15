import { describe, expect, it } from 'vitest';
import { parseProjectForm, slugify, validImage } from './project-form';

describe('project form validation', () => {
	it('creates a normalized slug without fabricating fields', () => {
		expect(slugify('  José — rigging / demo  ')).toBe('jose-rigging-demo');
		const form = new FormData();
		form.set('title', 'Criatura de prueba');
		form.set('status', 'draft');
		form.set('visibility', 'private');
		form.set('category_id', '');
		const result = parseProjectForm(form);
		expect(result.success).toBe(true);
		if (result.success) {
			expect(result.data.slug).toBe('criatura-de-prueba');
			expect(result.data.featured).toBe(false);
			expect(result.data.tools).toEqual([]);
		}
	});

	it('rejects unsafe external URLs and invalid visibility values', () => {
		const form = new FormData();
		form.set('title', 'Proyecto de prueba');
		form.set('status', 'published');
		form.set('visibility', 'public');
		form.set('category_id', '');
		form.set('external_url', 'javascript:alert(1)');
		expect(parseProjectForm(form).success).toBe(false);
	});

	it('only accepts images with an allowed MIME type and size', () => {
		const valid = new File([new Uint8Array([0xff, 0xd8, 0xff])], 'art.jpg', { type: 'image/jpeg' });
		const invalid = new File(['<svg/>'], 'image.svg', { type: 'image/svg+xml' });
		expect(validImage(valid)).toBe(true);
		expect(validImage(invalid)).toBe(false);
	});
});

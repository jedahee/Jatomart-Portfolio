import { describe, expect, it } from 'vitest';
import { parseResourceForm, parseTags, safeFileName } from './resource-form';

describe('resource form validation', () => {
	it('parses a minimal draft and normalizes empty values', () => {
		const form = new FormData();
		form.set('title', 'Rig checklist');
		const result = parseResourceForm(form);
		expect(result.success).toBe(true);
		if (!result.success) return;
		expect(result.data.resource_type).toBe('download');
		expect(result.data.status).toBe('draft');
		expect(result.data.category_id).toBeNull();
		expect(result.data.external_url).toBeNull();
		expect(result.data.tags).toEqual([]);
	});

	it('rejects non-HTTPS links and unknown types', () => {
		const insecure = new FormData();
		insecure.set('title', 'Link');
		insecure.set('external_url', 'http://example.com');
		expect(parseResourceForm(insecure).success).toBe(false);

		const wrongType = new FormData();
		wrongType.set('title', 'Link');
		wrongType.set('resource_type', 'script');
		expect(parseResourceForm(wrongType).success).toBe(false);
	});

	it('de-duplicates tags and sanitizes file names', () => {
		expect(parseTags(' rig, maya ,rig,, ')).toEqual(['rig', 'maya']);
		expect(safeFileName('mi archivo (final).pdf')).toBe('mi_archivo__final_.pdf');
		expect(safeFileName('josé.zip')).toBe('josé.zip');
	});
});

/**
 * Marks the fields the server (or the browser's own validation) rejected with aria-invalid="true".
 * A mark is removed as soon as the visitor clicks or edits that field, and all marks clear when the form is sent again.
 * Focus moved by the browser's own validation does not clear it, so the first rejected field stays red.
 * Names may point at one item of a repeated field, e.g. "gallery_alt[2]" is the third alternative-text input.
 */
export function fieldErrors(form: HTMLFormElement, invalid: string[] | undefined = []) {
	let names = invalid ?? [];

	function fieldsFor(name: string): HTMLElement[] {
		const match = name.match(/^(.+)\[(\d+)\]$/);
		if (!match) return [...form.querySelectorAll<HTMLElement>(`[name="${name}"]`)];
		const field = form.querySelectorAll<HTMLElement>(`[name="${match[1]}"]`)[Number(match[2])];
		return field ? [field] : [];
	}

	function clearAll() {
		form.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute('aria-invalid'));
	}

	function mark() {
		clearAll();
		for (const name of names) fieldsFor(name).forEach((field) => field.setAttribute('aria-invalid', 'true'));
	}

	function clearField(event: Event) {
		const target = event.target;
		if (target instanceof HTMLElement && target.getAttribute('aria-invalid') === 'true') target.removeAttribute('aria-invalid');
	}

	function markInvalid(event: Event) {
		const target = event.target;
		if (target instanceof HTMLElement) target.setAttribute('aria-invalid', 'true');
	}

	mark();
	form.addEventListener('input', clearField);
	form.addEventListener('change', clearField);
	form.addEventListener('pointerdown', clearField);
	form.addEventListener('submit', clearAll);
	form.addEventListener('invalid', markInvalid, true);

	return {
		update(next: string[] | undefined) {
			names = next ?? [];
			mark();
		},
		destroy() {
			form.removeEventListener('input', clearField);
			form.removeEventListener('change', clearField);
			form.removeEventListener('pointerdown', clearField);
			form.removeEventListener('submit', clearAll);
			form.removeEventListener('invalid', markInvalid, true);
		}
	};
}

/** Reads the list of rejected fields from a form action result, whatever branch of the result it came from. */
export function invalidFrom(result: unknown): string[] {
	if (result && typeof result === 'object' && 'invalid' in result && Array.isArray(result.invalid)) return result.invalid.map(String);
	return [];
}

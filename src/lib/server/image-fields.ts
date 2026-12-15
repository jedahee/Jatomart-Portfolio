import { imageProblem, minAltLength } from '#lib/server/project-form';

export const maxGalleryFiles = 12;

export type FieldProblem = { error: string; invalid: string[] };

/** Validates one cover image and its alternative text. `names` are the form field names to mark in red. */
export function coverProblem(
	file: File | null,
	alt: string,
	names: { file: string; alt: string; label: string }
): FieldProblem | null {
	if (!file) return null;
	const messages: string[] = [];
	const invalid: string[] = [];
	const imageError = imageProblem(file, names.label);
	if (imageError) {
		messages.push(imageError);
		invalid.push(names.file);
	}
	if (alt.length < minAltLength) {
		messages.push(`Add alternative text for the new ${names.label.replace(/^The /, '').toLowerCase()} (at least ${minAltLength} characters).`);
		invalid.push(names.alt);
	}
	return messages.length ? { error: messages.join(' '), invalid } : null;
}

/** Validates new gallery images. Alternative text is marked per image as `gallery_alt[index]`. */
export function galleryProblem(files: File[], alts: string[]): FieldProblem | null {
	if (files.length > maxGalleryFiles) {
		return { error: `Choose up to ${maxGalleryFiles} gallery images at a time.`, invalid: ['gallery'] };
	}
	const imageErrors = files.flatMap((file) => {
		const problem = imageProblem(file, `“${file.name}”`);
		return problem ? [problem] : [];
	});
	if (imageErrors.length) return { error: imageErrors.join(' '), invalid: ['gallery'] };
	const missingAlt = files.flatMap((_, index) => ((alts[index] ?? '').length < minAltLength ? [`gallery_alt[${index}]`] : []));
	if (missingAlt.length) {
		return {
			error: `Add alternative text to each new gallery image (at least ${minAltLength} characters).`,
			invalid: missingAlt
		};
	}
	return null;
}

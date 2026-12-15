import { describe, expect, it } from 'vitest';
import { coverProblem, galleryProblem } from './image-fields';

const jpeg = (name = 'photo.jpg') => new File([new Uint8Array([1, 2, 3])], name, { type: 'image/jpeg' });
const heic = () => new File([new Uint8Array([1, 2, 3])], 'IMG_0001.HEIC', { type: 'image/heic' });
const names = { file: 'cover', alt: 'cover_alt', label: 'The cover' };

describe('coverProblem', () => {
	it('passes when there is no new cover', () => {
		expect(coverProblem(null, '', names)).toBeNull();
	});

	it('names the rejected format instead of a generic message', () => {
		const problem = coverProblem(heic(), 'A rig test', names);
		expect(problem?.error).toContain('image/heic');
		expect(problem?.invalid).toEqual(['cover']);
	});

	it('marks only the alternative text when the image is fine but the text is too short', () => {
		const problem = coverProblem(jpeg(), 'ok', names);
		expect(problem?.error).toContain('alternative text');
		expect(problem?.invalid).toEqual(['cover_alt']);
	});

	it('accepts an allowed image with enough alternative text', () => {
		expect(coverProblem(jpeg(), 'Rig test cover', names)).toBeNull();
	});
});

describe('galleryProblem', () => {
	it('refuses more than twelve images at once', () => {
		const files = Array.from({ length: 13 }, (_, index) => jpeg(`${index}.jpg`));
		expect(galleryProblem(files, files.map(() => 'Alt text'))?.invalid).toEqual(['gallery']);
	});

	it('marks the alternative text of the images that lack it, by position', () => {
		const files = [jpeg('a.jpg'), jpeg('b.jpg'), jpeg('c.jpg')];
		const problem = galleryProblem(files, ['First image', '', 'Third image']);
		expect(problem?.invalid).toEqual(['gallery_alt[1]']);
	});

	it('names the file that is not allowed', () => {
		const problem = galleryProblem([jpeg(), heic()], ['One', 'Two']);
		expect(problem?.error).toContain('IMG_0001.HEIC');
		expect(problem?.invalid).toEqual(['gallery']);
	});
});

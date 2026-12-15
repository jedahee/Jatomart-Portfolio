import { beforeAll, describe, expect, it } from 'vitest';
import {
	createProjectAccessToken,
	hashProjectPassword,
	verifyProjectAccessToken,
	verifyProjectPassword
} from './protected-content';

beforeAll(() => {
	process.env.PROTECTED_CONTENT_SECRET = 'local-test-secret-that-is-long-enough-123456789';
});

describe('protected project access', () => {
	it('hashes passwords and compares them without storing plaintext', async () => {
		const hash = await hashProjectPassword('una-contraseña-larga-y-de-prueba');
		expect(hash).not.toContain('una-contraseña');
		expect(await verifyProjectPassword('una-contraseña-larga-y-de-prueba', hash)).toBe(true);
		expect(await verifyProjectPassword('otra-contraseña', hash)).toBe(false);
	});

	it('signs access cookies and binds them to project and version', () => {
		const projectId = 'c725714f-5486-44c8-bd71-27b79ef6e76b';
		const token = createProjectAccessToken(projectId, 3);
		expect(verifyProjectAccessToken(token, projectId, 3)).toBe(true);
		expect(verifyProjectAccessToken(token, projectId, 4)).toBe(false);
		expect(verifyProjectAccessToken(token, 'other-project', 3)).toBe(false);
		expect(verifyProjectAccessToken(`${token}x`, projectId, 3)).toBe(false);
	});
});

import { vi } from 'vitest';

// Yarn PnP installs packages without a `node_modules` folder, so `import-meta-resolve`
// (which looks for packages in `node_modules`) can't find them. Simulate that.
vi.mock('import-meta-resolve', () => ({
	resolve: () => {
		throw new Error('Cannot find package');
	},
}));

import { resolvePathAsync } from '../src/loader/resolve.js';
import { loadCollectionFromFS } from '../src/loader/fs.js';

describe('Testing FS loader when import-meta-resolve cannot find packages', () => {
	it('Resolves icon set with Node resolver', async () => {
		const result = await resolvePathAsync(
			'@iconify-json/fa6-regular/icons.json',
			process.cwd()
		);
		expect(result).toBeDefined();
		expect(result!.replace(/\\/g, '/')).toMatch(
			/@iconify-json\/fa6-regular\/icons\.json$/
		);
	});

	it('Returns undefined for missing package', async () => {
		const result = await resolvePathAsync(
			'@iconify-json/missing-icon-set/icons.json',
			process.cwd()
		);
		expect(result).toBeUndefined();
	});

	it('Loads fa6-regular', async () => {
		const result = await loadCollectionFromFS('fa6-regular', false);
		expect(result).toBeDefined();
		expect(result!.prefix).toBe('fa6-regular');
	});
});

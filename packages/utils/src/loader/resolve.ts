import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'import-meta-resolve';

/**
 * Resolve path to package
 */
export async function resolvePathAsync(
	packageName: string,
	cwd: string
): Promise<string | undefined> {
	// `import.meta.resolve` works with fake cwd paths, but we want to intentionally bail if so
	if (!(await pathExists(cwd))) return;
	if (!path.isAbsolute(cwd)) return;

	const parent = pathToFileURL(path.join(cwd, '_parent.mjs')).href;
	let resolvedPath: string | undefined;
	try {
		// Replace with `import.meta.resolve` when the `parent` parameter is stabilized
		resolvedPath = fileURLToPath(resolve(packageName, parent));
	} catch {
		// `import-meta-resolve` only looks for packages in `node_modules`, so it can't find
		// packages installed with Yarn PnP. Node's own resolver is patched by PnP, so try it too
		try {
			resolvedPath = createRequire(parent).resolve(packageName);
		} catch {
			//
		}
	}

	// `import.meta.resolve` doesn't check file existence when it matches the `package.json`
	// "exports" field, so we need to check it manually
	if (resolvedPath && (await pathExists(resolvedPath))) {
		return resolvedPath;
	}
}

async function pathExists(path: string): Promise<boolean> {
	try {
		await fs.access(path);
		return true;
	} catch {
		return false;
	}
}

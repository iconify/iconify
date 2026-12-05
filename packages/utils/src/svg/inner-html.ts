// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
interface Policy {
	createHTML: (s: string) => string;
}

let policy: undefined | null | Policy;

/**
 * Attempt to create policy
 */
function createPolicy() {
	try {
		policy = window.trustedTypes.createPolicy('iconify', {
			createHTML: (s) => s,
		}) as Policy;
		// eslint-disable-next-line @typescript-eslint/no-unused-vars
	} catch (err) {
		policy = null;
	}
}

/**
 * Cache for pre-processed HTML
 */
const cleanupCache = new Map<string, string>();

/**
 * Clean up value for innerHTML assignment
 *
 * This code doesn't actually clean up anything.
 * It is intended be used with Iconify icon data, which has already been validated
 */
export function cleanUpInnerHTML(html: string): string {
	// Check cache
	const cached = cleanupCache.get(html);
	if (cached) {
		return cached;
	}

	if (policy === undefined) {
		createPolicy();
	}

	// Get data, cache it to make sure objects are the same for each render
	const result = policy
		? (policy.createHTML(html) as unknown as string)
		: html;
	cleanupCache.set(html, result);
	return result;
}

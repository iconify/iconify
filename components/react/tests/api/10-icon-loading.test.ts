import { createElement } from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { render } from 'vitest-browser-react';
import { loadIcons } from '@iconify/core/lib/api/icons';
import { Icon, addIcon } from '../../src/iconify';

vi.mock('@iconify/core/lib/api/icons', { spy: true });

describe('Icon loading', () => {
	afterEach(() => {
		vi.mocked(loadIcons).mockReset();
	});

	test.each(['', 'mdi:', 'unregisteredicon'])(
		'keeps the fallback without requesting %j',
		async (icon) => {
			vi.mocked(loadIcons).mockReturnValue(() => {});
			const result = await render(
				createElement(Icon, {
					icon,
					fallback: createElement('span', null, 'Fallback'),
				})
			);
			await expect.element(result.getByText('Fallback')).toBeVisible();
			expect(loadIcons).not.toHaveBeenCalled();
		}
	);

	test('renders a registered icon without a prefix', async () => {
		addIcon('registeredicon', { body: '<g />' });
		const result = await render(
			createElement(Icon, { icon: 'registeredicon' })
		);
		await expect.poll(() => result.container.querySelector('svg')).not.toBeNull();
		expect(loadIcons).not.toHaveBeenCalled();
	});

	test('requests an icon with a prefix when it is not stored', async () => {
		vi.mocked(loadIcons).mockReturnValue(() => {});
		await render(createElement(Icon, { icon: 'test-prefix:pending-icon' }));
		expect(loadIcons).toHaveBeenCalledTimes(1);
	});
});

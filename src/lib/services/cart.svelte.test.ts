// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('$app/env', () => ({ browser: true, dev: false }));
vi.mock('$app/paths', () => ({ base: '' }));

function makeStorage(): Storage {
	const data = new Map<string, string>();
	return {
		get length() {
			return data.size;
		},
		key: (i: number) => [...data.keys()][i] ?? null,
		getItem: (k: string) => data.get(k) ?? null,
		setItem: (k: string, v: string) => void data.set(k, String(v)),
		removeItem: (k: string) => void data.delete(k),
		clear: () => data.clear()
	} as Storage;
}

describe('cart service', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.stubGlobal('localStorage', makeStorage());
		vi.stubGlobal('sessionStorage', makeStorage());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('adds items per slug+size, computes totals, and ignores invalid entries', async () => {
		const { cart } = await import('./cart.svelte');

		expect(cart.addItem('unknown-item', 'M', 1)).toBe(false);
		expect(cart.addItem('butterfly-tshirt', 'M', 2)).toBe(true);
		expect(cart.addItem('butterfly-tshirt', 'L', 1)).toBe(true);
		expect(cart.addItem('butterfly-sweatshirt', 'M', 1)).toBe(true);

		expect(cart.totalItems).toBe(4);
		expect(cart.lines).toHaveLength(3);
		expect(cart.subtotalUsd).toBe(29 * 3 + 49);

		cart.setQuantity('butterfly-tshirt', 'M', 1);
		expect(cart.totalItems).toBe(3);

		cart.setQuantity('butterfly-tshirt', 'L', 0);
		expect(cart.lines).toHaveLength(2);

		cart.clear();
		expect(cart.totalItems).toBe(0);
		expect(cart.subtotalUsd).toBe(0);
	});

	it('discards corrupt stored entries during hydration', async () => {
		const store = makeStorage();
		store.setItem(
			'vetcrewstore_cart',
			JSON.stringify([
				{ slug: 'butterfly-tshirt', size: 'S', quantity: 2 },
				{ slug: 'deleted-product', size: 'S', quantity: 1 },
				{ slug: 'butterfly-tshirt', size: 'INVALID', quantity: 1 }
			])
		);
		vi.stubGlobal('localStorage', store);

		const { cart } = await import('./cart.svelte');
		expect(cart.items).toEqual([{ slug: 'butterfly-tshirt', size: 'S', quantity: 2 }]);
	});
});

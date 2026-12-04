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

describe('orderService', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.stubGlobal('localStorage', makeStorage());
		vi.stubGlobal('sessionStorage', makeStorage());
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('creates a stub receipt, stores it in sessionStorage, and allows clearing', async () => {
		const { submitOrder, getLastOrderReceipt, clearLastOrderReceipt } =
			await import('./orderService');

		const receipt = await submitOrder({
			customer: {
				name: 'Olena Petrenko',
				email: 'olena@example.com',
				phone: '+380501234567',
				country: 'Ukraine',
				city: 'Odesa',
				address: 'Nova Poshta #12',
				comment: 'Call before delivery'
			},
			items: [
				{
					slug: 'butterfly-tshirt',
					sku: 'VCS-TS-001',
					name: 'VetCrew Butterfly T-Shirt',
					size: 'M',
					quantity: 2,
					unitPriceUsd: 29
				}
			],
			subtotalUsd: 58,
			locale: 'uk',
			createdAt: '2026-12-03T12:00:00.000Z'
		});

		expect(receipt.mode).toBe('stub');
		expect(receipt.orderId).toMatch(/^VCS-\d{8}-[A-Z0-9]{4}$/);
		expect(getLastOrderReceipt()?.orderId).toBe(receipt.orderId);

		clearLastOrderReceipt();
		expect(getLastOrderReceipt()).toBeNull();
	});

	it('rejects a receipt with an invalid stored shape', async () => {
		const session = makeStorage();
		session.setItem('vetcrewstore_last_order_receipt', JSON.stringify({ orderId: 'VCS-invalid' }));
		vi.stubGlobal('sessionStorage', session);
		const { getLastOrderReceipt } = await import('./orderService');

		expect(getLastOrderReceipt()).toBeNull();
	});
});

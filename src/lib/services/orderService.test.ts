// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderPayload } from '#lib/data/types.ts';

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

const NOW = new Date('2026-12-03T12:00:00.000Z');

const PAYLOAD: OrderPayload = {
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
	createdAt: NOW.toISOString()
};

const RECEIPT_KEY = 'vetcrewstore_last_order_receipt';

describe('orderService', () => {
	beforeEach(() => {
		vi.resetModules();
		vi.stubGlobal('localStorage', makeStorage());
		vi.stubGlobal('sessionStorage', makeStorage());
		vi.useFakeTimers({ now: NOW, toFake: ['Date'] });
	});

	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
	});

	it('creates a stub receipt, stores it in sessionStorage, and allows clearing', async () => {
		const { submitOrder, getLastOrderReceipt, clearLastOrderReceipt } =
			await import('./orderService');

		const receipt = await submitOrder(PAYLOAD);

		expect(receipt.mode).toBe('stub');
		expect(receipt.orderId).toMatch(/^VCS-20261203-[0-9A-HJKMNP-TV-Z]{5}-[0-9A-HJKMNP-TV-Z]{5}$/);
		expect(getLastOrderReceipt()?.orderId).toBe(receipt.orderId);

		clearLastOrderReceipt();
		expect(getLastOrderReceipt()).toBeNull();
	});

	it('takes the order number from crypto, not from Math.random', async () => {
		const random = vi.spyOn(Math, 'random');
		const { submitOrder } = await import('./orderService');

		const ids = new Set<string>();
		for (let i = 0; i < 200; i++) ids.add((await submitOrder(PAYLOAD)).orderId);

		expect(ids.size).toBe(200);
		expect(random).not.toHaveBeenCalled();
		random.mockRestore();
	});

	it('brings the receipt back after a reload, but not after half an hour', async () => {
		const session = makeStorage();
		vi.stubGlobal('sessionStorage', session);
		const { submitOrder, getLastOrderReceipt } = await import('./orderService');
		await submitOrder(PAYLOAD);

		vi.setSystemTime(NOW.getTime() + 29 * 60 * 1000);
		expect(getLastOrderReceipt()).not.toBeNull();

		vi.setSystemTime(NOW.getTime() + 30 * 60 * 1000);
		expect(getLastOrderReceipt()).toBeNull();
		expect(session.getItem(RECEIPT_KEY), 'personal data stayed in storage').toBeNull();
	});

	it('rejects a receipt with an invalid stored shape', async () => {
		const session = makeStorage();
		session.setItem(RECEIPT_KEY, JSON.stringify({ orderId: 'VCS-invalid' }));
		vi.stubGlobal('sessionStorage', session);
		const { getLastOrderReceipt } = await import('./orderService');

		expect(getLastOrderReceipt()).toBeNull();
		expect(session.getItem(RECEIPT_KEY)).toBeNull();
	});
});

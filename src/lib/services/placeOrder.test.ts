// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { OrderPayload, OrderReceipt } from '#lib/data/types.ts';
import { cart } from './cart.svelte';
import { logService } from './logService.svelte';
import { submitOrder } from './orderService';
import { placeOrder } from './placeOrder';

vi.mock('$app/env', () => ({ browser: false, dev: false }));
vi.mock('./orderService', () => ({ submitOrder: vi.fn() }));

const payload = { items: [] } as unknown as OrderPayload;

describe('placeOrder', () => {
	beforeEach(() => {
		cart.clear();
		cart.addItem('butterfly-tshirt', 'M', 2);
	});

	it('keeps the cart and logs the reason when the transport fails', async () => {
		const failure = new Error('offline');
		const log = vi.spyOn(logService, 'error');
		vi.mocked(submitOrder).mockRejectedValueOnce(failure);

		const onAccepted = vi.fn();
		await expect(placeOrder(payload, onAccepted)).resolves.toBe(false);

		expect(onAccepted).not.toHaveBeenCalled();
		expect(cart.totalItems).toBe(2);
		expect(log).toHaveBeenCalledWith('network', expect.any(String), failure);
	});

	it('empties the cart only after the order was accepted', async () => {
		const receipt = { orderId: 'VCS-1' } as OrderReceipt;
		vi.mocked(submitOrder).mockImplementationOnce(async () => {
			expect(cart.totalItems).toBe(2);
			return receipt;
		});

		const onAccepted = vi.fn();
		await expect(placeOrder(payload, onAccepted)).resolves.toBe(true);

		expect(onAccepted).toHaveBeenCalledExactlyOnceWith(receipt);
		expect(cart.totalItems).toBe(0);
	});
});

import type { OrderPayload, OrderReceipt } from '#lib/data/types.ts';
import { cart } from '#lib/services/cart.svelte.ts';
import { logService } from '#lib/services/logService.svelte.ts';
import { submitOrder } from '#lib/services/orderService.ts';

/**
 * Submits the order and empties the cart only once it was accepted. `false` means the
 * transport failed: the cart is untouched, and the caller tells the shopper to retry.
 *
 * The receipt goes to a callback, not to the return value: an empty cart takes the form
 * off the page, so both have to change in one step, with no `await` in between.
 */
export async function placeOrder(
	payload: OrderPayload,
	onAccepted: (receipt: OrderReceipt) => void
): Promise<boolean> {
	let receipt: OrderReceipt;
	try {
		receipt = await submitOrder(payload);
	} catch (error) {
		logService.error('network', 'Order was not submitted', error);
		return false;
	}
	cart.clear();
	onAccepted(receipt);
	return true;
}

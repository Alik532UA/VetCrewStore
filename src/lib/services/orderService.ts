import type { OrderPayload, OrderReceipt } from '#lib/data/types.ts';
import { logService } from '#lib/services/logService.svelte.ts';
import { storage } from '#lib/services/storage.ts';

const LAST_RECEIPT_KEY = 'last_order_receipt';

/**
 * Extension point for order fulfillment backends.
 *
 * Stage 1 uses `StubOrderTransport` on-site with no external requests.
 * To connect Firebase Firestore + App Check later (matching `teatralo4ka.odesa.ua`),
 * implement this interface and swap `activeTransport`.
 */
export interface OrderTransport {
	submit(payload: OrderPayload): Promise<OrderReceipt>;
}

function generateOrderId(now = new Date()): string {
	const yyyy = now.getUTCFullYear();
	const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
	const dd = String(now.getUTCDate()).padStart(2, '0');
	const suffix = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, '0');
	return `VCS-${yyyy}${mm}${dd}-${suffix}`;
}

export class StubOrderTransport implements OrderTransport {
	async submit(payload: OrderPayload): Promise<OrderReceipt> {
		const receipt: OrderReceipt = {
			orderId: generateOrderId(),
			mode: 'stub',
			createdAt: payload.createdAt,
			subtotalUsd: payload.subtotalUsd,
			items: payload.items,
			customer: payload.customer
		};
		return receipt;
	}
}

const activeTransport: OrderTransport = new StubOrderTransport();

export async function submitOrder(payload: OrderPayload): Promise<OrderReceipt> {
	const receipt = await activeTransport.submit(payload);
	storage.session.setJSON(LAST_RECEIPT_KEY, receipt);
	logService.info('ui', `Order recorded (${receipt.mode}): ${receipt.orderId}`);
	return receipt;
}

export function getLastOrderReceipt(): OrderReceipt | null {
	return storage.session.getJSON<OrderReceipt>(LAST_RECEIPT_KEY);
}

export function clearLastOrderReceipt(): void {
	storage.session.remove(LAST_RECEIPT_KEY);
}

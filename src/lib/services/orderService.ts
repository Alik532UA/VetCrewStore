import {
	CLOTHING_SIZES,
	PRODUCT_COLORS,
	type OrderCustomer,
	type OrderItem,
	type OrderMode,
	type OrderPayload,
	type OrderReceipt
} from '#lib/data/types.ts';
import { logService } from '#lib/services/logService.svelte.ts';
import { storage } from '#lib/services/storage.ts';

const LAST_RECEIPT_KEY = 'last_order_receipt';

/**
 * How long a reload may still bring the receipt back. It holds a name, a phone and an
 * address, and browsers restore `sessionStorage` together with a reopened tab, so
 * "until the tab is closed" is not a limit.
 */
const RECEIPT_TTL_MS = 30 * 60 * 1000;

/** Crockford base32: no I, L, O or U, so a number read aloud or retyped survives it. */
const ID_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const ID_GROUP = 5;

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isOrderItem(value: unknown): value is OrderItem {
	if (!isRecord(value)) return false;
	return (
		typeof value.slug === 'string' &&
		typeof value.sku === 'string' &&
		typeof value.name === 'string' &&
		typeof value.size === 'string' &&
		(CLOTHING_SIZES as readonly string[]).includes(value.size) &&
		(value.color === undefined ||
			(typeof value.color === 'string' &&
				(PRODUCT_COLORS as readonly string[]).includes(value.color))) &&
		typeof value.quantity === 'number' &&
		Number.isInteger(value.quantity) &&
		value.quantity > 0 &&
		typeof value.unitPriceUsd === 'number' &&
		Number.isFinite(value.unitPriceUsd)
	);
}

function isOrderCustomer(value: unknown): value is OrderCustomer {
	if (!isRecord(value)) return false;
	return (
		typeof value.name === 'string' &&
		typeof value.email === 'string' &&
		typeof value.phone === 'string' &&
		typeof value.country === 'string' &&
		typeof value.city === 'string' &&
		typeof value.address === 'string' &&
		(value.comment === undefined || typeof value.comment === 'string')
	);
}

function isOrderReceipt(value: unknown): value is OrderReceipt {
	if (!isRecord(value)) return false;
	return (
		typeof value.orderId === 'string' &&
		(value.mode === 'stub' || value.mode === 'firebase') &&
		typeof value.createdAt === 'string' &&
		typeof value.subtotalUsd === 'number' &&
		Number.isFinite(value.subtotalUsd) &&
		Array.isArray(value.items) &&
		value.items.every(isOrderItem) &&
		isOrderCustomer(value.customer)
	);
}

/**
 * Extension point for order fulfillment backends.
 *
 * Stage 1 uses `StubOrderTransport` on-site with no external requests.
 * To connect Firebase Firestore + App Check later (matching `teatralo4ka.odesa.ua`),
 * implement this interface and swap `activeTransport`. The demo notices follow its `mode`,
 * so they disappear with the stub and need no separate switch.
 */
export interface OrderTransport {
	readonly mode: OrderMode;
	submit(payload: OrderPayload): Promise<OrderReceipt>;
}

function generateOrderId(now = new Date()): string {
	const yyyy = now.getUTCFullYear();
	const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
	const dd = String(now.getUTCDate()).padStart(2, '0');
	// 32 symbols divide 256 evenly, so the remainder is unbiased: 50 random bits in all.
	const suffix = Array.from(
		crypto.getRandomValues(new Uint8Array(ID_GROUP * 2)),
		(byte) => ID_ALPHABET[byte % ID_ALPHABET.length]
	).join('');
	return `VCS-${yyyy}${mm}${dd}-${suffix.slice(0, ID_GROUP)}-${suffix.slice(ID_GROUP)}`;
}

export class StubOrderTransport implements OrderTransport {
	readonly mode = 'stub';

	async submit(payload: OrderPayload): Promise<OrderReceipt> {
		const receipt: OrderReceipt = {
			orderId: generateOrderId(),
			mode: this.mode,
			createdAt: payload.createdAt,
			subtotalUsd: payload.subtotalUsd,
			items: payload.items,
			customer: payload.customer
		};
		return receipt;
	}
}

const activeTransport: OrderTransport = new StubOrderTransport();

/** True while orders reach nobody: the checkout then has to say so before asking for data. */
export const isDemoCheckout = activeTransport.mode === 'stub';

export async function submitOrder(payload: OrderPayload): Promise<OrderReceipt> {
	const receipt = await activeTransport.submit(payload);
	storage.session.setJSON(LAST_RECEIPT_KEY, receipt);
	logService.info('ui', `Order recorded (${receipt.mode}): ${receipt.orderId}`);
	return receipt;
}

/** The receipt a reload should show again. An expired or unreadable one is removed. */
export function getLastOrderReceipt(): OrderReceipt | null {
	const receipt = storage.session.getJSON(LAST_RECEIPT_KEY, isOrderReceipt);
	if (receipt && Date.now() - Date.parse(receipt.createdAt) < RECEIPT_TTL_MS) return receipt;
	clearLastOrderReceipt();
	return null;
}

export function clearLastOrderReceipt(): void {
	storage.session.remove(LAST_RECEIPT_KEY);
}

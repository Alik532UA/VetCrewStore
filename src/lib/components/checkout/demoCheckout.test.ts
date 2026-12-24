// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from 'svelte/server';
import { allProducts } from '#lib/data/products.ts';
import type { OrderMode, OrderReceipt } from '#lib/data/types.ts';
import { en } from '#lib/i18n/translations/en.ts';
import CheckoutForm from './CheckoutForm.svelte';
import CheckoutReceipt from './CheckoutReceipt.svelte';

vi.mock('$app/env', () => ({ browser: false, dev: false }));
vi.mock('$app/paths', () => ({
	base: '',
	resolve: (path: string) => path,
	asset: (path: string) => path
}));
// The icon barrel makes the runner compile every icon of the library — minutes, not seconds.
vi.mock('#lib/components/ui/Icon.svelte', () => ({ default: () => {} }));

/** `null` leaves the answer to the transport the site really uses. */
const forced = vi.hoisted(() => ({ demo: null as boolean | null }));

vi.mock('#lib/services/orderService.ts', async (importOriginal) => {
	const actual = await importOriginal<typeof import('#lib/services/orderService.ts')>();
	return {
		...actual,
		get isDemoCheckout() {
			return forced.demo ?? actual.isDemoCheckout;
		}
	};
});

/**
 * A checkout that reaches nobody must not look like one that does: the shopper hands
 * over a name, a phone and an address, and then waits for a parcel. The notices are
 * tied to the transport, so both directions are held here — shown for the stub, gone
 * for a real one.
 */

const receipt = (mode: OrderMode): OrderReceipt => ({
	orderId: 'VCS-20261224-TEST',
	mode,
	createdAt: '2026-12-24T12:00:00.000Z',
	subtotalUsd: 29,
	items: [
		{
			slug: 'butterfly-tshirt',
			sku: 'VCS-TS-001',
			name: 'T-Shirt',
			size: 'M',
			quantity: 1,
			unitPriceUsd: 29
		}
	],
	customer: {
		name: 'Olena',
		email: 'olena@example.com',
		phone: '+380501234567',
		country: 'Ukraine',
		city: 'Odesa',
		address: 'Street 1'
	}
});

const formHtml = () => render(CheckoutForm, { props: { onSuccess: () => {} } }).body;

const receiptHtml = (mode: OrderMode) =>
	render(CheckoutReceipt, { props: { receipt: receipt(mode), onNewOrder: () => {} } }).body;

describe('demo checkout notices', () => {
	beforeEach(() => {
		forced.demo = null;
	});

	it('warns above the first field and on the button while the stub is active', () => {
		const html = formHtml();
		const notice = html.indexOf(en['checkout.stubModeTitle']);

		expect(notice).toBeGreaterThan(-1);
		expect(notice).toBeLessThan(html.indexOf('<input'));
		expect(html).toContain(en['checkout.form.submitDemo']);
		expect(html).not.toContain(en['checkout.form.submit']);
	});

	it('drops every notice from the form once the transport is real', () => {
		forced.demo = false;
		const html = formHtml();

		expect(html).not.toContain(en['checkout.stubModeTitle']);
		expect(html).not.toContain(en['checkout.form.submitDemo']);
		expect(html).toContain(en['checkout.form.submit']);
	});

	it('does not call a demo receipt an order', () => {
		const html = receiptHtml('stub');

		expect(html).toContain(en['checkout.success.stubTitle']);
		expect(html).toContain(en['checkout.success.stubNotice']);
		expect(html).not.toContain(en['checkout.success.title']);
	});

	it('names the colour, so two lines of one product stay distinct', () => {
		const base = receipt('stub');
		const items = (['white', 'green'] as const).map((color) => ({ ...base.items[0], color }));
		const html = render(CheckoutReceipt, {
			props: { receipt: { ...base, items }, onNewOrder: () => {} }
		}).body;

		const labels = allProducts[0].colors
			.filter((c) => c.id === 'white' || c.id === 'green')
			.map((c) => `(M, ${c.label.en})`);
		expect(labels).toHaveLength(2);
		for (const label of labels) expect(html).toContain(label);
	});

	it('confirms a real order without demo wording', () => {
		const html = receiptHtml('firebase');

		expect(html).toContain(en['checkout.success.title']);
		expect(html).not.toContain(en['checkout.success.stubTitle']);
		expect(html).not.toContain(en['checkout.success.stubNotice']);
	});
});

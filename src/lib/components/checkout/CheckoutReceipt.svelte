<script lang="ts">
	import { formatUsd } from '#lib/data/currency.ts';
	import { allProducts } from '#lib/data/products.ts';
	import type { OrderItem, OrderReceipt } from '#lib/data/types.ts';
	import { toast } from '#lib/controllers/toast.svelte.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { copyText } from '#lib/utils/copyText.ts';
	import { localePath } from '#lib/utils/withBase.ts';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';

	interface Props {
		receipt: OrderReceipt;
		onNewOrder: () => void;
	}

	let { receipt, onNewOrder }: Props = $props();

	// The receipt's own mode, not the active transport: a demo receipt stays a demo one
	// even if the shop goes live before this tab is closed.
	const isDemo = $derived(receipt.mode === 'stub');

	/** Size and colour: together they tell apart two lines of the same product. */
	function variantOf(item: OrderItem): string {
		const color = allProducts
			.find((p) => p.slug === item.slug)
			?.colors.find((c) => c.id === item.color);
		return color ? `${item.size}, ${color.label[settings.locale]}` : item.size;
	}

	async function handleCopyReceipt() {
		const lines = receipt.items
			.map(
				(i) =>
					`- ${i.name} (${variantOf(i)}) x ${i.quantity} = ${formatUsd(i.unitPriceUsd * i.quantity)}`
			)
			.join('\n');
		const text = [
			...(isDemo ? [t('checkout.success.stubTitle')] : []),
			`Order: ${receipt.orderId}`,
			`Customer: ${receipt.customer.name} (${receipt.customer.email}, ${receipt.customer.phone})`,
			`Shipping: ${receipt.customer.country}, ${receipt.customer.city}, ${receipt.customer.address}`,
			`Items:\n${lines}`,
			`Total: ${formatUsd(receipt.subtotalUsd)} USD`
		].join('\n');
		const ok = await copyText(text);
		if (ok) toast.success(t('checkout.receiptCopied'));
	}
</script>

<div class="checkout-receipt glass-card" role="status" data-testid="checkout-receipt-card">
	<div class="receipt-icon">
		<Icon name={isDemo ? 'idea' : 'check'} size="3rem" />
	</div>
	<h2>{t(isDemo ? 'checkout.success.stubTitle' : 'checkout.success.title')}</h2>
	<p class="receipt-id">
		{t(isDemo ? 'checkout.success.stubNumber' : 'checkout.success.orderNumber')}:
		<strong>{receipt.orderId}</strong>
	</p>
	{#if isDemo}
		<p class="receipt-note">{t('checkout.success.stubNotice')}</p>
	{/if}

	<div class="receipt-summary">
		{#each receipt.items as item (item.slug + '-' + item.size + '-' + item.color)}
			<div class="receipt-line">
				<span>{item.name} ({variantOf(item)}) &times; {item.quantity}</span>
				<strong>{formatUsd(item.unitPriceUsd * item.quantity)} USD</strong>
			</div>
		{/each}
		<div class="receipt-total">
			<span>{t('cart.total')}</span>
			<PriceTag amountUsd={receipt.subtotalUsd} size="md" />
		</div>
	</div>

	<div class="receipt-actions">
		<Button
			type="button"
			variant="secondary"
			onclick={handleCopyReceipt}
			data-testid="checkout-copy-btn"
		>
			{t('checkout.copyReceipt')}
		</Button>
		<Button type="button" variant="primary" onclick={onNewOrder} data-testid="checkout-new-btn">
			{t('checkout.newOrder')}
		</Button>
		<Button href={localePath('/')} variant="secondary" data-testid="checkout-catalog-link">
			{t('product.backToCatalog')}
		</Button>
	</div>
</div>

<style>
	.checkout-receipt {
		padding: var(--space-xl);
		text-align: center;
		max-width: 680px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-md);
	}

	.receipt-icon {
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: var(--color-bg-warm);
		color: var(--color-success);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.receipt-id,
	.receipt-note {
		margin: 0;
	}

	.receipt-note {
		color: var(--color-text-muted);
		max-width: 52ch;
	}

	.receipt-summary {
		width: 100%;
		background: var(--color-bg-card);
		border-radius: var(--radius-md);
		padding: var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		text-align: left;
	}

	.receipt-line,
	.receipt-total {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-md);
	}

	.receipt-total {
		border-top: 1px solid var(--color-border-alpha);
		padding-top: var(--space-sm);
		font-weight: 800;
	}

	.receipt-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-sm);
		margin-top: var(--space-sm);
	}
</style>

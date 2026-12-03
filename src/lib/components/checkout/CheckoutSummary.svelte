<script lang="ts">
	import { formatUsd } from '#lib/data/currency.ts';
	import { allProducts } from '#lib/data/products.ts';
	import { CLOTHING_SIZES, type ClothingSize, type OrderItem } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';

	interface Props {
		usingCart: boolean;
		orderItems: OrderItem[];
		subtotalUsd: number;
		quickSlug?: string;
		quickSize?: ClothingSize;
		quickQty?: number;
	}

	let {
		usingCart,
		orderItems,
		subtotalUsd,
		quickSlug = $bindable(allProducts[0]?.slug ?? 'butterfly-tshirt'),
		quickSize = $bindable<ClothingSize>('M'),
		quickQty = $bindable(1)
	}: Props = $props();
</script>

<div class="checkout-summary glass-card" data-testid="checkout-summary-card">
	<h2 class="checkout-heading">{t('checkout.summary.title')}</h2>

	{#if !usingCart && allProducts.length > 0}
		<p class="checkout-quick-hint">{t('checkout.quickPickHint')}</p>
		<div class="quick-pick">
			<label class="quick-field">
				<span>{t('checkout.quickProduct')}</span>
				<select bind:value={quickSlug} data-testid="checkout-quick-product-select">
					{#each allProducts as p (p.slug)}
						<option value={p.slug}>{p.name[settings.locale]} ({formatUsd(p.priceUsd)})</option>
					{/each}
				</select>
			</label>
			<label class="quick-field">
				<span>{t('product.selectSize')}</span>
				<select bind:value={quickSize} data-testid="checkout-quick-size-select">
					{#each CLOTHING_SIZES as s (s)}
						<option value={s}>{s}</option>
					{/each}
				</select>
			</label>
			<label class="quick-field">
				<span>{t('product.quantity')}</span>
				<input
					type="number"
					min="1"
					max="20"
					bind:value={quickQty}
					data-testid="checkout-quick-qty-input"
				/>
			</label>
		</div>
	{/if}

	<div class="summary-lines">
		{#each orderItems as item (item.slug + item.size)}
			<div class="summary-line">
				<div>
					<div class="summary-line__name">{item.name}</div>
					<div class="summary-line__meta">
						{t('product.selectSize')}: {item.size} &middot; &times;{item.quantity}
					</div>
				</div>
				<PriceTag amountUsd={item.unitPriceUsd * item.quantity} size="sm" />
			</div>
		{/each}
	</div>

	<div class="summary-total">
		<span>{t('cart.total')}</span>
		<PriceTag amountUsd={subtotalUsd} size="lg" testId="checkout-total-value" />
	</div>
	<p class="summary-stub-badge">{t('checkout.stubModeBanner')}</p>
</div>

<style>
	.checkout-summary {
		padding: var(--space-xl);
	}

	.checkout-heading {
		margin: 0 0 var(--space-lg);
		font-family: var(--font-accent);
		font-size: 1.4rem;
	}

	.checkout-quick-hint {
		margin: 0 0 var(--space-md);
		color: var(--color-text-muted);
		font-size: 0.92rem;
	}

	.quick-pick {
		display: grid;
		grid-template-columns: 1fr;
		gap: var(--space-sm);
		margin-bottom: var(--space-lg);
	}

	.quick-field {
		display: flex;
		flex-direction: column;
		gap: 4px;
		font-size: 0.85rem;
		font-weight: 700;
	}

	.quick-field input,
	.quick-field select {
		width: 100%;
		padding: 12px 14px;
		border-radius: var(--radius-md);
		background: var(--color-bg-card);
		border: 1px solid var(--color-field-border);
		color: var(--color-text);
		font-family: inherit;
		font-size: 1rem;
	}

	.quick-field input:hover,
	.quick-field select:hover {
		border-color: var(--color-field-border-hover);
	}

	.summary-lines {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		margin-bottom: var(--space-lg);
	}

	.summary-line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		padding-bottom: var(--space-sm);
		border-bottom: 1px solid var(--color-border-alpha);
	}

	.summary-line__name {
		font-weight: 700;
	}

	.summary-line__meta {
		font-size: 0.85rem;
		color: var(--color-text-muted);
	}

	.summary-total {
		display: flex;
		align-items: center;
		justify-content: space-between;
		font-weight: 800;
		font-size: 1.1rem;
		margin-bottom: var(--space-md);
	}

	.summary-stub-badge {
		margin: 0;
		padding: var(--space-sm) var(--space-md);
		border-radius: var(--radius-md);
		background: var(--color-bg-surface);
		color: var(--color-text-muted);
		font-size: 0.85rem;
		line-height: 1.45;
	}
</style>

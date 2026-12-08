<script lang="ts">
	import type { ClothingSize, ProductSummary } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { productService } from '#lib/services/products.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { standMode, qrTriggerLabel } from '#lib/services/standMode.svelte.ts';
	import { localePath, withBase } from '#lib/utils/withBase.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		product: ProductSummary;
		selectedSize: ClothingSize | null;
		onAddToCart: () => void;
		onBuyNow: () => void;
	}

	let { product, selectedSize, onAddToCart, onBuyNow }: Props = $props();

	const qrLabel = $derived(qrTriggerLabel(settings.locale));
	const siblings = $derived(productService.getSiblings(product.slug));
</script>

<div class="detail__aside-actions">
	{#if product.inStock}
		<div class="detail__buy-row">
			<button
				type="button"
				class="btn btn--primary btn--lg detail__cart-btn"
				data-testid="add-to-cart-btn"
				onclick={onAddToCart}
			>
				<Icon name="shopping-cart" size="1.2rem" />
				<span>
					{selectedSize ? `${t('product.addToCart')} (${selectedSize})` : t('product.chooseSize')}
				</span>
			</button>
			<button
				type="button"
				class="detail__qr-btn"
				aria-label={qrLabel}
				title={qrLabel}
				data-testid="product-qr-btn"
				onclick={() => standMode.openModal()}
			>
				<svg
					width="20"
					height="20"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					stroke-width="2"
					stroke-linecap="round"
					stroke-linejoin="round"
					aria-hidden="true"
				>
					<rect width="5" height="5" x="3" y="3" rx="1" />
					<rect width="5" height="5" x="16" y="3" rx="1" />
					<rect width="5" height="5" x="3" y="16" rx="1" />
					<path d="M21 16h-3a2 2 0 0 0-2 2v3" />
					<path d="M21 21v.01" />
					<path d="M12 7v3a2 2 0 0 1-2 2H7" />
					<path d="M3 12h.01" />
					<path d="M12 3h.01" />
					<path d="M12 16v.01" />
					<path d="M16 12h1" />
					<path d="M21 12v.01" />
					<path d="M12 21v-1" />
				</svg>
			</button>
		</div>

		<button
			type="button"
			class="btn btn--accent btn--lg detail__buy-now-btn"
			data-testid="buy-now-btn"
			onclick={onBuyNow}
		>
			<Icon name="shopping-bag" size="1.15rem" />
			<span>{t('product.buyNow')}</span>
		</button>
	{/if}

	{#if siblings}
		<div class="detail__siblings">
			<a
				class="detail__sibling detail__sibling--back"
				href={localePath(`/product/${siblings.previous.slug}`)}
				aria-label="{t('product.prevProduct')}: {siblings.previous.name[settings.locale]}"
				data-testid="prev-product-link"
			>
				<Icon name="arrow-left" size="1.1rem" />
				<img
					class="detail__sibling-thumb"
					src={withBase(siblings.previous.image)}
					alt=""
					loading="lazy"
					decoding="async"
					width="48"
					height="48"
				/>
				<span class="detail__sibling-name">{siblings.previous.name[settings.locale]}</span>
			</a>
		</div>
	{/if}

	<a href={localePath('/')} class="btn btn--secondary" data-testid="back-to-catalog-link">
		{t('product.backToCatalog')}
	</a>
</div>

<style>
	.detail__aside-actions {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.detail__aside-actions .btn,
	.detail__sibling {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-sm);
		min-height: 56px;
		padding: var(--space-sm) var(--space-lg);
		border-radius: var(--radius-lg);
		font-size: 1rem;
	}

	.detail__buy-row {
		display: flex;
		align-items: stretch;
		gap: var(--space-sm);
	}

	.detail__cart-btn {
		flex: 1;
		min-width: 0;
	}

	.detail__buy-now-btn {
		width: 100%;
		margin-bottom: var(--space-md);
	}

	.detail__qr-btn {
		flex-shrink: 0;
		min-width: 56px;
		min-height: 56px;
		padding: 0 var(--space-md);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		background: var(--color-bg-card);
		color: var(--color-text-muted);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		box-shadow: var(--shadow-sm);
		transition:
			transform var(--transition-spring),
			box-shadow var(--transition-normal),
			color var(--transition-fast);
	}

	.detail__qr-btn:hover,
	.detail__qr-btn:focus-visible {
		transform: translateY(-2px);
		box-shadow: var(--shadow-lg);
		color: var(--color-primary);
	}

	.detail__qr-btn:active {
		transform: scale(0.95);
	}

	.detail__aside-actions .btn--secondary,
	.detail__sibling {
		background: var(--color-bg-card);
		color: var(--color-text);
		box-shadow: var(--shadow-sm);
		transition:
			transform var(--transition-spring),
			box-shadow var(--transition-normal);
	}

	.detail__aside-actions .btn--secondary:hover,
	.detail__sibling:hover {
		transform: translateY(-2px);
		box-shadow: var(--shadow-lg);
	}

	.detail__sibling:active {
		transform: scale(0.98);
	}

	.detail__siblings {
		display: flex;
	}

	.detail__sibling {
		flex: 1;
		min-width: 0;
	}

	.detail__sibling-thumb {
		width: 40px;
		height: 40px;
		border-radius: 50%;
		object-fit: cover;
		flex-shrink: 0;
	}

	.detail__sibling-name {
		font-family: var(--font-accent);
		font-weight: 800;
		font-size: 0.95rem;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>

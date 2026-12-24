<script lang="ts">
	import { onMount } from 'svelte';
	import type { OrderReceipt } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { track } from '#lib/services/analytics.ts';
	import { cart } from '#lib/services/cart.svelte.ts';
	import { clearLastOrderReceipt, getLastOrderReceipt } from '#lib/services/orderService.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath, withBase } from '#lib/utils/withBase.ts';
	import CheckoutForm from '#lib/components/checkout/CheckoutForm.svelte';
	import CheckoutReceipt from '#lib/components/checkout/CheckoutReceipt.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';

	// A stored receipt is there for a reload of this page. Once something new is in the
	// cart it is history, and showing it would hide the cart.
	let receipt = $state<OrderReceipt | null>(cart.lines.length === 0 ? getLastOrderReceipt() : null);

	// Leaving the page ends its use; a reload does not run this cleanup.
	onMount(() => clearLastOrderReceipt);

	function handleOrderSuccess(next: OrderReceipt) {
		receipt = next;
	}

	function startNewOrder() {
		clearLastOrderReceipt();
		receipt = null;
	}
</script>

<PageMeta title="{t('nav.cart')} | {t('app.title')}" description={t('meta.cart.description')} />

<section class="cart-hero">
	<div class="container">
		<h1 class="cart-hero__title">{t('cart.title')}</h1>
		<p class="cart-hero__subtitle">{t('cart.subtitle')}</p>
	</div>
</section>

<section class="cart-section section">
	<div class="container">
		{#if receipt}
			<CheckoutReceipt {receipt} onNewOrder={startNewOrder} />
		{:else if cart.lines.length > 0}
			<div class="cart-layout">
				<div class="cart-items-col">
					<div class="cart-list" data-testid="cart-items-list">
						{#each cart.lines as line (line.product.slug + '-' + line.size + '-' + line.color)}
							<div
								class="cart-item glass-card"
								data-testid="cart-item-{line.product.slug}-{line.size.toLowerCase()}-row"
							>
								<a href={localePath(`/product/${line.product.slug}`)} class="cart-item__thumb-link">
									<img
										src={withBase(line.colorVariant.image)}
										alt={line.product.name[settings.locale]}
										class="cart-item__thumb"
										width="96"
										height="96"
										loading="lazy"
										decoding="async"
									/>
								</a>

								<div class="cart-item__info">
									<a href={localePath(`/product/${line.product.slug}`)} class="cart-item__name">
										{line.product.name[settings.locale]}
									</a>
									<div class="cart-item__meta">
										<span>
											{t('product.spec.color')}:
											<strong>{line.colorVariant.label[settings.locale]}</strong>
										</span>
										<span>&middot;</span>
										<span>{t('product.selectSize')}: <strong>{line.size}</strong></span>
										<span>&middot;</span>
										<PriceTag amountUsd={line.product.priceUsd} size="sm" />
									</div>
								</div>

								<div class="cart-item__controls">
									<div class="qty-picker">
										<button
											type="button"
											class="qty-btn"
											aria-label={t('cart.decreaseQty')}
											data-testid="cart-decrease-{line.product.slug}-{line.size.toLowerCase()}-btn"
											onclick={() =>
												cart.setQuantity(
													line.product.slug,
													line.size,
													line.quantity - 1,
													line.color
												)}
										>
											<Icon name="minus" size="1rem" />
										</button>
										<span
											class="qty-value"
											data-testid="cart-qty-{line.product.slug}-{line.size.toLowerCase()}-value"
										>
											{line.quantity}
										</span>
										<button
											type="button"
											class="qty-btn"
											aria-label={t('cart.increaseQty')}
											disabled={line.quantity >= 99}
											data-testid="cart-increase-{line.product.slug}-{line.size.toLowerCase()}-btn"
											onclick={() =>
												cart.setQuantity(
													line.product.slug,
													line.size,
													line.quantity + 1,
													line.color
												)}
										>
											<Icon name="plus" size="1rem" />
										</button>
									</div>

									<PriceTag amountUsd={line.lineTotalUsd} size="md" />

									<button
										type="button"
										class="remove-btn"
										aria-label="{t('cart.remove')}: {line.product.name[
											settings.locale
										]} ({line.size})"
										data-testid="cart-remove-{line.product.slug}-{line.size.toLowerCase()}-btn"
										onclick={() => {
											cart.removeItem(line.product.slug, line.size, line.color);
											track('remove_from_cart', { sku: line.product.sku, size: line.size });
										}}
									>
										<Icon name="trash" size="1.1rem" />
									</button>
								</div>
							</div>
						{/each}
					</div>

					<div class="cart-summary glass-card">
						<div class="cart-summary__row">
							<span class="cart-summary__label">{t('cart.total')} ({cart.totalItems})</span>
							<PriceTag amountUsd={cart.subtotalUsd} size="lg" testId="cart-subtotal-value" />
						</div>
						<div class="cart-summary__actions">
							<Button href={localePath('/')} variant="secondary" data-testid="cart-continue-link">
								{t('cart.continueShopping')}
							</Button>
						</div>
					</div>
				</div>

				<CheckoutForm onSuccess={handleOrderSuccess} />
			</div>
		{:else}
			<div class="cart-empty glass-card" data-testid="cart-empty-message">
				<Icon name="shopping-cart" size="4rem" />
				<h2>{t('cart.empty')}</h2>
				<p>{t('cart.emptyHint')}</p>
				<Button href={localePath('/')} variant="primary" data-testid="cart-browse-link">
					{t('featured.browseCatalog')}
				</Button>
			</div>
		{/if}
	</div>
</section>

<style>
	.cart-hero {
		background: var(--store-hero);
		color: #ffffff;
		padding: var(--space-xl) 0;
		text-align: center;
	}

	.cart-hero__title {
		font-size: clamp(2rem, 5vw, 2.75rem);
		margin: 0 0 var(--space-sm);
	}

	.cart-hero__subtitle {
		font-size: 1.15rem;
		margin: 0;
	}

	.cart-section {
		min-height: 45dvh;
	}

	.cart-layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr);
		gap: var(--space-xl);
		align-items: start;
	}

	.cart-items-col {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		min-width: 0;
	}

	.cart-list {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.cart-item {
		padding: var(--space-lg);
		display: flex;
		align-items: center;
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.cart-item__thumb-link {
		flex-shrink: 0;
	}

	.cart-item__thumb {
		width: 84px;
		height: 84px;
		border-radius: var(--radius-md);
		object-fit: cover;
		display: block;
	}

	.cart-item__info {
		flex: 1;
		min-width: 160px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.cart-item__name {
		font-family: var(--font-accent);
		font-size: 1.15rem;
		font-weight: 800;
		color: var(--color-text);
		text-decoration: none;
	}

	.cart-item__meta {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		color: var(--color-text-muted);
		font-size: 0.92rem;
	}

	.cart-item__controls {
		display: flex;
		align-items: center;
		gap: var(--space-sm);
		flex-wrap: wrap;
	}

	.qty-picker {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		background: var(--color-bg-card);
		padding: 4px;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-field-border);
		transition: border-color var(--transition-fast);
	}

	.qty-picker:hover {
		border-color: var(--color-field-border-hover);
	}

	.qty-picker:focus-within {
		border-color: var(--color-primary);
	}

	.qty-btn,
	.remove-btn {
		width: 44px;
		height: 44px;
		border-radius: var(--radius-sm);
		border: none;
		background: var(--control-surface);
		color: var(--color-text);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition:
			background var(--transition-fast),
			color var(--transition-fast),
			transform var(--transition-fast),
			opacity var(--transition-fast);
	}

	.qty-btn:not(:disabled):hover,
	.remove-btn:hover {
		background: var(--control-surface-hover);
	}

	.qty-btn:not(:disabled):active,
	.remove-btn:active {
		transform: scale(0.92);
	}

	.qty-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.remove-btn:hover {
		color: var(--color-error);
	}

	.qty-value {
		min-width: 24px;
		text-align: center;
		font-weight: 800;
	}

	.cart-summary {
		padding: var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.cart-summary__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.cart-summary__label {
		font-size: 1.2rem;
		font-weight: 800;
	}

	.cart-summary__actions {
		display: flex;
		justify-content: flex-start;
		flex-wrap: wrap;
	}

	.cart-empty {
		text-align: center;
		padding: var(--space-4xl) var(--space-xl);
		max-width: 600px;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-md);
	}

	.cart-empty h2,
	.cart-empty p {
		margin: 0;
	}

	@media (max-width: 960px) {
		.cart-layout {
			grid-template-columns: 1fr;
		}
	}
</style>

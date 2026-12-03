<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import { track } from '#lib/services/analytics.ts';
	import { cart } from '#lib/services/cart.svelte.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath, withBase } from '#lib/utils/withBase.ts';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';
</script>

<PageMeta title="{t('nav.cart')} | {t('app.title')}" description={t('meta.cart.description')} />

<section class="cart-hero">
	<div class="container">
		<h1 class="cart-hero__title">{t('cart.title')}</h1>
		<p class="cart-hero__subtitle">{t('cart.subtitle')}</p>
	</div>
</section>

<section class="cart-section section">
	<div class="container container--narrow">
		{#if cart.lines.length > 0}
			<div class="cart-list" data-testid="cart-items-list">
				{#each cart.lines as line (line.product.slug + '-' + line.size)}
					<div
						class="cart-item glass-card"
						data-testid="cart-item-{line.product.slug}-{line.size.toLowerCase()}-row"
					>
						<a href={localePath(`/product/${line.product.slug}`)} class="cart-item__thumb-link">
							<img
								src={withBase(line.product.image)}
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
									onclick={() => cart.setQuantity(line.product.slug, line.size, line.quantity - 1)}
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
									data-testid="cart-increase-{line.product.slug}-{line.size.toLowerCase()}-btn"
									onclick={() => cart.setQuantity(line.product.slug, line.size, line.quantity + 1)}
								>
									<Icon name="plus" size="1rem" />
								</button>
							</div>

							<PriceTag amountUsd={line.lineTotalUsd} size="md" />

							<button
								type="button"
								class="remove-btn"
								aria-label="{t('cart.remove')}: {line.product.name[settings.locale]} ({line.size})"
								data-testid="cart-remove-{line.product.slug}-{line.size.toLowerCase()}-btn"
								onclick={() => {
									cart.removeItem(line.product.slug, line.size);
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
					<Button
						href={localePath('/catalog')}
						variant="secondary"
						data-testid="cart-continue-link"
					>
						{t('cart.continueShopping')}
					</Button>
					<Button
						href={localePath('/checkout')}
						variant="primary"
						size="lg"
						onclick={() => track('begin_checkout', { subtotal_usd: cart.subtotalUsd })}
						data-testid="cart-checkout-link"
					>
						<Icon name="shopping-bag" size="1.15rem" />
						<span>{t('cart.proceedCheckout')}</span>
					</Button>
				</div>
			</div>
		{:else}
			<div class="cart-empty glass-card" data-testid="cart-empty-message">
				<Icon name="shopping-cart" size="4rem" />
				<h2>{t('cart.empty')}</h2>
				<p>{t('cart.emptyHint')}</p>
				<Button href={localePath('/catalog')} variant="primary" data-testid="cart-browse-link">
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
		font-size: 2.75rem;
		margin-bottom: var(--space-sm);
	}

	.cart-hero__subtitle {
		font-size: 1.15rem;
		margin: 0;
	}

	.cart-section {
		min-height: 45dvh;
	}

	.cart-list {
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		margin-bottom: var(--space-xl);
	}

	.cart-item {
		padding: var(--space-lg);
		display: flex;
		align-items: center;
		gap: var(--space-lg);
		flex-wrap: wrap;
	}

	.cart-item__thumb-link {
		flex-shrink: 0;
	}

	.cart-item__thumb {
		width: 88px;
		height: 88px;
		border-radius: var(--radius-md);
		object-fit: cover;
		display: block;
	}

	.cart-item__info {
		flex: 1;
		min-width: 180px;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.cart-item__name {
		font-family: var(--font-accent);
		font-size: 1.2rem;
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
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.qty-picker {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		background: var(--color-bg-card);
		padding: 4px;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-field-border);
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
		padding: var(--space-xl);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.cart-summary__row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.cart-summary__label {
		font-size: 1.25rem;
		font-weight: 800;
	}

	.cart-summary__actions {
		display: flex;
		justify-content: flex-end;
		gap: var(--space-md);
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
</style>

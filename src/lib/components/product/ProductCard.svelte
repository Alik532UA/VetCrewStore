<script lang="ts">
	import type { ProductColor, ProductSummary } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath } from '#lib/utils/withBase.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';
	import ProductCardMedia from './ProductCardMedia.svelte';

	interface Props {
		product: ProductSummary;
		priority?: boolean;
		variant?: 'catalog' | 'showcase';
	}

	let { product, priority = false, variant = 'catalog' }: Props = $props();

	let activeColor = $derived<ProductColor>(product.defaultColor);

	const productName = $derived(product.name[settings.locale]);
	const productSubtitle = $derived(product.subtitle[settings.locale]);
	const productHref = $derived(`${localePath(`/product/${product.slug}`)}?color=${activeColor}`);
</script>

<article
	class="product-card"
	class:product-card--showcase={variant === 'showcase'}
	class:product-card--out={!product.inStock}
	id="card-{product.slug}"
	data-testid="product-card-{product.slug}-card"
>
	<ProductCardMedia
		{product}
		{productName}
		{productHref}
		{priority}
		showcase={variant === 'showcase'}
		onColorChange={(c) => (activeColor = c)}
	/>

	<div class="product-card__body">
		<div class="product-card__top">
			<span class="badge {product.category === 'tshirts' ? 'badge--primary' : 'badge--secondary'}">
				{t(`category.${product.category}`)}
			</span>
			<PriceTag
				amountUsd={product.priceUsd}
				size={variant === 'showcase' ? 'md' : 'sm'}
				testId="product-card-{product.slug}-price-value"
			/>
		</div>

		<h2 class="product-card__name">
			<a
				href={productHref}
				class="product-card__title-link"
				data-testid="product-card-{product.slug}-link"
			>
				{productName}
			</a>
		</h2>

		<p class="product-card__subtitle">{productSubtitle}</p>

		<div class="product-card__footer">
			<div class="product-card__sizes" aria-label={t('product.sizes')}>
				{#each product.sizes as size (size)}
					<span class="product-card__size-chip">{size}</span>
				{/each}
			</div>

			<a href={productHref} class="btn btn--primary btn--sm product-card__cta">
				{t('product.chooseSize')}
				<Icon name="arrow-right" size="1rem" />
			</a>
		</div>
	</div>
</article>

<style>
	.product-card {
		display: flex;
		flex-direction: column;
		background: var(--color-bg-card);
		border-radius: var(--radius-lg);
		overflow: hidden;
		box-shadow: var(--shadow-md);
		transition: all var(--transition-spring);
		position: relative;
		height: 100%;
	}
	.product-card:hover {
		transform: translateY(-8px) scale(1.02);
		box-shadow: var(--shadow-xl);
	}
	.product-card--out {
		opacity: 0.72;
	}

	.product-card__body {
		padding: var(--space-xl);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		flex-grow: 1;
	}
	.product-card__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-sm);
		flex-wrap: wrap;
	}
	.product-card__name {
		margin: 0;
		font-family: var(--font-accent);
		font-size: 1.45rem;
		font-weight: 800;
		letter-spacing: -0.02em;
	}
	.product-card__title-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--color-text);
		text-decoration: none;
	}
	.product-card__title-link:hover {
		color: var(--color-primary-on-surface);
	}
	.product-card__subtitle {
		margin: 0;
		font-size: 0.96rem;
		line-height: 1.5;
		color: var(--color-text-muted);
	}

	.product-card__footer {
		margin-top: auto;
		padding-top: var(--space-sm);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		flex-wrap: wrap;
	}
	.product-card__sizes {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}
	.product-card__size-chip {
		padding: 3px 8px;
		border-radius: var(--radius-sm);
		background: var(--color-bg-surface);
		color: var(--color-text-muted);
		font-size: 0.75rem;
		font-weight: 700;
	}
	.product-card__cta {
		min-height: 44px;
		gap: 6px;
	}
</style>

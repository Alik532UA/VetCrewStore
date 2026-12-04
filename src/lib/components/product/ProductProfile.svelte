<script lang="ts">
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { absoluteFromRoot } from '#lib/config.ts';
	import { formatUsd } from '#lib/data/currency.ts';
	import type { ClothingSize, ProductColor, ProductDetail } from '#lib/data/types.ts';
	import { toast } from '#lib/controllers/toast.svelte.ts';
	import { t, tFormat } from '#lib/i18n/index.ts';
	import { track } from '#lib/services/analytics.ts';
	import { cart } from '#lib/services/cart.svelte.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath, withBase } from '#lib/utils/withBase.ts';
	import { photoFallback } from '#lib/utils/imageFallback.ts';
	import Breadcrumbs from '#lib/components/Breadcrumbs.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';
	import PriceTag from '#lib/components/ui/PriceTag.svelte';
	import ProductActions from './ProductActions.svelte';
	import ProductDescription from './ProductDescription.svelte';
	import ProductFavoriteButton from './ProductFavoriteButton.svelte';
	import ProductSelectors from './ProductSelectors.svelte';
	import ProductSizeModal from './ProductSizeModal.svelte';
	import ProductSpecs from './ProductSpecs.svelte';

	let { product }: { product: ProductDetail } = $props();

	let imageFailed = $state(false);
	let selectedSize = $state<ClothingSize | null>(null);
	let selectedColor = $state<ProductColor>('white');
	let quantity = $state(1);
	let sizeModalOpen = $state(false);
	let pendingAction = $state<'cart' | 'buy' | null>(null);

	$effect(() => {
		const urlColor = browser ? page.url.searchParams.get('color') : null;
		const matchedColor = product.colors.find((c) => c.id === urlColor)?.id;
		selectedColor = matchedColor ?? product.defaultColor;
		selectedSize = null;
		quantity = 1;
		imageFailed = false;
	});

	const activeColor = $derived(
		product.colors.find((c) => c.id === selectedColor) ?? product.colors[0]
	);
	const productName = $derived(product.name[settings.locale]);
	const productSubtitle = $derived(product.subtitle[settings.locale]);
	const photo = $derived(absoluteFromRoot(activeColor.image));

	const jsonLd = $derived({
		'@context': 'https://schema.org',
		'@type': 'Product',
		name: productName,
		sku: product.sku,
		image: photo,
		description: product.description[settings.locale]?.[0] || product.description.en[0],
		brand: {
			'@type': 'Brand',
			name: 'Vet Crew'
		},
		offers: {
			'@type': 'Offer',
			price: String(product.priceUsd),
			priceCurrency: 'USD',
			availability: product.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
		}
	});

	const breadcrumbItems = $derived([{ label: productName }]);

	function handleAddToCart() {
		if (!selectedSize) {
			pendingAction = 'cart';
			sizeModalOpen = true;
			return;
		}
		if (!cart.addItem(product.slug, selectedSize, quantity, selectedColor)) return;
		track('add_to_cart', { sku: product.sku, size: selectedSize, quantity });
		toast.success(
			tFormat('cart.addedToast', {
				name: productName,
				size: selectedSize,
				qty: quantity
			}),
			3500
		);
	}

	function handleBuyNow() {
		if (!selectedSize) {
			pendingAction = 'buy';
			sizeModalOpen = true;
			return;
		}
		if (!cart.addItem(product.slug, selectedSize, quantity, selectedColor)) return;
		track('add_to_cart', { sku: product.sku, size: selectedSize, quantity });
		goto(localePath('/cart'));
	}
</script>

<PageMeta
	title="{productName} | {t('app.title')}"
	description="{productName} — {formatUsd(product.priceUsd)} USD. {productSubtitle}"
	ogTitle="{productName} — {formatUsd(product.priceUsd)} USD"
	ogDescription={productSubtitle}
	{jsonLd}
/>

<section class="detail-hero">
	<div class="container">
		<Breadcrumbs items={breadcrumbItems} />
	</div>
</section>

<section class="detail section">
	<div class="container">
		{#if !product.inStock}
			<div class="stock-status-banner">{t('product.outOfStock')}</div>
		{/if}

		<div class="detail__layout">
			<div class="detail__image-area">
				<div class="detail__image">
					{#if !imageFailed}
						<img
							src={withBase(activeColor.image)}
							alt={productName}
							class="detail__photo"
							style={product.imagePosition
								? `object-position: ${product.imagePosition}`
								: undefined}
							loading="eager"
							fetchpriority="high"
							decoding="sync"
							width="400"
							height="400"
							{@attach photoFallback(() => (imageFailed = true))}
						/>
					{/if}
					<div class="detail__fallback" style={imageFailed ? '' : 'display: none;'}>
						<Icon name="shirt" size="8rem" />
					</div>
				</div>

				<ProductActions
					{product}
					{selectedSize}
					onAddToCart={handleAddToCart}
					onBuyNow={handleBuyNow}
				/>
			</div>

			<div class="detail__info">
				<div class="detail__heading">
					<div class="detail__title-block">
						<h1 class="detail__name">{productName}</h1>
						<p class="detail__subtitle">{productSubtitle}</p>
					</div>
					<ProductFavoriteButton slug={product.slug} name={productName} />
				</div>

				<div class="detail__price-row" data-testid="product-price-section">
					<PriceTag amountUsd={product.priceUsd} size="lg" testId="product-detail-price-value" />
					<span class="detail__price-hint">{t('currency.hoverHint')}</span>
				</div>

				<ProductSelectors
					sizes={product.sizes}
					colors={product.colors}
					{selectedSize}
					{selectedColor}
					{quantity}
					onSizeChange={(s) => (selectedSize = s)}
					onColorChange={(c) => {
						selectedColor = c;
						imageFailed = false;
					}}
					onQuantityChange={(q) => (quantity = q)}
				/>

				<ProductSpecs {product} />

				<ProductDescription {product} />
			</div>
		</div>
	</div>
</section>

<ProductSizeModal
	open={sizeModalOpen}
	sizes={product.sizes}
	onClose={() => (sizeModalOpen = false)}
	onSelect={(size) => {
		selectedSize = size;
		sizeModalOpen = false;
		if (pendingAction === 'buy') handleBuyNow();
		else handleAddToCart();
	}}
/>

<style>
	.stock-status-banner {
		background: var(--color-error);
		color: #ffffff;
		padding: var(--space-md);
		border-radius: var(--radius-md);
		margin-bottom: var(--space-xl);
		text-align: center;
		font-weight: 700;
	}

	.detail-hero {
		background: var(--store-hero);
		padding: var(--space-xl) 0;
		color: #ffffff;
	}

	.detail__layout {
		display: grid;
		grid-template-columns: 400px minmax(0, 1fr);
		gap: var(--space-3xl);
		align-items: start;
	}

	.detail__image-area {
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
		position: sticky;
		top: 96px;
		min-width: 0;
	}

	.detail__image {
		position: relative;
		background: var(--color-bg-card);
		border-radius: var(--radius-lg);
		aspect-ratio: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: var(--shadow-lg);
		overflow: hidden;
	}

	.detail__photo {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.detail__fallback {
		color: var(--color-primary);
	}

	.detail__info {
		display: flex;
		flex-direction: column;
		gap: var(--space-xl);
		min-width: 0;
	}

	.detail__heading {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--space-md);
	}

	.detail__title-block {
		min-width: 0;
	}

	.detail__name {
		margin: 0 0 var(--space-xs);
		font-family: var(--font-accent);
		font-size: clamp(1.85rem, 4vw, 2.75rem);
		font-weight: 900;
		color: var(--color-text);
	}

	.detail__subtitle {
		margin: 0;
		font-size: 1.05rem;
		color: var(--color-text-muted);
	}

	.detail__price-row {
		display: flex;
		align-items: baseline;
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.detail__price-hint {
		font-size: 0.85rem;
		color: var(--color-text-muted);
	}

	@media (max-width: 768px) {
		.detail__layout {
			grid-template-columns: minmax(0, 1fr);
		}

		.detail__image-area {
			position: static;
		}
	}
</style>

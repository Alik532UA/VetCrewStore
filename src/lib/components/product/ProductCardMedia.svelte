<script lang="ts">
	import type { ProductSummary } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { queuedPhoto } from '#lib/services/imageQueue.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { flyToFavorites } from '#lib/utils/flyToFavorites.ts';
	import { withBase } from '#lib/utils/withBase.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		product: ProductSummary;
		productName: string;
		productHref: string;
		priority?: boolean;
		showcase?: boolean;
	}

	let { product, productName, productHref, priority = false, showcase = false }: Props = $props();

	let imageFailed = $state(false);
	let imageLoaded = $state(false);
	const photo = $derived(withBase(product.image));
	const isFav = $derived(settings.isFavorite(product.slug));
</script>

<div
	class="product-card__media {product.category === 'tshirts'
		? 'product-card__media--primary'
		: 'product-card__media--alt'}"
	class:product-card__media--showcase={showcase}
>
	<a href={productHref} class="product-card__image-link" tabindex="-1" aria-hidden="true">
		{#if !imageFailed}
			<img
				src={photo}
				alt="{t('a11y.productPhoto')} {productName}"
				class="product-card__photo"
				class:product-card__photo--loaded={imageLoaded}
				style={product.imagePosition ? `object-position: ${product.imagePosition}` : undefined}
				loading={priority ? 'eager' : 'lazy'}
				fetchpriority={priority ? 'high' : 'auto'}
				decoding={priority ? 'sync' : 'async'}
				width="400"
				height="400"
				{@attach queuedPhoto(photo, priority, {
					reveal: () => (imageLoaded = true),
					failed: () => (imageFailed = true)
				})}
			/>
		{/if}
		<div class="product-card__fallback" style={imageFailed ? '' : 'display: none;'}>
			<Icon name="shirt" size="4rem" />
		</div>
		<div class="product-card__overlay">
			<span class="product-card__view">
				{t('product.viewDetails')}
				<Icon name="arrow-right" size="1.05rem" />
			</span>
		</div>
	</a>

	{#if !product.inStock}
		<div class="product-card__badge">{t('product.outOfStock')}</div>
	{/if}

	<button
		type="button"
		class="product-card__fav control-shape"
		class:product-card__fav--active={isFav}
		aria-label="{t('a11y.toggleFavorite')} {productName}"
		aria-pressed={isFav}
		data-testid="product-card-{product.slug}-favorite-btn"
		onclick={(e) => {
			const adding = !isFav;
			settings.toggleFavorite(product.slug);
			if (adding) flyToFavorites(e.currentTarget);
		}}
	>
		<Icon
			name={isFav ? 'heart-filled' : 'heart'}
			size="1.25rem"
			class={isFav ? 'text-danger' : ''}
		/>
	</button>
</div>

<style>
	.product-card__media {
		position: relative;
		aspect-ratio: 4 / 3;
		background: var(--product-card-bg);
		overflow: hidden;
	}

	.product-card__media--showcase {
		aspect-ratio: 1 / 1;
	}

	.product-card__media--primary {
		background: linear-gradient(45deg, var(--product-card-bg), var(--color-bg-surface));
	}

	.product-card__media--alt {
		background: linear-gradient(45deg, var(--product-card-alt-bg), var(--color-bg-surface));
	}

	.product-card__image-link {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		text-decoration: none;
	}

	.product-card__photo {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition:
			transform 0.8s cubic-bezier(0.2, 1, 0.3, 1),
			opacity 1.2s ease-out;
	}

	:global([data-js]) .product-card__photo {
		opacity: 0;
	}

	:global([data-js]) .product-card__photo--loaded {
		opacity: 1;
	}

	:global(.product-card:hover) .product-card__photo {
		transform: scale(1.06);
	}

	.product-card__fallback {
		color: var(--color-primary);
	}

	.product-card__overlay {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			color-mix(in srgb, var(--color-primary) 78%, transparent),
			transparent 55%
		);
		opacity: 0;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		padding-bottom: var(--space-lg);
		transition: opacity var(--transition-normal);
		pointer-events: none;
	}

	:global(.product-card:hover) .product-card__overlay {
		opacity: 1;
	}

	.product-card__view {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: #ffffff;
		font-weight: 800;
		font-size: 0.95rem;
		font-family: var(--font-accent);
		padding: 8px 18px;
		background: rgba(0, 0, 0, 0.45);
		border-radius: var(--radius-full);
	}

	.product-card__badge {
		position: absolute;
		top: 14px;
		left: 14px;
		background: var(--color-error);
		color: #ffffff;
		padding: 6px 12px;
		border-radius: var(--radius-md);
		font-size: 0.8rem;
		font-weight: 800;
		text-transform: uppercase;
		z-index: 10;
	}

	.product-card__fav {
		position: absolute;
		top: 12px;
		right: 12px;
		width: 44px;
		height: 44px;
		background: var(--glass-bg);
		-webkit-backdrop-filter: blur(var(--glass-blur));
		backdrop-filter: blur(var(--glass-blur));
		color: var(--color-text);
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
		border: none;
		cursor: pointer;
		z-index: 20;
		transition: all var(--transition-spring);
	}

	.product-card__fav:hover,
	.product-card__fav--active {
		background: #ffffff;
		color: var(--color-error);
		transform: scale(1.12);
	}
</style>

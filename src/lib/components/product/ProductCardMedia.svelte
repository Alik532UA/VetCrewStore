<script lang="ts">
	import type { ProductColor, ProductSummary } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { queuedPhoto } from '#lib/services/imageQueue.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { flyToFavorites } from '#lib/utils/flyToFavorites.ts';
	import { withBase } from '#lib/utils/withBase.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import ProductColorBarrels from './ProductColorBarrels.svelte';

	interface Props {
		product: ProductSummary;
		productName: string;
		productHref: string;
		priority?: boolean;
		showcase?: boolean;
		onColorChange?: (color: ProductColor) => void;
	}

	let {
		product,
		productName,
		productHref,
		priority = false,
		showcase = false,
		onColorChange
	}: Props = $props();

	const AUTO_SWITCH_MS = 10500;
	const TICK_MS = 50;

	let imageFailed = $state(false);
	let imageLoaded = $state(false);
	let selectedColor = $state<ProductColor>('white');
	let prevColor = $state<ProductColor>('white');
	let isHovered = $state(false);
	let isLocked = $state(false);
	let progress = $state(0);
	let durationMultiplier = 1;

	function setActiveColor(next: ProductColor) {
		if (next === selectedColor) return;
		prevColor = selectedColor;
		selectedColor = next;
		onColorChange?.(next);
	}

	$effect(() => {
		selectedColor = product.defaultColor;
		prevColor = product.defaultColor;
		onColorChange?.(product.defaultColor);
		isLocked = false;
		progress = 0;
		durationMultiplier = 1;
	});

	$effect(() => {
		if (isHovered || isLocked || product.colors.length <= 1) return;
		const id = setInterval(() => {
			const step = TICK_MS / (AUTO_SWITCH_MS * durationMultiplier);
			const next = progress + step;
			if (next >= 1) {
				const currentIdx = product.colors.findIndex((c) => c.id === selectedColor);
				const nextIdx = (currentIdx + 1) % product.colors.length;
				setActiveColor(product.colors[nextIdx].id);
				progress = 0;
				durationMultiplier = 1;
			} else {
				progress = next;
			}
		}, TICK_MS);
		return () => clearInterval(id);
	});

	function handlePointerMove(e: MouseEvent & { currentTarget: HTMLElement }) {
		if (product.colors.length <= 1) return;
		const rect = e.currentTarget.getBoundingClientRect();
		if (rect.height <= 0) return;
		const ratio = Math.max(0, Math.min(0.999, (e.clientY - rect.top) / rect.height));
		const idx = Math.floor(ratio * product.colors.length);
		setActiveColor(product.colors[idx].id);
		progress = 0;
		durationMultiplier = 3;
	}

	const activeColor = $derived(
		product.colors.find((c) => c.id === selectedColor) ?? product.colors[0]
	);
	const isFav = $derived(settings.isFavorite(product.slug));
</script>

<div
	class="product-card__media {product.category === 'tshirts'
		? 'product-card__media--primary'
		: 'product-card__media--alt'}"
	class:product-card__media--showcase={showcase}
	role="region"
	aria-label={productName}
	onmouseenter={() => (isHovered = true)}
	onmouseleave={() => (isHovered = false)}
	onmousemove={handlePointerMove}
>
	<a href={productHref} class="product-card__image-link" tabindex="-1" aria-hidden="true">
		{#if !imageFailed}
			{#each product.colors as c (c.id)}
				{@const cPhoto = withBase(c.image)}
				<img
					src={cPhoto}
					alt="{t('a11y.productPhoto')} {productName} ({c.label[settings.locale]})"
					class="product-card__photo product-card__photo--layer"
					class:product-card__photo--loaded={imageLoaded}
					class:product-card__photo--prev={c.id === prevColor && c.id !== activeColor.id}
					class:product-card__photo--active={c.id === activeColor.id}
					style={product.imagePosition ? `object-position: ${product.imagePosition}` : undefined}
					loading={priority && c.id === product.defaultColor ? 'eager' : 'lazy'}
					fetchpriority={priority && c.id === product.defaultColor ? 'high' : 'auto'}
					decoding={priority && c.id === product.defaultColor ? 'sync' : 'async'}
					width="400"
					height="400"
					{@attach queuedPhoto(cPhoto, priority && c.id === product.defaultColor, {
						reveal: () => (imageLoaded = true),
						failed: () => (imageFailed = true)
					})}
				/>
			{/each}
		{/if}
		<div class="product-card__fallback" style={imageFailed ? '' : 'display: none;'}>
			<Icon name="shirt" size="4rem" />
		</div>
	</a>

	{#if !product.inStock}
		<div class="product-card__badge">{t('product.outOfStock')}</div>
	{/if}

	{#if product.colors.length > 1}
		<ProductColorBarrels
			slug={product.slug}
			colors={product.colors}
			{selectedColor}
			{isHovered}
			{isLocked}
			{progress}
			onSelect={(c) => {
				if (isLocked && selectedColor === c) {
					isLocked = false;
					progress = 0;
				} else {
					setActiveColor(c);
					isLocked = true;
					progress = 0;
				}
			}}
		/>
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
	.product-card__photo--layer {
		position: absolute;
		inset: 0;
		opacity: 0;
		z-index: 0;
		transition: transform var(--transition-slow);
	}
	:global([data-js]) .product-card__photo--layer.product-card__photo--loaded {
		opacity: 0;
	}
	:global([data-js])
		.product-card__photo--layer.product-card__photo--loaded.product-card__photo--prev,
	.product-card__photo--layer.product-card__photo--prev {
		opacity: 1;
		z-index: 1;
		transition: transform var(--transition-slow);
	}
	:global([data-js])
		.product-card__photo--layer.product-card__photo--loaded.product-card__photo--active,
	.product-card__photo--layer.product-card__photo--active {
		opacity: 1;
		z-index: 2;
		transition:
			opacity 0.65s ease,
			transform var(--transition-slow);
	}

	:global(.product-card:hover) .product-card__photo {
		transform: scale(1.06);
	}

	.product-card__fallback {
		color: var(--color-primary);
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

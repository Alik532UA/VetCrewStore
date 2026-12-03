<script lang="ts">
	import { flip } from 'svelte/animate';
	import { MediaQuery } from 'svelte/reactivity';
	import { t } from '#lib/i18n/index.ts';
	import { productService } from '#lib/services/products.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath } from '#lib/utils/withBase.ts';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import ProductCard from '#lib/components/product/ProductCard.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	const favoriteProducts = $derived(
		productService.allSummaries.filter((p) => settings.favorites.includes(p.slug))
	);

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const leaveDuration = $derived(reducedMotion.current ? 0 : 260);
	const settleDuration = $derived(reducedMotion.current ? 0 : 340);

	function leave(node: HTMLElement, { duration }: { duration: number }) {
		const { offsetLeft, offsetTop, offsetWidth, offsetHeight } = node;
		return {
			duration,
			css: (progress: number) => `
				position: absolute;
				left: ${offsetLeft}px;
				top: ${offsetTop}px;
				width: ${offsetWidth}px;
				height: ${offsetHeight}px;
				margin: 0;
				pointer-events: none;
				opacity: ${progress};
				transform: scale(${0.92 + 0.08 * progress});
			`
		};
	}
</script>

<PageMeta
	title="{t('nav.favorites')} | {t('app.title')}"
	description={t('meta.favorites.description')}
/>

<section class="favs-hero">
	<div class="container">
		<h1 class="favs-hero__title">{t('favs.title')}</h1>
		<p class="favs-hero__subtitle">{t('favs.subtitle')}</p>
	</div>
</section>

<section class="product-list section">
	<div class="container">
		{#if favoriteProducts.length > 0}
			<div class="grid grid--2 favs-grid" data-testid="favorites-list">
				{#each favoriteProducts as product (product.slug)}
					<div
						class="favs-grid__cell"
						out:leave={{ duration: leaveDuration }}
						animate:flip={{ duration: settleDuration }}
					>
						<ProductCard {product} />
					</div>
				{/each}
			</div>
		{:else}
			<div class="no-favorites" data-testid="no-favorites-message">
				<div class="no-results">
					<Icon name="heart" size="4rem" class="mb-lg" />
					<h2>{t('favs.empty')}</h2>
					<div class="no-favorites__actions">
						<Button
							href={localePath('/catalog')}
							variant="primary"
							data-testid="explore-catalog-link"
						>
							{t('featured.browseCatalog')}
						</Button>
					</div>
				</div>
			</div>
		{/if}
	</div>
</section>

<style>
	.favs-hero {
		background: var(--store-hero);
		color: #ffffff;
		padding: var(--space-xl) 0;
		text-align: center;
	}

	.favs-hero__title {
		font-size: 2.75rem;
		margin-bottom: var(--space-sm);
	}

	.favs-hero__subtitle {
		font-size: 1.15rem;
		margin: 0;
	}

	.favs-grid {
		position: relative;
		max-width: 1020px;
		margin: 0 auto;
	}

	.favs-grid__cell {
		display: flex;
	}

	.favs-grid__cell > :global(.product-card) {
		width: 100%;
	}

	.product-list {
		min-height: 40dvh;
		padding-top: var(--space-lg);
	}

	.no-favorites__actions {
		margin-top: var(--space-lg);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--space-md);
	}

	.no-favorites {
		text-align: center;
		padding: var(--space-4xl) var(--space-xl);
		background: var(--color-bg-card);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-sm);
		max-width: 600px;
		margin: 0 auto;
	}

	.no-results h2 {
		margin-bottom: var(--space-md);
	}

	:global(.mb-lg) {
		margin-bottom: var(--space-lg);
	}
</style>

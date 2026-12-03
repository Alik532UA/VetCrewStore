<script lang="ts">
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { absoluteLocale } from '#lib/config.ts';
	import type { ProductFilterState } from '#lib/data/types.ts';
	import { t, tFormat, tPlural } from '#lib/i18n/index.ts';
	import { productService } from '#lib/services/products.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { withBase } from '#lib/utils/withBase.ts';
	import FilterBar from '#lib/components/FilterBar.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import ProductCard from '#lib/components/product/ProductCard.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';

	// eslint-disable-next-line svelte/prefer-writable-derived
	let hydrated = $state(false);
	$effect(() => {
		hydrated = true;
	});

	const params = $derived(browser && hydrated ? page.url.searchParams : new URLSearchParams());

	const category = $derived(params.get('category') || '');
	const size = $derived(params.get('size') || '');
	const search = $derived(params.get('search') || '');

	const filteredProducts = $derived(productService.getFiltered({ category, size, search }));

	const itemList = $derived({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		name: t('catalog.title'),
		numberOfItems: filteredProducts.length,
		itemListElement: filteredProducts.map((product, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			name: product.name[settings.locale],
			url: absoluteLocale(`/product/${product.slug}`, settings.locale)
		}))
	});

	function handleFilterChange(filters: ProductFilterState) {
		const next = new SvelteURLSearchParams(page.url.search);
		if (filters.category) next.set('category', filters.category);
		else next.delete('category');
		if (filters.size) next.set('size', filters.size);
		else next.delete('size');
		if (filters.search) next.set('search', filters.search);
		else next.delete('search');

		const qs = next.toString();
		goto(withBase(qs ? `?${qs}` : page.url.pathname), {
			replace: true,
			reset: false
		});
	}
</script>

<PageMeta
	title={t('app.title.catalog')}
	description={tFormat('catalog.description', { count: productService.allSummaries.length })}
	jsonLd={itemList}
/>

<section class="list-hero">
	<div class="container">
		<h1 class="list-hero__title">{t('catalog.title')}</h1>
		<p class="list-hero__subtitle">{t('catalog.subtitle')}</p>
		<div class="list-hero__stats">
			<span class="stat-pill" data-testid="catalog-stats-count-badge">
				<span class="stat-pill__num">{filteredProducts.length}</span>
				<span>{tPlural('catalog.count', filteredProducts.length)}</span>
			</span>
		</div>
	</div>
</section>

<section class="catalog-section section">
	<div class="container">
		<FilterBar {category} {size} {search} onchange={handleFilterChange} />

		<div class="grid grid--2 catalog-grid" data-testid="catalog-list">
			{#each filteredProducts as product, i (product.slug)}
				<ProductCard {product} priority={i === 0} />
			{/each}
		</div>

		{#if filteredProducts.length === 0}
			<div class="no-results" data-testid="catalog-no-results-message">
				<p>{t('filter.noResults')}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	.list-hero {
		background: var(--store-hero);
		color: #ffffff;
		padding: var(--space-xl) 0;
		text-align: center;
	}

	.list-hero__title {
		font-size: 2.5rem;
		font-weight: 900;
		margin: var(--space-xs) 0 var(--space-sm);
	}

	.list-hero__subtitle {
		font-size: 1.1rem;
		margin: 0;
	}

	.list-hero__stats {
		display: flex;
		justify-content: center;
		margin-top: var(--space-md);
	}

	.stat-pill {
		display: inline-flex;
		align-items: center;
		gap: var(--space-xs);
		padding: 6px 16px;
		border-radius: var(--radius-full);
		font-size: 0.95rem;
		font-weight: 700;
		background: rgba(0, 0, 0, 0.22);
		color: #ffffff;
		border: 1px solid rgba(255, 255, 255, 0.35);
	}

	.stat-pill__num {
		font-size: 1.15rem;
		font-weight: 900;
		font-family: var(--font-accent);
	}

	.catalog-section {
		padding-top: var(--space-lg);
	}

	.catalog-grid {
		max-width: 1020px;
		margin: 0 auto;
	}

	.no-results {
		text-align: center;
		padding: var(--space-3xl);
		color: var(--color-text-muted);
		font-size: 1.15rem;
		background: var(--color-bg-card);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-sm);
	}
</style>

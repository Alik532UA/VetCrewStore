<script lang="ts">
	import { browser } from '$app/env';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { absoluteLocale } from '#lib/config.ts';
	import type { ProductFilterState } from '#lib/data/types.ts';
	import { t, tPlural } from '#lib/i18n/index.ts';
	import { HTML_LANG } from '#lib/i18n/locales.ts';
	import { productService } from '#lib/services/products.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { localePath } from '#lib/utils/withBase.ts';
	import FilterBar from '#lib/components/FilterBar.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import ProductCard from '#lib/components/product/ProductCard.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	const filters = $derived<ProductFilterState>(
		browser
			? {
					category: page.url.searchParams.get('category') ?? '',
					size: page.url.searchParams.get('size') ?? '',
					search: page.url.searchParams.get('q') ?? ''
				}
			: { category: '', size: '', search: '' }
	);

	const filteredProducts = $derived(productService.getFiltered(filters));
	const isCompactFilter = $derived(productService.allSummaries.length <= 4);

	function handleFilterChange(next: ProductFilterState) {
		const parts: string[] = [];
		if (next.category) parts.push(`category=${encodeURIComponent(next.category)}`);
		if (next.size) parts.push(`size=${encodeURIComponent(next.size)}`);
		if (next.search) parts.push(`q=${encodeURIComponent(next.search)}`);
		const query = parts.join('&');
		const target = query ? `${localePath('/')}?${query}` : localePath('/');
		goto(target, { replace: true, reset: false });
	}

	const storefrontJsonLd = $derived({
		'@context': 'https://schema.org',
		'@graph': [
			{
				'@type': 'WebSite',
				name: t('app.title'),
				url: absoluteLocale('/', settings.locale),
				inLanguage: HTML_LANG[settings.locale],
				description: t('meta.home.description')
			},
			{
				'@type': 'ItemList',
				numberOfItems: productService.allSummaries.length,
				itemListElement: productService.allSummaries.map((p, index) => ({
					'@type': 'ListItem',
					position: index + 1,
					url: absoluteLocale(`/product/${p.slug}`, settings.locale),
					name: p.name[settings.locale]
				}))
			}
		]
	});
</script>

<PageMeta
	title={t('app.title.full')}
	description={t('meta.home.description')}
	jsonLd={storefrontJsonLd}
/>

<section class="store-hero">
	<div class="container store-hero__inner">
		<span class="store-hero__badge">
			<Icon name="heart-filled" size="0.95rem" />
			{t('hero.badge')}
		</span>
		<h1 class="store-hero__title">{t('hero.title')}</h1>
		<p class="store-hero__subtitle">{t('hero.subtitle')}</p>
		<p class="store-hero__stats" data-testid="catalog-stats-count-badge">
			<strong>{filteredProducts.length}</strong>
			<span>{tPlural('catalog.count', filteredProducts.length)}</span>
		</p>
	</div>
</section>

<section class="showcase section">
	<div class="container">
		<FilterBar
			category={filters.category}
			size={filters.size}
			search={filters.search}
			compact={isCompactFilter}
			onchange={handleFilterChange}
		/>

		{#if filteredProducts.length > 0}
			<div class="grid grid--2 showcase__grid" data-testid="catalog-list">
				{#each filteredProducts as product, i (product.slug)}
					<ProductCard {product} variant="showcase" priority={i === 0} />
				{/each}
			</div>
		{:else}
			<div class="no-results glass-card" data-testid="catalog-no-results-message">
				<Icon name="shirt" size="3.5rem" />
				<p>{t('filter.noResults')}</p>
			</div>
		{/if}
	</div>
</section>

<style>
	.store-hero {
		background: var(--store-hero);
		color: #ffffff;
		padding: var(--space-2xl) 0;
		text-align: center;
	}

	.store-hero__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-md);
	}

	.store-hero__badge {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 6px 14px;
		border-radius: var(--radius-full);
		background: rgba(0, 0, 0, 0.22);
		font-size: 0.88rem;
		font-weight: 700;
	}

	.store-hero__title {
		margin: 0;
		font-family: var(--font-accent);
		font-size: clamp(2rem, 5vw, 3.25rem);
		font-weight: 900;
		line-height: 1.1;
	}

	.store-hero__subtitle {
		margin: 0;
		max-width: 58ch;
		font-size: 1.1rem;
		line-height: 1.5;
	}

	.store-hero__stats {
		display: inline-flex;
		align-items: baseline;
		gap: 6px;
		margin: 0;
		padding: 4px 14px;
		border-radius: var(--radius-full);
		background: rgba(0, 0, 0, 0.22);
		font-size: 0.95rem;
	}

	.showcase {
		padding-top: var(--space-2xl);
		min-height: 45dvh;
	}

	.showcase__grid {
		max-width: 960px;
		margin: 0 auto;
		gap: var(--space-xl);
	}

	.no-results {
		max-width: 520px;
		margin: 0 auto;
		padding: var(--space-3xl) var(--space-xl);
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-md);
	}

	.no-results p {
		margin: 0;
		font-size: 1.05rem;
		font-weight: 600;
	}
</style>

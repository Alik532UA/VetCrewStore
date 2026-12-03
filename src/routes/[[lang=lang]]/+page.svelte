<script lang="ts">
	import { absoluteLocale } from '#lib/config.ts';
	import { t, tFormat, type TranslationKey } from '#lib/i18n/index.ts';
	import { HTML_LANG } from '#lib/i18n/locales.ts';
	import { settings, type Locale } from '#lib/services/settings.svelte.ts';
	import { localePath, withBase } from '#lib/utils/withBase.ts';
	import PageMeta from '#lib/components/PageMeta.svelte';
	import ProductCard from '#lib/components/product/ProductCard.svelte';
	import Button from '#lib/components/ui/Button.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { data } = $props();

	const countries: {
		flag: string;
		nameKey: TranslationKey;
		locale: Locale;
		language: string;
		width: number;
		height: number;
	}[] = [
		{
			flag: 'uk',
			nameKey: 'country.ua',
			locale: 'uk',
			language: 'Українська',
			width: 3,
			height: 2
		},
		{ flag: 'de', nameKey: 'country.de', locale: 'de', language: 'Deutsch', width: 5, height: 3 },
		{ flag: 'at', nameKey: 'country.at', locale: 'de', language: 'Deutsch', width: 3, height: 2 },
		{ flag: 'nl', nameKey: 'country.nl', locale: 'nl', language: 'Nederlands', width: 3, height: 2 }
	];

	const website = $derived({
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: t('app.title'),
		url: absoluteLocale('/', settings.locale),
		inLanguage: HTML_LANG[settings.locale],
		description: t('meta.home.description')
	});
</script>

<PageMeta title={t('app.title.full')} description={t('meta.home.description')} jsonLd={website} />

<section class="store-hero">
	<div class="container store-hero__inner">
		<span class="store-hero__badge">
			<Icon name="heart-filled" size="0.95rem" />
			{t('hero.badge')}
		</span>
		<h1 class="store-hero__title">{t('hero.title')}</h1>
		<p class="store-hero__subtitle">{t('hero.subtitle')}</p>
	</div>
</section>

<section class="showcase section">
	<div class="container">
		<div class="grid grid--2 showcase__grid" data-testid="home-showcase-list">
			{#each data.products as product, i (product.slug)}
				<ProductCard {product} variant="showcase" priority={i === 0} />
			{/each}
		</div>

		<div class="showcase__footer">
			<Button
				href={localePath('/catalog')}
				variant="primary"
				size="lg"
				data-testid="featured-catalog-link"
			>
				<Icon name="shirt" size="1.2rem" />
				<span>{t('featured.browseCatalog')}</span>
			</Button>
			<Button
				href={localePath('/checkout')}
				variant="secondary"
				size="lg"
				data-testid="featured-checkout-link"
			>
				<Icon name="shopping-bag" size="1.2rem" />
				<span>{t('nav.checkout')}</span>
			</Button>
		</div>
	</div>
</section>

<section class="about section" id="about">
	<div class="container container--narrow">
		<div class="about__card glass-card">
			<h2 class="section__title">{t('about.title')}</h2>
			<p class="section__subtitle">{t('about.subtitle')}</p>

			<div class="about__content">
				<div class="about__text-item">
					<div class="about__text-icon"><Icon name="heart" size="1.2rem" /></div>
					<p>{t('about.p1')}</p>
				</div>
				<div class="about__text-item">
					<div class="about__text-icon"><Icon name="shirt" size="1.2rem" /></div>
					<p>{t('about.p2')}</p>
				</div>
				<div class="about__text-item">
					<div class="about__text-icon"><Icon name="paw" size="1.2rem" /></div>
					<p>{t('about.p3')}</p>
				</div>
				<div class="about__text-item">
					<div class="about__text-icon"><Icon name="globe" size="1.2rem" /></div>
					<p>{t('about.p4')}</p>
				</div>
			</div>
		</div>

		<div class="about__note glass-card">
			<div class="about__note-visual">
				<div class="about__flags">
					{#each countries as country (country.flag)}
						<a
							class="about__flag-wrapper"
							href={localePath('/', country.locale)}
							hreflang={country.locale}
							aria-label={tFormat('a11y.switchLanguage', { language: country.language })}
							onclick={() => settings.setLocale(country.locale)}
							data-sveltekit-reset="false"
							data-testid="about-flag-{country.flag}-link"
						>
							<img
								src={withBase(`/images/flags/${country.flag}.svg`)}
								alt={t(country.nameKey)}
								class="about__flag"
								width={country.width}
								height={country.height}
								loading="lazy"
								decoding="async"
							/>
						</a>
					{/each}
				</div>
			</div>
			<div class="about__note-content">
				<h3 class="about__note-title">
					<Icon name="package" size="1.2rem" />
					{t('about.note.title')}
				</h3>
				<p class="about__countries-main">{t('about.countries.text')}</p>
				<p class="about__note-text">{t('about.countries.expanding')}</p>
				<div class="about__thanks-wrapper">
					<span class="about__thanks-heart">
						<Icon name="heart-filled" size="1rem" class="text-danger" />
					</span>
					<p class="about__thanks"><strong>{t('about.thanks')}</strong></p>
				</div>
			</div>
		</div>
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

	.showcase {
		padding-top: var(--space-2xl);
	}

	.showcase__grid {
		max-width: 960px;
		margin: 0 auto;
		gap: var(--space-xl);
	}

	.showcase__footer {
		margin-top: var(--space-2xl);
		display: flex;
		justify-content: center;
		gap: var(--space-md);
		flex-wrap: wrap;
	}

	.about {
		position: relative;
		padding: var(--space-3xl) 0;
	}

	.about__card {
		position: relative;
		container-type: inline-size;
		padding: var(--space-3xl);
		margin-bottom: var(--space-xl);
	}

	.about .section__title {
		margin-top: 0;
		white-space: nowrap;
		max-width: 100%;
		display: block;
		width: fit-content;
		margin-left: auto;
		margin-right: auto;
		font-size: clamp(0.85rem, 5cqi, 2.3rem);
	}

	.about__content {
		display: grid;
		gap: var(--space-lg);
	}

	.about__text-item {
		display: flex;
		gap: var(--space-md);
		align-items: flex-start;
	}

	.about__text-icon {
		margin-top: 4px;
		color: var(--color-primary);
		flex-shrink: 0;
	}

	.about__text-item p {
		font-size: 1.06rem;
		line-height: 1.6;
		color: var(--color-text);
		margin: 0;
	}

	.about__note {
		display: flex;
		gap: var(--space-xl);
		padding: var(--space-xl);
		align-items: center;
	}

	.about__note-visual {
		flex-shrink: 0;
	}

	.about__flags {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px;
		width: 110px;
	}

	.about__flag-wrapper {
		display: block;
		overflow: hidden;
		border-radius: 4px;
		box-shadow: var(--shadow-sm);
		transition: transform var(--transition-fast);
	}

	.about__flag-wrapper:hover {
		transform: scale(1.1) rotate(5deg);
	}

	.about__flag {
		width: 100%;
		height: auto;
		display: block;
	}

	.about__note-content {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.about__note-title {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		color: var(--color-primary-on-surface);
		font-size: 1.1rem;
		margin: 0;
	}

	.about__countries-main {
		font-weight: 800;
		font-size: 1.15rem;
		color: var(--color-text);
		margin: 0;
	}

	.about__note-text {
		color: var(--color-text-muted);
		font-size: 0.95rem;
		margin: 0;
	}

	.about__thanks-wrapper {
		display: flex;
		align-items: center;
		gap: var(--space-xs);
		margin-top: var(--space-xs);
	}

	.about__thanks {
		color: var(--color-primary-on-surface);
		margin: 0;
	}

	@media (max-width: 768px) {
		.about__note {
			flex-direction: column;
			text-align: center;
		}

		.about__card {
			padding: var(--space-xl);
		}
	}

	@media (max-width: 400px) {
		.about__card {
			padding: var(--space-md);
		}
	}
</style>

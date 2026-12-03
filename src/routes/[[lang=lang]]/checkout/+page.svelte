<script lang="ts">
	import { t } from '#lib/i18n/index.ts';
	import CheckoutForm from '#lib/components/checkout/CheckoutForm.svelte';
	import PageMeta from '#lib/components/PageMeta.svelte';
</script>

<PageMeta
	title="{t('checkout.title')} | {t('app.title')}"
	description={t('meta.checkout.description')}
/>

<section class="checkout-hero">
	<div class="container">
		<h1 class="checkout-hero__title">{t('checkout.title')}</h1>
		<p class="checkout-hero__subtitle">{t('checkout.subtitle')}</p>
	</div>
</section>

<section class="checkout section">
	<div class="container">
		<CheckoutForm />
	</div>
</section>

<style>
	.checkout-hero {
		background: var(--store-hero);
		color: #ffffff;
		padding: var(--space-2xl) 0;
		text-align: center;
	}

	.checkout-hero__title {
		font-size: clamp(2rem, 6vw, 3.2rem);
		font-weight: 900;
		margin: 0 0 var(--space-sm);
		font-family: var(--font-accent);
	}

	.checkout-hero__subtitle {
		font-size: 1.15rem;
		max-width: min(100%, 62ch);
		margin: 0 auto;
	}

	.checkout {
		padding-bottom: var(--space-4xl);
	}
</style>

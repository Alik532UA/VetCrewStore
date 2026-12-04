<script lang="ts">
	import type { ProductDetail } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';

	let { product }: { product: ProductDetail } = $props();
</script>

<div class="detail__copy glass-card">
	<h2>{t('product.aboutItem')}</h2>
	{#each product.description[settings.locale] as paragraph, i (i)}
		<p>{paragraph}</p>
	{/each}

	<h3>{t('product.careTitle')}</h3>
	<ul>
		{#each product.care[settings.locale] as line, i (i)}
			<li>{line}</li>
		{/each}
	</ul>
</div>

<style>
	.detail__copy {
		padding: var(--space-xl);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
	}

	.detail__copy h2,
	.detail__copy h3 {
		margin: 0;
		font-family: var(--font-accent);
	}

	.detail__copy p,
	.detail__copy ul {
		margin: 0;
		line-height: 1.65;
		color: var(--color-text);
	}

	.detail__copy ul {
		padding-left: 1.2rem;
	}
</style>

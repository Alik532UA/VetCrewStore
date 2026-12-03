<script lang="ts">
	import type { ProductSummary } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { product }: { product: ProductSummary } = $props();
</script>

<div class="detail__specs">
	<div class="detail__spec">
		<span class="detail__spec-label">{t('product.spec.category')}</span>
		<span class="detail__spec-value">
			<Icon name="tag" size="1rem" />
			{t(`category.${product.category}`)}
		</span>
	</div>
	<div class="detail__spec">
		<span class="detail__spec-label">{t('product.spec.material')}</span>
		<span class="detail__spec-value">
			<Icon name="layers" size="1rem" />
			{product.material[settings.locale]}
		</span>
	</div>
	<div class="detail__spec">
		<span class="detail__spec-label">{t('product.spec.fit')}</span>
		<span class="detail__spec-value">
			<Icon name="size" size="1rem" />
			{product.fit[settings.locale]}
		</span>
	</div>
	<div class="detail__spec">
		<span class="detail__spec-label">{t('product.spec.color')}</span>
		<span class="detail__spec-value">
			<Icon name="color" size="1rem" />
			{product.color[settings.locale]}
		</span>
	</div>
	<div class="detail__spec">
		<span class="detail__spec-label">{t('product.spec.sku')}</span>
		<span class="detail__spec-value">
			<Icon name="package" size="1rem" />
			{product.sku}
		</span>
	</div>
</div>

<style>
	.detail__specs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(180px, 100%), 1fr));
		gap: var(--space-md);
	}

	.detail__spec {
		background: var(--color-bg-warm);
		border-radius: var(--radius-md);
		padding: var(--space-md);
		display: flex;
		flex-direction: column;
		gap: 4px;
		box-shadow: var(--shadow-sm);
	}

	.detail__spec-label {
		font-size: 0.78rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-text-light);
	}

	.detail__spec-value {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 0.98rem;
		font-weight: 600;
		color: var(--color-text);
	}
</style>

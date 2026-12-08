<script lang="ts">
	import type { ClothingSize, ProductColor, ProductColorVariant } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		sizes: readonly ClothingSize[];
		colors: readonly ProductColorVariant[];
		selectedSize: ClothingSize | null;
		selectedColor: ProductColor;
		quantity: number;
		onSizeChange: (size: ClothingSize) => void;
		onColorChange: (color: ProductColor) => void;
		onQuantityChange: (quantity: number) => void;
	}

	let {
		sizes,
		colors,
		selectedSize,
		selectedColor,
		quantity,
		onSizeChange,
		onColorChange,
		onQuantityChange
	}: Props = $props();

	const activeColorLabel = $derived(
		(colors.find((c) => c.id === selectedColor) ?? colors[0])?.label[settings.locale] ?? ''
	);
</script>

<div class="detail__selectors glass-card">
	<div class="selector-group">
		<span class="selector-label">{t('product.spec.color')}: {activeColorLabel}</span>
		<div class="color-grid" role="radiogroup" aria-label={t('product.spec.color')}>
			{#each colors as c (c.id)}
				<button
					type="button"
					class="color-btn"
					class:color-btn--active={selectedColor === c.id}
					role="radio"
					aria-checked={selectedColor === c.id}
					aria-label={c.label[settings.locale]}
					title={c.label[settings.locale]}
					data-testid="product-color-{c.id}-btn"
					onclick={() => onColorChange(c.id)}
				>
					<span class="color-btn__dot" style="background-color: {c.hex};"></span>
				</button>
			{/each}
		</div>
	</div>

	<div class="selector-group">
		<span class="selector-label">{t('product.selectSize')}</span>
		<div class="size-grid" role="radiogroup" aria-label={t('product.selectSize')}>
			{#each sizes as size (size)}
				<button
					type="button"
					class="size-btn"
					class:size-btn--active={selectedSize === size}
					role="radio"
					aria-checked={selectedSize === size}
					data-testid="product-size-{size.toLowerCase()}-btn"
					onclick={() => onSizeChange(size)}
				>
					{size}
				</button>
			{/each}
		</div>
	</div>

	<div class="selector-group">
		<span class="selector-label">{t('product.quantity')}</span>
		<div class="qty-picker">
			<button
				type="button"
				class="qty-btn"
				aria-label={t('cart.decreaseQty')}
				disabled={quantity <= 1}
				data-testid="product-qty-decrease-btn"
				onclick={() => onQuantityChange(Math.max(1, quantity - 1))}
			>
				<Icon name="minus" size="1rem" />
			</button>
			<span class="qty-value" data-testid="product-qty-value">{quantity}</span>
			<button
				type="button"
				class="qty-btn"
				aria-label={t('cart.increaseQty')}
				disabled={quantity >= 20}
				data-testid="product-qty-increase-btn"
				onclick={() => onQuantityChange(Math.min(20, quantity + 1))}
			>
				<Icon name="plus" size="1rem" />
			</button>
		</div>
	</div>
</div>

<style>
	.detail__selectors {
		padding: var(--space-lg);
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xl);
		align-items: center;
		justify-content: space-between;
	}

	.selector-group {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.selector-label {
		font-size: 0.82rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		color: var(--color-text-muted);
	}

	.color-grid {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
	}

	.color-btn {
		width: 44px;
		height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--radius-full);
		background: transparent;
		cursor: pointer;
	}

	.color-btn__dot {
		width: 28px;
		height: 28px;
		border-radius: var(--radius-full);
		border: 2px solid color-mix(in srgb, var(--color-text) 24%, transparent);
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.14);
		transition:
			transform var(--transition-fast),
			box-shadow var(--transition-fast);
	}

	.color-btn:hover .color-btn__dot {
		transform: scale(1.1);
	}

	.color-btn:active .color-btn__dot {
		transform: scale(0.92);
	}

	.color-btn--active .color-btn__dot {
		border-color: var(--color-primary);
		box-shadow: 0 0 0 2px var(--color-primary);
		transform: scale(1.08);
	}

	.size-grid {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xs);
	}

	.size-btn {
		min-width: 46px;
		min-height: 44px;
		padding: 0 12px;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-field-border);
		background: var(--color-bg-card);
		color: var(--color-text);
		font-weight: 700;
		cursor: pointer;
		transition: all var(--transition-fast);
	}

	.size-btn:hover {
		border-color: var(--color-field-border-hover);
		background: var(--control-surface);
	}

	.size-btn:active {
		transform: scale(0.95);
	}

	.size-btn--active {
		background: var(--color-primary);
		color: var(--color-text-on-accent);
		border-color: var(--color-primary);
	}

	.qty-picker {
		display: inline-flex;
		align-items: center;
		gap: var(--space-sm);
		background: var(--color-bg-card);
		padding: 4px;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-field-border);
		transition: border-color var(--transition-fast);
	}

	.qty-picker:hover {
		border-color: var(--color-field-border-hover);
	}

	.qty-picker:focus-within {
		border-color: var(--color-primary);
	}

	.qty-btn {
		width: 44px;
		height: 44px;
		border: none;
		border-radius: var(--radius-sm);
		background: var(--control-surface);
		color: var(--color-text);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition:
			background var(--transition-fast),
			color var(--transition-fast),
			transform var(--transition-fast),
			opacity var(--transition-fast);
	}

	.qty-btn:not(:disabled):hover {
		background: var(--control-surface-hover);
	}

	.qty-btn:not(:disabled):active {
		transform: scale(0.92);
	}

	.qty-btn:disabled {
		opacity: 0.45;
		cursor: not-allowed;
	}

	.qty-value {
		min-width: 28px;
		text-align: center;
		font-weight: 800;
	}
</style>

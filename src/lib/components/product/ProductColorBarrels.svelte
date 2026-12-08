<script lang="ts">
	import type { ProductColor, ProductColorVariant } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';

	interface Props {
		slug: string;
		colors: readonly ProductColorVariant[];
		selectedColor: ProductColor;
		isHovered: boolean;
		isLocked: boolean;
		progress: number;
		onSelect: (color: ProductColor) => void;
	}

	let { slug, colors, selectedColor, isHovered, isLocked, progress, onSelect }: Props = $props();
</script>

<div class="product-card__barrels" role="radiogroup" aria-label={t('product.spec.color')}>
	{#each colors as c (c.id)}
		{@const active = selectedColor === c.id}
		{@const fillPct = isLocked
			? active
				? 0
				: 100
			: active
				? isHovered
					? 0
					: Math.round(progress * 100)
				: 0}
		<button
			type="button"
			class="product-card__barrel"
			class:product-card__barrel--active={active && !isLocked}
			class:product-card__barrel--pinned={active && isLocked}
			role="radio"
			aria-checked={active}
			aria-label={c.label[settings.locale]}
			title={c.label[settings.locale]}
			data-testid="product-card-{slug}-color-{c.id}-btn"
			onclick={(e) => {
				e.preventDefault();
				e.stopPropagation();
				onSelect(c.id);
			}}
		>
			<span class="product-card__barrel-pill" style="--barrel-color: {c.hex};">
				<span class="product-card__barrel-fill" style="height: {fillPct}%;"></span>
			</span>
		</button>
	{/each}
</div>

<style>
	.product-card__barrels {
		position: absolute;
		left: 0;
		top: 2.5%;
		bottom: 2.5%;
		z-index: 4;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 8px;
	}
	.product-card__barrel {
		flex: 1;
		width: 44px;
		min-height: 44px;
		display: flex;
		align-items: center;
		justify-content: flex-start;
		padding-left: 0;
		background: transparent;
		cursor: pointer;
	}
	.product-card__barrel-pill {
		width: 18px;
		height: 100%;
		border-radius: var(--radius-full);
		background: var(--barrel-color);
		border: 2px solid rgba(255, 255, 255, 0.92);
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
		overflow: hidden;
		display: flex;
		align-items: flex-start;
		transform: translateX(-50%);
		transition:
			width var(--transition-fast),
			transform var(--transition-fast);
	}
	.product-card__barrel:hover .product-card__barrel-pill {
		transform: translateX(-50%) scale(1.06);
	}
	.product-card__barrel:active .product-card__barrel-pill {
		transform: translateX(-50%) scale(0.94);
	}
	.product-card__barrel--active .product-card__barrel-pill {
		width: 24px;
		border-color: #ffffff;
	}
	.product-card__barrel--pinned .product-card__barrel-pill {
		width: 30px;
		border-color: #ffffff;
	}
	.product-card__barrel-fill {
		width: 100%;
		background: rgba(15, 23, 42, 0.24);
		border-radius: var(--radius-full);
		transition: height 50ms linear;
	}
</style>

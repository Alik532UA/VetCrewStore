<script lang="ts">
	import { formatEquivalents } from '#lib/data/currency.ts';
	import { t } from '#lib/i18n/index.ts';

	interface Props {
		/** Base price in USD. */
		amountUsd: number;
		size?: 'sm' | 'md' | 'lg';
		/** Set false when placed inside an anchor/link to avoid nested interactive controls. */
		interactive?: boolean;
		testId?: string;
	}

	let { amountUsd, size = 'md', interactive = true, testId }: Props = $props();

	const eq = $derived(formatEquivalents(amountUsd));
	let pinned = $state(false);
</script>

{#if interactive}
	<span
		class="price-tag price-tag--{size}"
		class:price-tag--open={pinned}
		tabindex="0"
		role="button"
		aria-expanded={pinned}
		aria-label="{eq.usd} USD ({t('currency.approx')}: {eq.combined})"
		title="{t('currency.approx')}: {eq.combined}"
		data-testid={testId}
		onclick={(e) => {
			e.stopPropagation();
			pinned = !pinned;
		}}
		onkeydown={(e) => {
			if (e.key === 'Enter' || e.key === ' ') {
				e.preventDefault();
				e.stopPropagation();
				pinned = !pinned;
			} else if (e.key === 'Escape') {
				pinned = false;
			}
		}}
		onblur={() => (pinned = false)}
	>
		<span class="price-tag__usd">{eq.usd}</span>
		<span class="price-tag__currency">USD</span>
		<span class="price-tag__tooltip" aria-hidden={!pinned}>
			<span class="price-tag__tooltip-label">{t('currency.approx')}</span>
			<span class="price-tag__tooltip-values">{eq.eur} &middot; {eq.uah}</span>
		</span>
	</span>
{:else}
	<span
		class="price-tag price-tag--{size}"
		aria-label="{eq.usd} USD ({t('currency.approx')}: {eq.combined})"
		title="{t('currency.approx')}: {eq.combined}"
		data-testid={testId}
	>
		<span class="price-tag__usd">{eq.usd}</span>
		<span class="price-tag__currency">USD</span>
		<span class="price-tag__tooltip">
			<span class="price-tag__tooltip-label">{t('currency.approx')}</span>
			<span class="price-tag__tooltip-values">{eq.eur} &middot; {eq.uah}</span>
		</span>
	</span>
{/if}

<style>
	.price-tag {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 4px;
		font-family: var(--font-accent);
		font-weight: 900;
		color: var(--color-primary-on-surface);
		cursor: help;
		text-decoration: underline dashed
			color-mix(in srgb, var(--color-primary-on-surface) 45%, transparent);
		text-underline-offset: 4px;
		line-height: 1.1;
	}

	.price-tag[role='button'] {
		min-width: 44px;
		min-height: 44px;
		padding: 0 6px;
	}

	.price-tag--sm {
		font-size: 1rem;
	}

	.price-tag--md {
		font-size: 1.35rem;
	}

	.price-tag--lg {
		font-size: 2rem;
	}

	.price-tag__currency {
		font-size: 0.62em;
		font-weight: 700;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}

	.price-tag__tooltip {
		position: absolute;
		left: 50%;
		bottom: calc(100% + 8px);
		transform: translateX(-50%) translateY(4px);
		padding: 6px 12px;
		border-radius: var(--radius-md);
		background: var(--color-bg-card);
		color: var(--color-text);
		border: 1px solid var(--color-field-border);
		box-shadow: var(--shadow-lg);
		white-space: nowrap;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
		font-size: 0.78rem;
		font-weight: 600;
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
		z-index: 30;
		transition:
			opacity var(--transition-fast),
			transform var(--transition-fast),
			visibility var(--transition-fast);
	}

	.price-tag__tooltip-label {
		font-size: 0.68rem;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}

	.price-tag__tooltip-values {
		font-weight: 800;
		color: var(--color-text);
	}

	.price-tag:hover .price-tag__tooltip,
	.price-tag:focus-visible .price-tag__tooltip,
	.price-tag--open .price-tag__tooltip {
		opacity: 1;
		visibility: visible;
		transform: translateX(-50%) translateY(0);
	}

	@media (prefers-reduced-motion: reduce) {
		.price-tag__tooltip {
			transition: none;
		}
	}
</style>

<script lang="ts">
	import { CLOTHING_SIZES, PRODUCT_CATEGORIES, type ProductFilterState } from '#lib/data/types.ts';
	import { t } from '#lib/i18n/index.ts';
	import Icon from '#lib/components/ui/Icon.svelte';

	interface Props {
		category: string;
		size: string;
		search: string;
		compact?: boolean;
		onchange: (filters: ProductFilterState) => void;
	}

	let { category, size, search, compact = false, onchange }: Props = $props();

	let localSearch = $derived(search);
	let debounceTimer: ReturnType<typeof setTimeout> | undefined;

	function update(field: keyof ProductFilterState, value: string) {
		if (field === 'search') {
			localSearch = value;
			clearTimeout(debounceTimer);
			debounceTimer = setTimeout(() => {
				onchange({ category, size, search: value });
			}, 300);
		} else {
			onchange({ category, size, search: localSearch, [field]: value });
		}
	}
</script>

<div class="filter-bar" class:filter-bar--compact={compact}>
	{#if !compact}
		<div class="filter-bar__search">
			<input
				type="text"
				placeholder={t('filter.search')}
				aria-label={t('filter.search')}
				value={localSearch}
				oninput={(e) => update('search', e.currentTarget.value)}
				class="filter-input"
				data-testid="filter-search-input"
			/>
		</div>
	{/if}

	<div class="filter-bar__selects">
		<div class="filter-group" role="group" aria-label={t('filter.category')}>
			{#if !compact}
				<span class="filter-label" aria-hidden="true">{t('filter.category')}</span>
			{/if}
			<div class="filter-toggle-group">
				<button
					type="button"
					class="filter-toggle"
					class:filter-toggle--active={category === ''}
					onclick={() => update('category', '')}
					aria-pressed={category === ''}
					data-testid="filter-category-all-btn"
				>
					{t('filter.all')}
				</button>
				{#each PRODUCT_CATEGORIES as cat (cat)}
					<button
						type="button"
						class="filter-toggle"
						class:filter-toggle--active={category === cat}
						onclick={() => update('category', cat)}
						aria-pressed={category === cat}
						data-testid="filter-category-{cat}-btn"
					>
						<Icon name="shirt" size="0.9rem" />
						{t(`category.${cat}`)}
					</button>
				{/each}
			</div>
		</div>

		{#if !compact}
			<div class="filter-group" role="group" aria-label={t('filter.size')}>
				<span class="filter-label" aria-hidden="true">{t('filter.size')}</span>
				<div class="filter-toggle-group">
					<button
						type="button"
						class="filter-toggle"
						class:filter-toggle--active={size === ''}
						onclick={() => update('size', '')}
						aria-pressed={size === ''}
						data-testid="filter-size-all-btn"
					>
						{t('filter.all')}
					</button>
					{#each CLOTHING_SIZES as s (s)}
						<button
							type="button"
							class="filter-toggle"
							class:filter-toggle--active={size === s}
							onclick={() => update('size', s)}
							aria-pressed={size === s}
							data-testid="filter-size-{s.toLowerCase()}-btn"
						>
							{s}
						</button>
					{/each}
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.filter-bar {
		background: var(--color-bg-card);
		padding: var(--space-lg);
		border-radius: var(--radius-lg);
		box-shadow: var(--shadow-md);
		margin-bottom: var(--space-2xl);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.filter-bar--compact {
		width: fit-content;
		max-width: 100%;
		margin: 0 auto var(--space-2xl);
		padding: var(--space-sm) var(--space-md);
		border-radius: var(--radius-full);
	}

	.filter-bar--compact .filter-group {
		min-width: 0;
		flex: none;
	}

	.filter-bar--compact .filter-toggle-group {
		justify-content: center;
	}

	.filter-bar--compact .filter-toggle {
		border-radius: var(--radius-full);
	}

	.filter-bar__search {
		width: 100%;
	}

	.filter-input {
		width: 100%;
		padding: 12px 16px;
		border-radius: var(--radius-md);
		border: none;
		background: var(--control-surface);
		color: var(--color-text);
		font-family: inherit;
		font-size: 1rem;
		transition: all var(--transition-fast);
		box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.05);
	}

	.filter-input:focus {
		background: var(--color-bg-surface);
		box-shadow: 0 0 0 3px var(--color-primary-light);
	}

	.filter-bar__selects {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-xl);
	}

	.filter-group {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
		flex: 1;
		min-width: 220px;
	}

	.filter-label {
		font-size: 0.85rem;
		font-weight: 700;
		color: var(--color-text);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-family: var(--font-accent);
		opacity: 0.85;
	}

	.filter-toggle-group {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.filter-toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		min-width: 44px;
		min-height: 44px;
		padding: 8px 14px;
		border-radius: var(--radius-sm);
		border: none;
		background: var(--control-surface);
		color: var(--color-text);
		font-family: inherit;
		font-size: 0.9rem;
		cursor: pointer;
		transition: all var(--transition-fast);
		font-weight: 600;
		box-shadow: var(--shadow-sm);
	}

	.filter-toggle:hover {
		background: var(--color-bg-surface);
	}

	.filter-toggle:active {
		transform: scale(0.96);
	}

	.filter-toggle--active {
		background: var(--color-primary);
		color: var(--color-text-on-accent);
		box-shadow: 0 4px 12px color-mix(in srgb, var(--color-primary) 30%, transparent);
	}

	@media (max-width: 600px) {
		.filter-bar--compact {
			border-radius: var(--radius-lg);
		}

		.filter-bar__selects {
			flex-direction: column;
			gap: var(--space-md);
		}
	}
</style>

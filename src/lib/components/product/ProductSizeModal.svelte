<script lang="ts">
	import type { ClothingSize } from '#lib/data/types.ts';
	import { getQrStrings } from '#lib/data/qrStrings.ts';
	import { t } from '#lib/i18n/index.ts';
	import Icon from '#lib/components/ui/Icon.svelte';
	import { settings } from '#lib/services/settings.svelte.ts';

	interface Props {
		open: boolean;
		sizes: readonly ClothingSize[];
		onClose: () => void;
		onSelect: (size: ClothingSize) => void;
	}

	let { open, sizes, onClose, onSelect }: Props = $props();
</script>

{#if open}
	<div
		class="size-modal-backdrop"
		role="dialog"
		aria-modal="true"
		aria-label={t('product.selectSize')}
		tabindex="-1"
		data-testid="size-prompt-modal"
		onclick={(event) => {
			if (event.target === event.currentTarget) onClose();
		}}
		onkeydown={(event) => {
			if (event.key === 'Escape') onClose();
		}}
	>
		<div class="size-modal glass-card">
			<div class="size-modal__head">
				<h2 class="size-modal__title">{t('product.selectSize')}</h2>
				<button
					type="button"
					class="size-modal__close"
					aria-label={getQrStrings(settings.locale).close}
					data-testid="size-prompt-close-btn"
					onclick={onClose}
				>
					<Icon name="close" size="1.1rem" />
				</button>
			</div>
			<div class="size-modal__grid">
				{#each sizes as size (size)}
					<button
						type="button"
						class="size-modal__btn"
						data-testid="size-prompt-{size.toLowerCase()}-btn"
						onclick={() => onSelect(size)}
					>
						{size}
					</button>
				{/each}
			</div>
		</div>
	</div>
{/if}

<style>
	.size-modal-backdrop {
		position: fixed;
		inset: 0;
		z-index: 60;
		background: rgba(15, 23, 42, 0.55);
		backdrop-filter: blur(4px);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--space-md);
	}

	.size-modal {
		width: 100%;
		max-width: 360px;
		padding: var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-md);
		background: var(--color-bg-card);
	}

	.size-modal__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.size-modal__title {
		font-size: 1.1rem;
		font-weight: 800;
	}

	.size-modal__close {
		width: 44px;
		height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--radius-full);
		background: transparent;
		color: var(--color-text);
		cursor: pointer;
		transition:
			background var(--transition-fast),
			transform var(--transition-fast);
	}

	.size-modal__close:hover {
		background: var(--control-surface);
	}

	.size-modal__close:active {
		transform: scale(0.92);
	}

	.size-modal__grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-sm);
	}

	.size-modal__btn {
		min-height: 44px;
		border-radius: var(--radius-md);
		border: 1.5px solid var(--color-border);
		background: var(--control-surface);
		color: var(--color-text);
		font-weight: 700;
		cursor: pointer;
		transition:
			background var(--transition-fast),
			border-color var(--transition-fast),
			transform var(--transition-fast);
	}

	.size-modal__btn:hover {
		background: var(--color-primary);
		border-color: var(--color-primary);
		color: var(--color-text-on-accent);
	}

	.size-modal__btn:active {
		transform: scale(0.95);
	}
</style>

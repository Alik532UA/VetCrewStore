<script lang="ts">
	import Icon from '#lib/components/ui/Icon.svelte';
	import { t } from '#lib/i18n/index.ts';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { flyToFavorites } from '#lib/utils/flyToFavorites.ts';

	interface Props {
		slug: string;
		name: string;
	}

	let { slug, name }: Props = $props();

	const active = $derived(settings.isFavorite(slug));
</script>

<button
	type="button"
	class="detail__fav control-shape"
	class:detail__fav--active={active}
	aria-label="{t('a11y.toggleFavorite')} {name}"
	aria-pressed={active}
	data-testid="detail-favorite-btn"
	onclick={(e) => {
		const adding = !active;
		settings.toggleFavorite(slug);
		if (adding) flyToFavorites(e.currentTarget);
	}}
>
	<Icon name={active ? 'heart-filled' : 'heart'} size="1.5rem" />
</button>

<style>
	.detail__fav {
		width: 48px;
		height: 48px;
		flex-shrink: 0;
		border: 1px solid var(--color-border);
		background: var(--color-bg-card);
		color: var(--color-text-muted);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		box-shadow: var(--shadow-sm);
		transition: all var(--transition-spring);
	}

	.detail__fav:hover {
		transform: scale(1.1);
		color: var(--color-error);
	}

	.detail__fav--active {
		color: var(--color-error);
	}
</style>

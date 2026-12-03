<script lang="ts">
	import { withBase } from '#lib/utils/withBase.ts';
	import { handleEmailClick } from '#lib/utils/emailAction.ts';
	import { standMode } from '#lib/services/standMode.svelte.ts';
	import { ORGANIZATIONS, SOCIAL_NAMES } from '#lib/data/organizations.ts';

	/**
	 * Organization mark paired with its visible social and contact links.
	 *
	 * Shared between the footer and the mobile menu so both render the same links,
	 * email copy/toast handling, and accessible labels without duplicating markup.
	 */
	interface Props {
		/**
		 * Prefix for the locators, so two instances on one page do not collide.
		 * `footer-org-…` in the footer, `nav-org-…` in the menu.
		 */
		scope: string;
	}

	let { scope }: Props = $props();
</script>

<div class="org-logos">
	{#each ORGANIZATIONS as org (org.id)}
		<div class="org-logos__item">
			<a
				href={org.url}
				target="_blank"
				rel="noopener noreferrer"
				class="org-logos__link"
				data-testid="{scope}-org-{org.id}-link"
			>
				<img
					src={withBase(org.logo)}
					alt={org.name}
					class="org-logos__img"
					width={org.logoWidth}
					height={org.logoHeight}
					loading="lazy"
					decoding="async"
				/>
			</a>

			<div class="org-logos__socials">
				{#each org.socials as social (social.id)}
					<a
						href={social.url}
						target="_blank"
						rel="noopener noreferrer"
						class="org-logos__social"
						onclick={(e) => {
							if (!social.url.startsWith('mailto:')) return;
							if (!standMode.handleContactClick(e)) {
								handleEmailClick(e, social.url.slice('mailto:'.length));
							}
						}}
						title="{org.name} — {SOCIAL_NAMES[social.id] ?? social.id}"
						data-testid="{scope}-org-{org.id}-{social.id}-link"
					>
						<img
							src={withBase(social.icon)}
							alt="{org.name} — {SOCIAL_NAMES[social.id] ?? social.id}"
							class="org-logos__social-img"
							width="44"
							height="44"
							loading="lazy"
							decoding="async"
						/>
					</a>
				{/each}
			</div>
		</div>
	{/each}
</div>

<style>
	.org-logos {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: var(--org-logos-gap);
	}

	.org-logos__item {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--org-logos-gap);
	}

	.org-logos__link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		transition: transform var(--transition-normal);
	}

	.org-logos__link:hover {
		transform: scale(1.06);
	}

	.org-logos__img {
		max-height: var(--org-logos-size);
		width: auto;
	}

	.org-logos__socials {
		display: flex;
		align-items: center;
		justify-content: center;
		flex-wrap: wrap;
		gap: var(--space-sm);
	}

	.org-logos__social {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		transition: transform var(--transition-fast);
	}

	.org-logos__social:hover,
	.org-logos__social:focus-visible {
		transform: scale(1.12);
	}

	.org-logos__social-img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}

	@media (max-width: 768px) {
		.org-logos__item {
			flex-direction: column;
			gap: var(--space-md);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.org-logos__link,
		.org-logos__social {
			transition: none;
		}
	}
</style>

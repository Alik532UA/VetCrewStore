<script lang="ts">
	import '../app.css';
	import { t } from '#lib/i18n/index.ts';
	import {
		absoluteFromRoot,
		absoluteLocale,
		DEFAULT_OG_IMAGE,
		isHiddenRoute
	} from '#lib/config.ts';
	import { HTML_LANG, LOCALES, DEFAULT_LOCALE } from '#lib/i18n/locales.ts';
	import { untrack } from 'svelte';
	import { settings } from '#lib/services/settings.svelte.ts';
	import { onNavigate, afterNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { browser } from '$app/env';
	import { trackPageView } from '#lib/services/analytics.ts';
	import { logService } from '#lib/services/logService.svelte.ts';
	import { STORAGE_PREFIX } from '#lib/services/storagePrefix.ts';
	import { themeFirstFrame } from '#lib/services/colorScheme.ts';
	import { scrollbar } from '#lib/services/scrollbar.svelte.ts';
	import { standMode } from '#lib/services/standMode.svelte.ts';
	import { webVitals } from '#lib/controllers/webVitals.svelte.ts';
	import Header from '#lib/components/Header.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import LogCopyButton from '#lib/components/LogCopyButton.svelte';
	import ServiceGestures from '#lib/components/ServiceGestures.svelte';
	import Toast from '#lib/components/ui/Toast.svelte';
	import PageScrollbar from '#lib/components/ui/PageScrollbar.svelte';
	import Minimap from '#lib/components/ui/Minimap.svelte';
	import ScrollbarContextMenu from '#lib/components/ui/ScrollbarContextMenu.svelte';
	import Icon from '#lib/components/ui/Icon.svelte';

	let { data, children } = $props();
	let showBackToTop = $state(false);

	// The locale-free path of the current page, e.g. /catalog for both /catalog
	// and /uk/catalog. Resolved in the load so it is available before anything renders.
	const route = $derived(data);

	// How far the back-to-top button has to rise to stay off the footer.
	let footerLift = $state(0);

	$effect(() => {
		if (!browser) return;

		let queued = false;
		const apply = () => {
			const viewport = window.innerHeight;
			const footer = document.querySelector('footer');
			footerLift = footer ? Math.max(0, viewport - footer.getBoundingClientRect().top) : 0;
		};

		// One read per frame so scroll/resize never forces layout thrashing.
		const onScroll = () => {
			if (queued) return;
			queued = true;
			requestAnimationFrame(() => {
				apply();
				queued = false;
			});
		};

		apply();
		window.addEventListener('scroll', onScroll, { passive: true });
		const observer = new ResizeObserver(onScroll);
		observer.observe(document.documentElement);

		return () => {
			window.removeEventListener('scroll', onScroll);
			observer.disconnect();
		};
	});

	/**
	 * The class that hides the native scrollbar has exactly one owner: this effect
	 * (SCROLLBAR-v8 § 2.3).
	 *
	 * Left to the drawing components, switching modes races — the incoming one adds the
	 * class, then the outgoing one's cleanup runs and takes it back off, and the page
	 * shows both a custom bar and the system one.
	 */
	$effect(() => {
		if (!browser) return;
		document.documentElement.classList.toggle('has-custom-scrollbar', scrollbar.hidesNative);
	});

	// Read once, on purpose, before Header and the page render. Prerendering runs every
	// page in one process, so a singleton still holding the previous page's language
	// renders this one in it — the module-state trap from SVELTE-CORE § 5.1.
	untrack(() => settings.applyRouteLocale(data.locale));

	// Client-side navigation reuses this component, so the line above runs only once.
	$effect(() => {
		settings.applyRouteLocale(data.locale);
	});

	// Whether this page is kept out of the index (BETA-CHECKLIST § 4). One list in
	// config.ts decides it, and the same list drives the sitemap and robots.txt.
	const hidden = $derived(isHiddenRoute(route.path));

	// One canonical per language (SEO § 2.1), built from SITE_ORIGIN — page.url.origin
	// is the placeholder host during prerender.
	const canonical = $derived(absoluteLocale(route.path, route.locale));

	// Every language of this page declares every other, itself included, plus an
	// x-default pointing at the unprefixed version. A crawler that finds one language
	// then knows the rest exist rather than treating them as duplicate content.
	const alternates = $derived(
		LOCALES.map((locale) => ({
			locale,
			hreflang: HTML_LANG[locale],
			href: absoluteLocale(route.path, locale)
		}))
	);

	// Throttled to one read per frame and removed on unmount: an unbounded scroll
	// handler runs on every wheel tick and this one outlived the component before.
	$effect(() => {
		let queued = false;

		const onScroll = () => {
			if (queued) return;
			queued = true;
			requestAnimationFrame(() => {
				showBackToTop = window.scrollY > 400;
				queued = false;
			});
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	});

	function scrollToTop() {
		window.scrollTo({ top: 0, behavior: 'smooth' });
	}

	// View Transitions support
	onNavigate((navigation) => {
		if (navigation.shallow && navigation.type === 'goto') return;
		if (!document.startViewTransition) return;

		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	// Global error reporting. In an $effect so the listeners come and go with the layout.
	$effect(() => {
		const handleRejection = (event: PromiseRejectionEvent) => {
			logService.error('app', `Unhandled Promise Rejection: ${event.reason}`);
		};

		const handleError = (event: ErrorEvent) => {
			if (event.message?.includes('ResizeObserver loop')) return;
			logService.error(
				'app',
				`Global Error: ${event.message} at ${event.filename}:${event.lineno}`
			);
		};

		window.addEventListener('unhandledrejection', handleRejection);
		window.addEventListener('error', handleError);

		return () => {
			window.removeEventListener('unhandledrejection', handleRejection);
			window.removeEventListener('error', handleError);
		};
	});

	// Three PerformanceObservers and their cleanup are logic, so they live in a
	// controller; this is just the mount point.
	$effect(() => webVitals.start());

	$effect(() => {
		if (!browser) return;
		standMode.applyParam(page.url.searchParams.get('stand'));
	});

	afterNavigate((nav) => {
		if (nav.shallow && nav.type === 'goto') return;

		trackPageView(nav.to?.url.pathname);
	});
</script>

<svelte:head>
	<meta name="theme-first-frame" content={themeFirstFrame(STORAGE_PREFIX)} />
	<meta name="style-first-frame" content={JSON.stringify({ key: `${STORAGE_PREFIX}style` })} />
	<meta
		name="scrollbar-first-frame"
		content={JSON.stringify({ key: `${STORAGE_PREFIX}scrollbarMode` })}
	/>
	<!--
		No `description` here, and that is the fix rather than an omission.

		`<svelte:head>` APPENDS to the head; it does not replace what is already in it.
		A tag written here therefore does not become the default that a page overrides
		— it becomes a second tag beside the page's own, and 208 of the 229 built pages
		carried both, with this generic one first. It was hardcoded English as well, so
		`/uk`, `/de` and `/nl` all described themselves in a language they are not
		written in.

		A description belongs to the page, like the `<title>` beside it (SEO-v8 § 4.1),
		and is written where `t()` knows the reader's language. The two hidden routes
		have none on purpose: they are `noindex`, so nothing ever reads it.
	-->
	{#if hidden}
		<!-- A hidden route declares the opposite of an indexed one, and it has to be all
			 of it: `noindex` alone still leaves a canonical inviting the crawler in. -->
		<meta name="robots" content="noindex, nofollow" />
	{:else}
		<!-- Built from SITE_ORIGIN, never from page.url.origin: during prerender the
			 latter is the placeholder host `sveltekit-prerender`. -->
		<meta
			name="robots"
			content="index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1"
		/>
		<link rel="canonical" href={canonical} />
		{#each alternates as alternate (alternate.locale)}
			<link rel="alternate" hreflang={alternate.hreflang} href={alternate.href} />
		{/each}
		<link rel="alternate" hreflang="x-default" href={absoluteLocale(route.path, DEFAULT_LOCALE)} />
		<meta property="og:url" content={canonical} />
	{/if}
	<meta property="og:locale" content={HTML_LANG[route.locale]} />
	<meta property="og:site_name" content={t('app.title')} />
	<!--
		One `og:image` per page, chosen here, and the page says which through its data.

		It used to be this default alone, unconditionally — while the animal page added
		its own photograph from its own `<svelte:head>`. Appending again: both tags
		shipped, the logo first, and an Open Graph reader takes the FIRST. Every animal
		link shared to Facebook, Telegram, WhatsApp or Slack therefore previewed the
		shelter logo instead of the animal, on the 200 pages where the photograph is the
		reason anyone shares the link at all.

		Through `page.data` rather than the page's head because that is the only
		direction that can REPLACE rather than add. It works for this tag and not for
		the description beside it because an image URL does not depend on the reader's
		language: `t()` in a `load` would read the previous page's locale during a
		sequential prerender (SVELTE-CORE § 5.1), and an image has nothing to translate.

		`og:image:alt` travels with it: an alt belongs to the image above it, and the
		two drift apart the moment they are written in different files.
	-->
	<meta property="og:image" content={page.data.ogImage ?? absoluteFromRoot(DEFAULT_OG_IMAGE)} />
	<meta property="og:image:alt" content={page.data.ogImageAlt ?? t('app.title')} />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<!-- A bare fragment on purpose: withBase() would prefix it with base and send
	 keyboard users to the home page instead of this page's content. -->
<a href="#main-content" class="skip-link">{t('a11y.skipToContent')}</a>

<Header />

<div class="site-bg" aria-hidden="true"></div>

<div class="app-shell">
	<main class="main" id="main-content">
		<svelte:boundary onerror={(error) => logService.error('app', `Render error: ${error}`)}>
			{@render children()}

			<!-- The error itself is logged in onerror above; the user gets a message they
				 can act on, never a raw error string (ERROR-HANDLING § CRITICAL). -->
			{#snippet failed(_error, reset)}
				<section class="boundary section">
					<div class="container boundary__inner">
						<h1>{t('error.server.title')}</h1>
						<p>{t('error.generic')}</p>
						<button class="btn btn--primary" onclick={reset} data-testid="boundary-retry-btn">
							{t('error.retry')}
						</button>
					</div>
				</section>
			{/snippet}
		</svelte:boundary>
	</main>

	<Footer />
</div>

<button
	class="back-to-top control-shape"
	class:back-to-top--visible={showBackToTop}
	style="--footer-lift: {footerLift}px;"
	onclick={scrollToTop}
	aria-label={t('a11y.backToTop')}
	data-testid="back-to-top-btn"
>
	<Icon name="arrow-up" size="1.5rem" />
</button>

<PageScrollbar />
<Minimap />

<!-- At the root, not inside the bars: the minimap has overflow: hidden and would clip
	 it, and the menu is shared by all four modes — after a switch the component that
	 opened it disappears and would take the menu with it. -->
<ScrollbarContextMenu />

<Toast />

<!--
	Renders nothing: it owns the window listener for the `V` and `R` runs. Here rather
	than inside the badge because in production the badge is not on screen until the `V`
	run has already fired.
-->
<ServiceGestures />

<LogCopyButton />

{#if standMode.modalOpen}
	{#await import('#lib/components/ui/QrContactModal.svelte') then { default: QrContactModal }}
		<QrContactModal />
	{/await}
{/if}

<style>
	.app-shell {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		min-height: 100dvh;
	}

	/* Layered ambient gradient backdrop driven per theme without image decoding overhead. */
	.site-bg {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
		background-color: var(--color-bg);
		background-image:
			radial-gradient(ellipse 80% 55% at 15% 12%, var(--bg-glow-1) 0%, transparent 70%),
			radial-gradient(ellipse 70% 50% at 88% 84%, var(--bg-glow-2) 0%, transparent 72%),
			var(--bg-gradient);
	}

	.back-to-top {
		position: fixed;
		/* The default the inline style above replaces on every frame. Declared rather than
		   written as a var() fallback, which would keep working the day the inline style
		   stops being set and leave the button back on top of the footer. */
		--footer-lift: 0px;
		bottom: calc(var(--space-xl) + var(--footer-lift));
		right: var(--space-xl);
		width: 50px;
		height: 50px;
		background: color-mix(in srgb, var(--color-primary) 50%, transparent);
		-webkit-backdrop-filter: blur(var(--glass-blur));
		backdrop-filter: blur(var(--glass-blur));
		color: white;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		box-shadow: var(--shadow-lg);
		z-index: 100;
		transition: all var(--transition-spring);
		opacity: 0;
		visibility: hidden;
	}

	.back-to-top--visible {
		opacity: 1;
		visibility: visible;
	}

	.back-to-top:hover {
		background: color-mix(in srgb, var(--color-primary-light) 70%, transparent);
		box-shadow: var(--shadow-xl);
	}

	@media (max-width: 700px) {
		.back-to-top {
			/* Only the inset. The vertical clearance is --footer-lift, which measures the
			   footer rather than guessing at the height of one button inside it. */
			right: var(--space-md);
			bottom: calc(var(--space-md) + var(--footer-lift));
		}
	}

	.main {
		flex: 1;
		padding-top: 72px;
	}

	/*
	 * The hero colour the header's active tab flows into, on whatever section a page
	 * opens with.
	 *
	 * Here rather than on each page: the header draws its tab on every route, so a page
	 * that forgets this is a page where the tab looks broken, and that is not something
	 * a new page should have to know. Every page that already opens with a hero declares
	 * the same colour on it, so this changes nothing there — it fills in for the pages
	 * that open with something else.
	 *
	 * The whole section, not a band of fixed height. A band ends in the middle of
	 * whatever it lands on, and a colour that stops halfway down a row of cards reads as
	 * a rendering fault. Ending at the section boundary reads as a decision.
	 *
	 * No opt-out, and one was tried: the home page was let out of this on the reasoning
	 * that the band covered the theme's background photograph. It is the band that is
	 * wanted there. The photograph is still the ground for everything below the carousel,
	 * and the band is what the tab needs somewhere to land — on the home page most of all,
	 * because there the active item is the wordmark and the tab is at the far left.
	 */
	.main > :global(:first-child) {
		background-color: var(--store-hero);
	}

	.boundary__inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-lg);
		text-align: center;
		padding: var(--space-4xl) 0;
	}

	/* View Transitions effects */
	:global(::view-transition-old(root)),
	:global(::view-transition-new(root)) {
		animation-duration: 0.3s;
	}

	:global([data-style='modern']) {
		view-transition-name: root;
	}

	:global([data-style='playful']) {
		view-transition-name: root;
	}
</style>

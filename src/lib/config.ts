import { localeSegment, type Locale } from '#lib/i18n/locales.ts';
import hiddenRoutes from '#lib/i18n/hidden-routes.json';
import type { SiblingId } from '#lib/siblings.ts';
import type { TranslationKey } from '#lib/i18n/translations/en.ts';
import type { ScrollbarMode } from '#lib/services/scrollbar.svelte.ts';
import type { IconName } from '#lib/components/ui/icons.ts';

/**
 * Absolute origin of the deployed site.
 *
 * Not derived from `page.url.origin`: during prerendering SvelteKit replaces the
 * origin with the placeholder host `sveltekit-prerender`, which would then be
 * baked into every canonical, og:url and sitemap entry.
 */
export const SITE_ORIGIN = __SITE_ORIGIN__;

/** Base path as a literal string (`''` locally, `'/VetCrewStore'` on GitHub Pages). */
export const SITE_BASE = __BASE_PATH__;

/**
 * Routes that are served in every language and kept out of the search index.
 */
export const HIDDEN_ROUTES = [`/${hiddenRoutes.betaChecklist}`] as const;

export const isHiddenRoute = (path: string): boolean =>
	(HIDDEN_ROUTES as readonly string[]).includes(path);

/** Routes blocked from crawling altogether (currently none). */
export const CRAWL_BLOCKED: readonly string[] = [];

/**
 * Static pages included in `sitemap.xml` and `llms.txt`.
 */
export const INDEXED_PATHS = ['/', '/about', '/favorites', '/cart'] as const;

/** Contact addresses in one place. */
export const CONTACT_EMAIL = {
	vetcrew: 'vet.crew.cooperation@gmail.com'
} as const;

/** Address used for store support and order questions. */
export const STORE_EMAIL = CONTACT_EMAIL.vetcrew;

/** Image used for link previews when a page has nothing more specific. */
export const DEFAULT_OG_IMAGE = '/images/logo/vetcrew_logo.webp';

/** Absolute URL from a site-root-relative path, i.e. one that does *not* include the base. */
export const absoluteFromRoot = (path: string): string =>
	`${SITE_ORIGIN}${SITE_BASE}${path.startsWith('/') ? path : `/${path}`}`;

/**
 * Absolute URL of a page in a given language, built from explicit origin + base.
 */
export const localeUrl = (origin: string, base: string, path: string, locale: Locale): string => {
	const root = `${origin}${base}`;
	const url = `${root}${localeSegment(locale)}${path === '/' ? '' : path}`;
	return url === root ? `${root}/` : url;
};

/**
 * Absolute URL of a page in a given language, from a locale-free path such as `/catalog`.
 */
export const absoluteLocale = (path: string, locale: Locale): string =>
	localeUrl(SITE_ORIGIN, SITE_BASE, path, locale);

/** Scrollbar modes offered on the custom scrollbar context menu. */
export const SCROLLBAR_MODES: { id: ScrollbarMode; key: TranslationKey }[] = [
	{ id: 'standard', key: 'scrollbar.standard' },
	{ id: 'custom', key: 'scrollbar.custom' },
	{ id: 'minimap', key: 'scrollbar.minimap' },
	{ id: 'minimap-full', key: 'scrollbar.minimapFull' }
];

/**
 * Vet Crew's other projects, offered quietly from the footer with language handoff.
 */
export const SIDE_PROJECTS = [
	{
		id: 'games',
		site: 'vetcrewgames',
		icon: 'gamepad',
		key: 'footer.play'
	},
	{
		id: 'order-site',
		site: 'digitalworkshop',
		icon: 'plus',
		key: 'footer.orderSite'
	}
] as const satisfies readonly {
	id: string;
	site: SiblingId;
	icon: IconName;
	key: TranslationKey;
}[];

import { absoluteLocale, INDEXED_PATHS, isHiddenRoute } from '#lib/config.ts';
import { DEFAULT_LOCALE, HTML_LANG, LOCALES, type Locale } from '#lib/i18n/locales.ts';
import { productService } from '#lib/services/products.ts';

export const prerender = true;

const url = (path: string, locale: Locale) => absoluteLocale(path, locale);

const priorityOf = (path: string) =>
	path === '/' ? '1.0' : path.startsWith('/product/') ? '0.7' : '0.8';

export function GET() {
	const paths = [
		...INDEXED_PATHS,
		...productService.allSummaries.map((p) => `/product/${p.slug}`)
	].filter((path) => !isHiddenRoute(path));

	const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${paths
	.flatMap((path) =>
		LOCALES.map(
			(locale) => `\t<url>
\t\t<loc>${url(path, locale)}</loc>
${LOCALES.map(
	(alt) =>
		`\t\t<xhtml:link rel="alternate" hreflang="${HTML_LANG[alt]}" href="${url(path, alt)}" />`
).join('\n')}
\t\t<xhtml:link rel="alternate" hreflang="x-default" href="${url(path, DEFAULT_LOCALE)}" />
\t\t<changefreq>weekly</changefreq>
\t\t<priority>${priorityOf(path)}</priority>
\t</url>`
		)
	)
	.join('\n')}
</urlset>
`;

	return new Response(body, {
		headers: { 'Content-Type': 'application/xml' }
	});
}

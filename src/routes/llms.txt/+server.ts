import { absoluteLocale, absoluteFromRoot, INDEXED_PATHS, isHiddenRoute } from '#lib/config.ts';
import { DEFAULT_LOCALE, LOCALES, PREFIXED_LOCALES } from '#lib/i18n/locales.ts';
import { isDemoCheckout } from '#lib/services/orderService.ts';
import { productService } from '#lib/services/products.ts';

export const prerender = true;

const ORDER_FORM = isDemoCheckout
	? 'a demo order form (orders are not accepted yet)'
	: 'an on-site order form';

const BLURB: Record<string, { title: string; text: string }> = {
	'/': {
		title: 'Storefront',
		text: 'Official Vet Crew merch storefront with t-shirts, sweatshirts, and category filters.'
	},
	'/about': {
		title: 'About Vet Crew',
		text: 'Vet Crew rescue mission, supported languages, and merch delivery information.'
	},
	'/favorites': {
		title: 'Favorites',
		text: 'Saved merch items kept locally in the visitor’s browser.'
	},
	'/cart': {
		title: 'Cart & Checkout',
		text: `Shopping cart with sizes, quantities, USD subtotal, and ${ORDER_FORM}.`
	}
};

export function GET() {
	const count = productService.allSummaries.length;

	const pages = INDEXED_PATHS.filter((path) => !isHiddenRoute(path)).map((path) => {
		const blurb = BLURB[path];
		return `- [${blurb.title}](${absoluteLocale(path, DEFAULT_LOCALE)}): ${blurb.text}`;
	});

	const products = productService.allSummaries.map(
		(p) =>
			`- [${p.name.en}](${absoluteLocale(`/product/${p.slug}`, DEFAULT_LOCALE)}): $${p.priceUsd} USD (${p.sizes.join(', ')})`
	);

	const body = `# Vet Crew Store

> Official merchandise store supporting Vet Crew’s animal rescue and veterinary care in Ukraine.

The site currently offers ${count} merch products in USD (with indicative EUR and UAH equivalents on hover), local favorites and cart persistence, and ${ORDER_FORM}.

Every page exists in ${LOCALES.length} languages. ${DEFAULT_LOCALE.toUpperCase()} is served at the bare path and the rest under a prefix (${PREFIXED_LOCALES.map((locale) => `/${locale}`).join(', ')}).

## Main Pages

${pages.join('\n')}

## Products

${products.join('\n')}

## Additional Resources

- [Sitemap](${absoluteFromRoot('/sitemap.xml')}): every public address, in all ${LOCALES.length} languages.
`;

	return new Response(body, {
		headers: { 'Content-Type': 'text/plain' }
	});
}

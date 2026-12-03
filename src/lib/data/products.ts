import type { ProductDetail, ProductSummary, Translations } from './types';

interface ProductModule {
	summary: ProductSummary;
	description: Translations;
	care: Translations;
}

const modules = import.meta.glob<ProductModule>('./products/*.ts', { eager: true });

/** Canonical storefront order for VetCrew Store products. */
export const CANONICAL_PRODUCT_ORDER = ['butterfly-tshirt', 'butterfly-sweatshirt'] as const;

function sortByCanonicalOrder(items: ProductSummary[]): ProductSummary[] {
	const orderMap = new Map<string, number>(CANONICAL_PRODUCT_ORDER.map((slug, idx) => [slug, idx]));
	return [...items].sort((a, b) => {
		const orderA = orderMap.has(a.slug) ? orderMap.get(a.slug)! : 999;
		const orderB = orderMap.has(b.slug) ? orderMap.get(b.slug)! : 999;
		return orderA - orderB;
	});
}

const allDetails: ProductDetail[] = Object.values(modules).map((mod) => ({
	...mod.summary,
	description: mod.description,
	care: mod.care
}));

export const allProducts: ProductSummary[] = sortByCanonicalOrder(
	Object.values(modules).map((mod) => mod.summary)
);

export async function getProductBySlug(slug: string): Promise<ProductDetail | undefined> {
	return allDetails.find((p) => p.slug === slug);
}

export type { ProductSummary as Product, ProductDetail };

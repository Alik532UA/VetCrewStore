import { error } from '@sveltejs/kit';
import { absoluteFromRoot } from '#lib/config.ts';
import { LOCALES } from '#lib/i18n/locales.ts';
import { productService } from '#lib/services/products.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = () => {
	return LOCALES.flatMap((lang) =>
		productService.allSummaries.map((p) => ({
			lang: lang === 'en' ? undefined : lang,
			slug: p.slug
		}))
	);
};

export const load: PageLoad = async ({ params }) => {
	const product = await productService.getBySlug(params.slug);
	if (!product) {
		throw error(404, 'Product not found');
	}
	return {
		product,
		ogImage: absoluteFromRoot(product.image),
		ogImageAlt: product.name.en
	};
};

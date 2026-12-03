import { langEntries } from '#lib/i18n/entries.ts';
import { productService } from '#lib/services/products.ts';
import type { EntryGenerator, PageLoad } from './$types';

export const entries: EntryGenerator = langEntries;

export const load: PageLoad = () => {
	return {
		products: productService.getFeatured()
	};
};

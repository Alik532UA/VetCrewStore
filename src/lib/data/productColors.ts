import type { ProductColor, ProductColorVariant } from './types';

const COLOR_META: Record<ProductColor, Omit<ProductColorVariant, 'image'>> = {
	white: {
		id: 'white',
		hex: '#f7f7f5',
		label: { en: 'White', uk: 'Білий', de: 'Weiß', nl: 'Wit' }
	},
	green: {
		id: 'green',
		hex: '#4b8b3b',
		label: { en: 'Green', uk: 'Зелений', de: 'Grün', nl: 'Groen' }
	},
	yellow: {
		id: 'yellow',
		hex: '#f2b705',
		label: { en: 'Yellow', uk: 'Жовтий', de: 'Gelb', nl: 'Geel' }
	},
	pink: {
		id: 'pink',
		hex: '#e8b4be',
		label: { en: 'Pink', uk: 'Рожевий', de: 'Rosa', nl: 'Roze' }
	}
};

/** Builds the ordered list of color variants for a product from its per-color image paths. */
export function buildColorVariants(
	images: Record<ProductColor, string>
): readonly ProductColorVariant[] {
	return (['white', 'green', 'yellow', 'pink'] as const).map((id) => ({
		...COLOR_META[id],
		image: images[id]
	}));
}

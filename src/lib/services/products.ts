import { allProducts, getProductBySlug } from '#lib/data/products.ts';
import type {
	ClothingSize,
	ProductCategory,
	ProductDetail,
	ProductFilterState,
	ProductSummary
} from '#lib/data/types.ts';
import { settings } from '#lib/services/settings.svelte.ts';

class ProductService {
	get allSummaries(): ProductSummary[] {
		return allProducts;
	}

	async getBySlug(slug: string): Promise<ProductDetail | undefined> {
		return await getProductBySlug(slug);
	}

	getSummaryBySlug(slug: string): ProductSummary | undefined {
		return allProducts.find((p) => p.slug === slug);
	}

	getFiltered(filters: ProductFilterState): ProductSummary[] {
		const query = filters.search.trim().toLowerCase();

		return allProducts.filter((product) => {
			const matchesCategory = !filters.category || product.category === filters.category;
			const matchesSize = !filters.size || product.sizes.includes(filters.size as ClothingSize);

			const searchHaystack = [
				...Object.values(product.name),
				...Object.values(product.subtitle),
				...Object.values(product.material),
				product.sku
			].map((v) => v.toLowerCase());

			const matchesSearch = !query || searchHaystack.some((term) => term.includes(query));
			return matchesCategory && matchesSize && matchesSearch;
		});
	}

	getFeatured(limit = allProducts.length): ProductSummary[] {
		return allProducts.slice(0, limit);
	}

	getFavorites(): ProductSummary[] {
		return allProducts.filter((p) => settings.isFavorite(p.slug));
	}

	getCategories(): ProductCategory[] {
		return [...new Set(allProducts.map((p) => p.category))];
	}

	getSiblings(slug: string): { previous: ProductSummary; next: ProductSummary } | null {
		if (allProducts.length < 2) return null;
		const idx = allProducts.findIndex((p) => p.slug === slug);
		if (idx === -1) return null;

		return {
			previous: allProducts[(idx - 1 + allProducts.length) % allProducts.length],
			next: allProducts[(idx + 1) % allProducts.length]
		};
	}
}

export const productService = new ProductService();

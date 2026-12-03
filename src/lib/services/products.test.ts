// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env', () => ({ browser: false, dev: false }));
vi.mock('$app/paths', () => ({ base: '' }));

import { productService } from './products';

describe('productService', () => {
	it('returns all products in canonical order', () => {
		expect(productService.allSummaries.map((p) => p.slug)).toEqual([
			'butterfly-tshirt',
			'butterfly-sweatshirt'
		]);
	});

	it('filters by category, size, and localized search', () => {
		expect(productService.getFiltered({ category: 'tshirts', size: '', search: '' })).toHaveLength(
			1
		);
		expect(productService.getFiltered({ category: '', size: 'XL', search: '' })).toHaveLength(2);
		expect(productService.getFiltered({ category: '', size: '', search: 'світшот' })).toHaveLength(
			1
		);
		expect(productService.getFiltered({ category: '', size: '', search: 'unknown-xyz' })).toEqual(
			[]
		);
	});

	it('loads product details by slug', async () => {
		const detail = await productService.getBySlug('butterfly-sweatshirt');
		expect(detail?.sku).toBe('VCS-SW-002');
		expect(detail?.description.uk.length).toBeGreaterThan(0);
		expect(await productService.getBySlug('missing-slug')).toBeUndefined();
	});

	it('returns wrapping siblings for product navigation', () => {
		const siblings = productService.getSiblings('butterfly-tshirt');
		expect(siblings?.previous.slug).toBe('butterfly-sweatshirt');
		expect(siblings?.next.slug).toBe('butterfly-sweatshirt');
		expect(productService.getSiblings('unknown')).toBeNull();
	});
});

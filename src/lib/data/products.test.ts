import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { ProductSummary, Translations } from './types';

const DATA_DIR = resolve('src/lib/data/products');
const IMAGE_DIR = resolve('static/images/products');

const dataFiles = readdirSync(DATA_DIR).filter((f) => f.endsWith('.ts'));
const imageFiles = readdirSync(IMAGE_DIR);

const productModules = import.meta.glob<{
	summary: ProductSummary;
	description: Translations;
	care: Translations;
}>('./products/*.ts', { eager: true });

describe('product data files', () => {
	it('exist and match kebab-case filenames', () => {
		expect(dataFiles.length).toBeGreaterThanOrEqual(2);
		const bad = dataFiles.filter((f) => !/^[a-z0-9-]+\.ts$/.test(f));
		expect(bad).toEqual([]);
	});
});

describe('product images', () => {
	it('exist for every product, matching case exactly', () => {
		const missing: string[] = [];

		for (const [path, mod] of Object.entries(productModules)) {
			const file = path.split('/').pop() as string;
			const image = mod.summary.image;
			const name = image.split('/').pop() as string;
			if (!imageFiles.includes(name)) {
				missing.push(`${file} -> ${image}`);
			}
		}

		expect(missing).toEqual([]);
	});
});

describe('product summaries', () => {
	it('have unique slugs and SKUs', () => {
		const slugs = Object.values(productModules).map((mod) => mod.summary.slug);
		const skus = Object.values(productModules).map((mod) => mod.summary.sku);
		expect(slugs.filter((s, i) => slugs.indexOf(s) !== i)).toEqual([]);
		expect(skus.filter((s, i) => skus.indexOf(s) !== i)).toEqual([]);
	});

	it('have valid positive USD prices and available sizes', () => {
		for (const mod of Object.values(productModules)) {
			expect(mod.summary.priceUsd).toBeGreaterThan(0);
			expect(mod.summary.sizes.length).toBeGreaterThan(0);
		}
	});

	it('carry every language in every multilingual field', () => {
		const incomplete: string[] = [];
		const fields = ['name', 'subtitle', 'color', 'material', 'fit'] as const;
		const locales = ['en', 'uk', 'de', 'nl'] as const;

		for (const [path, mod] of Object.entries(productModules)) {
			const file = path.split('/').pop() as string;
			for (const field of fields) {
				for (const locale of locales) {
					const value = mod.summary[field]?.[locale];
					if (typeof value !== 'string' || value.trim() === '') {
						incomplete.push(`${file}: ${field}.${locale}`);
					}
				}
			}
			for (const locale of locales) {
				if (!Array.isArray(mod.description?.[locale]) || mod.description[locale].length === 0) {
					incomplete.push(`${file}: description.${locale}`);
				}
				if (!Array.isArray(mod.care?.[locale]) || mod.care[locale].length === 0) {
					incomplete.push(`${file}: care.${locale}`);
				}
			}
		}

		expect(incomplete).toEqual([]);
	});

	it('are exported in exact canonical order', async () => {
		const { allProducts, CANONICAL_PRODUCT_ORDER } = await import('./products');
		expect(allProducts.map((p) => p.slug)).toEqual([...CANONICAL_PRODUCT_ORDER]);
	});
});

describe('the registry is typed, not asserted', () => {
	const TYPES_FILE = resolve('src/lib/data/types.ts');
	const registryTypes = [
		...readFileSync(TYPES_FILE, 'utf8').matchAll(/export (?:interface|type) (\w+)/g)
	].map((m) => m[1]);

	const cast = () => new RegExp(String.raw`\bas\s+[^;\n]*\b(?:${registryTypes.join('|')})\b`);

	const strip = (source: string) =>
		source
			.replace(/\/\*[\s\S]*?\*\//g, '')
			.replace(/(^|[^:])\/\/.*$/gm, '$1')
			.replace(/(?:import|export) type \{[^}]*\}/g, '');

	const sources = (function walk(dir: string, out: string[] = []): string[] {
		for (const entry of readdirSync(dir, { withFileTypes: true })) {
			const full = resolve(dir, entry.name);
			if (entry.isDirectory()) walk(full, out);
			else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) out.push(full);
		}
		return out;
	})(resolve('src/lib/data'));

	it('no source under src/lib/data casts to a registry type', () => {
		const CAST = cast();
		const bad = sources.filter((file) => CAST.test(strip(readFileSync(file, 'utf8'))));
		expect(bad, `use a typed import, not a cast:\n${bad.join('\n')}`).toEqual([]);
	});
});

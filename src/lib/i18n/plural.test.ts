import { describe, expect, it } from 'vitest';
import { LOCALES } from './locales';
import { en } from './translations/en';
import { uk } from './translations/uk';
import { de } from './translations/de';
import { nl } from './translations/nl';

const dictionaries = { en, uk, de, nl };
const COUNTED = ['catalog.count'];

describe('plural coverage', () => {
	for (const locale of LOCALES) {
		const rules = new Intl.PluralRules(locale);
		const categories = rules.resolvedOptions().pluralCategories;
		const dictionary = dictionaries[locale] as Record<string, string>;

		it(`${locale} has every category its language uses`, () => {
			const missing: string[] = [];
			for (const base of COUNTED) {
				for (const category of categories) {
					if (!dictionary[`${base}.${category}`]) missing.push(`${base}.${category}`);
				}
			}
			expect(missing).toEqual([]);
		});
	}

	it('picks different Ukrainian words for 1, 2 and 5', () => {
		const rules = new Intl.PluralRules('uk');
		const forms = [1, 2, 5].map(
			(n) => (uk as Record<string, string>)[`catalog.count.${rules.select(n)}`]
		);
		expect(new Set(forms).size).toBe(3);
	});

	it('keeps English to one singular and one plural', () => {
		const rules = new Intl.PluralRules('en');
		expect(rules.select(1)).toBe('one');
		expect(rules.select(5)).toBe('other');
	});
});

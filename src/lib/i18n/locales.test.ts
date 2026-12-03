import { describe, expect, it } from 'vitest';
import {
	DEFAULT_LOCALE,
	isLocale,
	LOCALES,
	localeSegment,
	PREFIXED_LOCALES,
	splitLocale
} from './locales';

/**
 * Path parsing decides which language a page renders in, so a mistake here shows up
 * as the whole site quietly served in the wrong language rather than as an error.
 */

describe('locale set', () => {
	it('has the default locale in it', () => {
		expect(LOCALES).toContain(DEFAULT_LOCALE);
	});

	it('prefixes every locale except the default', () => {
		expect(PREFIXED_LOCALES).toEqual(LOCALES.filter((l) => l !== DEFAULT_LOCALE));
		expect(PREFIXED_LOCALES).not.toContain(DEFAULT_LOCALE);
	});

	it('recognises its own locales and nothing else', () => {
		for (const locale of LOCALES) expect(isLocale(locale)).toBe(true);
		for (const other of ['adopt', 'apply', 'favorites', 'EN', '', 'ua']) {
			expect(isLocale(other)).toBe(false);
		}
	});
});

describe('localeSegment', () => {
	it('is empty for the default locale', () => {
		expect(localeSegment(DEFAULT_LOCALE)).toBe('');
	});

	it('is a leading path segment for the rest', () => {
		for (const locale of PREFIXED_LOCALES) {
			expect(localeSegment(locale)).toBe(`/${locale}`);
		}
	});
});

describe('splitLocale', () => {
	it('reads the default locale from an unprefixed path', () => {
		expect(splitLocale('/')).toEqual({ locale: DEFAULT_LOCALE, path: '/' });
		expect(splitLocale('/catalog')).toEqual({ locale: DEFAULT_LOCALE, path: '/catalog' });
	});

	it('reads a prefixed locale and strips it', () => {
		expect(splitLocale('/uk')).toEqual({ locale: 'uk', path: '/' });
		expect(splitLocale('/de/catalog')).toEqual({ locale: 'de', path: '/catalog' });
		expect(splitLocale('/nl/product/butterfly-tshirt')).toEqual({
			locale: 'nl',
			path: '/product/butterfly-tshirt'
		});
	});

	it('does not mistake a route segment for a language', () => {
		expect(splitLocale('/catalog')).toEqual({ locale: DEFAULT_LOCALE, path: '/catalog' });
		expect(splitLocale('/checkout')).toEqual({ locale: DEFAULT_LOCALE, path: '/checkout' });
	});

	it('round-trips every locale', () => {
		for (const locale of LOCALES) {
			const path = '/product/butterfly-sweatshirt';
			const url = `${localeSegment(locale)}${path}`;
			expect(splitLocale(url)).toEqual({ locale, path });
		}
	});
});

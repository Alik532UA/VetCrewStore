import { expect, test } from './fixtures';

/**
 * Switching language must keep the reader on the page they were reading, and every
 * link they follow afterwards must stay in that language.
 */

test('switching language keeps the page and carries into later links', async ({ page }) => {
	await page.goto('/product/butterfly-tshirt');

	await page.getByTestId('lang-toggle-btn').click();
	const german = page.getByTestId('lang-option-de-link');

	await expect(german).toHaveAttribute('href', '/de/product/butterfly-tshirt');
	await german.click();

	await expect(page).toHaveURL(/\/de\/product\/butterfly-tshirt$/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'de');

	await page.getByTestId('prev-product-link').click();
	await expect(page).toHaveURL(/\/de\/product\/butterfly-sweatshirt$/);
});

test('the site chrome is in the same language as the page', async ({ page }) => {
	for (const [path, expected] of [
		['/uk', 'uk'],
		['/de/catalog', 'de'],
		['/nl/checkout', 'nl'],
		['/favorites', 'en']
	] as const) {
		await page.goto(path);

		expect(await page.getAttribute('html', 'lang')).toBe(expected);

		const catalogLabel = await page.evaluate(() => {
			return (
				document
					.querySelector('[data-testid="nav-catalog-link"] .header__link-label')
					?.textContent?.trim() ?? ''
			);
		});

		const byLanguage: Record<string, string> = {
			en: 'Catalog',
			uk: 'Каталог',
			de: 'Katalog',
			nl: 'Catalogus'
		};
		expect(catalogLabel).toBe(byLanguage[expected]);
	}
});

test('each language declares the others', async ({ page }) => {
	await page.goto('/uk/catalog');

	const alternates = await page.$$eval('link[rel="alternate"]', (links) =>
		links.map((l) => ({ lang: l.getAttribute('hreflang'), href: l.getAttribute('href') }))
	);

	expect(alternates.map((a) => a.lang).sort()).toEqual(['de', 'en', 'nl', 'uk', 'x-default']);
	expect(alternates.every((a) => a.href?.startsWith('https://'))).toBe(true);
});

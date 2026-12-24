import { expect, test } from './fixtures';

/**
 * The path a shopper actually takes: browse home or catalog, inspect a product,
 * hover USD->EUR/UAH pricing, pick a size, add to cart, and complete the on-site checkout.
 */

test('a visitor can go from the home page to a product, add to cart, and place an order', async ({
	page
}) => {
	await page.goto('/');

	const productLink = page.getByTestId('product-card-butterfly-tshirt-link');
	const name = (await productLink.textContent())?.trim();
	await productLink.click();

	await expect(page).toHaveURL(/\/product\/butterfly-tshirt(?:\?color=[a-z]+)?$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText(name ?? '');

	// Price shows primary USD and reveals approximate EUR / UAH on hover or focus.
	const priceTag = page.getByTestId('product-detail-price-value');
	await expect(priceTag).toContainText('USD');
	await expect(priceTag).toHaveAttribute('aria-label', /€.*₴/);
	await priceTag.hover();
	await expect(priceTag.locator('.price-tag__tooltip')).toContainText('€');
	await expect(priceTag.locator('.price-tag__tooltip')).toContainText('₴');

	await page.getByTestId('product-size-l-btn').click();
	await page.getByTestId('add-to-cart-btn').click();
	await expect(page.getByTestId('nav-cart-count-badge')).toContainText('1');

	await page.getByTestId('nav-cart-link').click();
	await expect(page).toHaveURL(/\/cart$/);
	await expect(page.getByTestId('cart-item-butterfly-tshirt-l-row')).toBeVisible();

	// Until a real transport is connected, the shopper is told so before typing anything.
	await expect(page.getByTestId('checkout-demo-message')).toBeVisible();
	await expect(page.getByTestId('checkout-submit-btn')).toContainText('demo');

	await page.getByTestId('checkout-name-input').fill('Olena Koval');
	await page.getByTestId('checkout-email-input').fill('olena@example.org');
	await page.getByTestId('checkout-phone-input').fill('+380671112233');
	await page.getByTestId('checkout-country-input').fill('Ukraine');
	await page.getByTestId('checkout-city-input').fill('Kyiv');
	await page.getByTestId('checkout-address-input').fill('Khreshchatyk 10, apt 4');
	await page.getByTestId('checkout-submit-btn').click();

	const receipt = page.getByTestId('checkout-receipt-card');
	await expect(receipt).toBeVisible();
	await expect(receipt.getByRole('heading')).toContainText('no order was placed');
	await expect(receipt).toContainText('VCS-');
	await expect(receipt).toContainText('29');

	// The receipt holds personal data: a reload may bring it back, leaving the page ends it.
	await page.reload();
	await expect(receipt).toBeVisible();
	await page.getByTestId('checkout-catalog-link').click();
	await expect(page).toHaveURL(/\/$/);
	expect(
		await page.evaluate(() => sessionStorage.getItem('vetcrewstore_last_order_receipt'))
	).toBeNull();
});

test('one product in two colours still ends in a receipt, not in an error page', async ({
	page
}) => {
	await page.goto('/');
	await page.evaluate(() =>
		localStorage.setItem(
			'vetcrewstore_cart',
			JSON.stringify([
				{ slug: 'butterfly-tshirt', size: 'M', color: 'white', quantity: 1 },
				{ slug: 'butterfly-tshirt', size: 'M', color: 'green', quantity: 1 }
			])
		)
	);
	await page.goto('/cart');

	await page.getByTestId('checkout-name-input').fill('Olena Koval');
	await page.getByTestId('checkout-email-input').fill('olena@example.org');
	await page.getByTestId('checkout-phone-input').fill('+380671112233');
	await page.getByTestId('checkout-country-input').fill('Ukraine');
	await page.getByTestId('checkout-city-input').fill('Kyiv');
	await page.getByTestId('checkout-address-input').fill('Khreshchatyk 10, apt 4');
	await page.getByTestId('checkout-submit-btn').click();

	await expect(page.getByTestId('checkout-receipt-card').locator('.receipt-line')).toHaveCount(2);
});

test('the checkout form refuses to submit empty and announces validation errors', async ({
	page
}) => {
	await page.goto('/product/butterfly-tshirt');
	await page.getByTestId('product-size-m-btn').click();
	await page.getByTestId('add-to-cart-btn').click();
	await page.getByTestId('nav-cart-link').click();
	await expect(page).toHaveURL(/\/cart$/);

	await page.getByTestId('checkout-submit-btn').click();

	const errors = page.getByRole('alert');
	await expect(errors.first()).toBeVisible();
	await expect(await errors.count()).toBeGreaterThan(1);

	await expect(page.getByTestId('checkout-email-input')).toHaveAttribute('aria-invalid', 'true');
});

test('filtering narrows the catalog and survives a reload', async ({ page }) => {
	await page.goto('/');
	if ((await page.getByTestId('filter-category-tshirts-btn').count()) === 0) return;

	const all = await page.getByTestId('catalog-list').locator('article').count();
	expect(all).toBe(2);

	await page.getByTestId('filter-category-tshirts-btn').click();
	await expect(page).toHaveURL(/category=tshirts/);

	await expect.poll(() => page.getByTestId('catalog-list').locator('article').count()).toBe(1);

	await page.reload();
	await expect(page.getByTestId('filter-category-tshirts-btn')).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	expect(await page.getByTestId('catalog-list').locator('article').count()).toBe(1);
});

test('a favourite survives a reload', async ({ page }) => {
	await page.goto('/');

	await page.getByTestId('product-card-butterfly-tshirt-favorite-btn').click();
	await page.goto('/favorites');

	await expect(page.getByTestId('product-card-butterfly-tshirt-card')).toBeVisible();
});

test('header and footer keep their images after a navigation that changes depth', async ({
	page
}) => {
	await page.goto('/');

	await page.getByTestId('product-card-butterfly-tshirt-link').click();
	await expect(page).toHaveURL(/\/product\/butterfly-tshirt(?:\?color=[a-z]+)?$/);

	const unreachable = await page.evaluate(async () => {
		const images = [...document.querySelectorAll('header img, footer img')];
		const results = await Promise.all(
			images.map(async (img) => {
				const url = (img as HTMLImageElement).src;
				const status = await fetch(url, { method: 'HEAD' })
					.then((response) => response.status)
					.catch(() => 0);
				return { attribute: img.getAttribute('src'), status };
			})
		);
		return { total: images.length, bad: results.filter((r) => r.status !== 200) };
	});

	expect(unreachable.total).toBeGreaterThan(0);
	expect(unreachable.bad).toEqual([]);

	await page.locator('footer').scrollIntoViewIfNeeded();
	const logos = page.locator('footer .org-logos__img');
	await expect(logos).toHaveCount(1);

	for (const logo of await logos.all()) {
		await expect
			.poll(() => logo.evaluate((img) => (img as HTMLImageElement).naturalWidth))
			.toBeGreaterThan(0);
	}
});

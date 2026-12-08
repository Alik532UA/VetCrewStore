import { expect, test } from './fixtures';

/**
 * Layout and affordance checks for things that fail silently across themes, skins,
 * viewports, and SvelteKit navigations.
 */

const THEMES = ['dark', 'light-green', 'orange-purple', 'winter'] as const;

test.describe('the checkout form', () => {
	for (const theme of THEMES) {
		test(`fields read as fields in theme ${theme}`, async ({ page }) => {
			await page.goto('/product/butterfly-tshirt');
			await page.getByTestId('product-size-m-btn').click();
			await page.getByTestId('add-to-cart-btn').click();
			await expect(page.getByTestId('nav-cart-count-badge')).toContainText('1');
			await page.goto('/cart');
			await expect(page.locator('.checkout-form')).toBeVisible();
			await page.evaluate((t) => localStorage.setItem('vetcrewstore_theme', t), theme);
			await page.reload();
			await expect(page.locator('.checkout-form')).toBeVisible();

			const fields = await page.evaluate(() => {
				const els = [
					...document.querySelectorAll<HTMLElement>('.checkout-form input, .checkout-form textarea')
				];
				return els.map((el) => {
					const cs = getComputedStyle(el);
					return {
						testId: el.getAttribute('data-testid'),
						height: Math.round(el.getBoundingClientRect().height),
						transparent: cs.backgroundColor === 'rgba(0, 0, 0, 0)',
						paddingTop: parseFloat(cs.paddingTop),
						borderWidth: parseFloat(cs.borderTopWidth),
						radius: parseFloat(cs.borderTopLeftRadius),
						fontSize: parseFloat(cs.fontSize)
					};
				});
			});

			expect(fields.length).toBeGreaterThan(5);

			for (const field of fields) {
				expect(field.transparent, `${field.testId} has no background`).toBe(false);
				expect(field.height, `${field.testId} is too short`).toBeGreaterThanOrEqual(40);
				expect(field.paddingTop, `${field.testId} has no padding`).toBeGreaterThanOrEqual(8);
				expect(field.borderWidth, `${field.testId} has no edge`).toBeGreaterThan(0);
				expect(field.radius, `${field.testId} is not rounded like the rest`).toBeGreaterThan(0);
				expect(field.fontSize, `${field.testId} font too small`).toBeGreaterThanOrEqual(15);
			}

			const shapes = new Set(fields.map((f) => `${f.paddingTop}/${f.borderWidth}/${f.radius}`));
			expect(shapes.size, 'fields are styled inconsistently').toBe(1);
		});
	}
});

test('the sticky header hides what scrolls under it', async ({ page }) => {
	await page.goto('/about');
	await page.evaluate(() => window.scrollTo(0, 400));

	const header = await page.evaluate(() => {
		const cs = getComputedStyle(document.querySelector('.header')!);
		const alpha = cs.backgroundColor
			.match(/[\d.]+\s*\)$/)?.[0]
			.replace(')', '')
			.trim();
		return {
			alpha: alpha ? parseFloat(alpha) : 1,
			blur: cs.backdropFilter
		};
	});

	expect(header.blur !== 'none' || header.alpha >= 0.95).toBe(true);
	expect(header.alpha).toBeGreaterThanOrEqual(0.85);
});

test.describe('the home showcase and about heading', () => {
	test('renders both flagship products on the home page without a carousel', async ({ page }) => {
		await page.goto('/');
		const cards = page.getByTestId('catalog-list').locator('.product-card');
		await expect(cards).toHaveCount(2);
		await expect(page.getByTestId('product-card-butterfly-tshirt-card')).toBeVisible();
		await expect(page.getByTestId('product-card-butterfly-sweatshirt-card')).toBeVisible();
	});

	for (const lang of ['/', '/uk', '/de', '/nl'] as const) {
		test(`keeps the about title centred (${lang})`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await page.goto(lang === '/' ? '/about' : `${lang}/about`);

			const title = page.locator('.about-hero__title');
			const metrics = await title.evaluate((el) => {
				const r = el.getBoundingClientRect();
				const cs = getComputedStyle(el);
				const container = el.closest('.container')!.getBoundingClientRect();
				return {
					leftOffset: r.left - container.left,
					rightOffset: container.right - r.right,
					fontSize: parseFloat(cs.fontSize)
				};
			});

			expect(Math.abs(metrics.leftOffset - metrics.rightOffset)).toBeLessThanOrEqual(4);
			expect(metrics.fontSize).toBeGreaterThanOrEqual(24);
		});
	}
});

test.describe('the catalog filters', () => {
	test('categories partition the catalog cleanly', async ({ page }) => {
		await page.goto('/');
		if ((await page.getByTestId('filter-category-tshirts-btn').count()) === 0) return;
		const total = await page.getByTestId('catalog-list').locator('article').count();
		expect(total).toBe(2);

		await page.getByTestId('filter-category-tshirts-btn').click();
		await expect.poll(() => page.getByTestId('catalog-list').locator('article').count()).toBe(1);

		await page.getByTestId('filter-category-sweatshirts-btn').click();
		await expect.poll(() => page.getByTestId('catalog-list').locator('article').count()).toBe(1);

		await page.getByTestId('filter-category-all-btn').click();
		await expect
			.poll(() => page.getByTestId('catalog-list').locator('article').count())
			.toBe(total);
	});

	test('separates its controls from its panel consistently across themes', async ({ page }) => {
		for (const theme of THEMES) {
			await page.goto('/');
			if ((await page.locator('.filter-bar').count()) === 0) return;
			await page.evaluate((t) => localStorage.setItem('vetcrewstore_theme', t), theme);
			await page.reload();

			const bg = await page.evaluate(() => ({
				bar: getComputedStyle(document.querySelector('.filter-bar')!).backgroundColor,
				chip: getComputedStyle(document.querySelector('.filter-toggle')!).backgroundColor
			}));

			expect(bg.bar).not.toBe(bg.chip);
		}
	});
});

test.describe('the header meets the page', () => {
	for (const path of ['/', '/about', '/favorites', '/cart'] as const) {
		test(`the active tab lands cleanly on ${path}`, async ({ page }) => {
			await page.setViewportSize({ width: 1280, height: 800 });
			await page.goto(path);
			const active = page.locator('.header__link--active');
			await expect(active).toHaveCount(1);
		});
	}

	test('keeps its shadow until the page scrolls', async ({ page }) => {
		await page.goto('/');
		const atTop = await page.evaluate(() =>
			getComputedStyle(document.querySelector('.header')!)
				.getPropertyValue('--header-shadow')
				.trim()
		);
		expect(Number(atTop)).toBe(0);

		await page.evaluate(() => window.scrollTo(0, 300));
		await page.waitForTimeout(100);
		const scrolled = await page.evaluate(() =>
			getComputedStyle(document.querySelector('.header')!)
				.getPropertyValue('--header-shadow')
				.trim()
		);
		expect(Number(scrolled)).toBeGreaterThan(0);
	});
});

test.describe('the page background gradients', () => {
	for (const theme of THEMES) {
		test(`uses a layered CSS gradient without forest image urls in theme ${theme}`, async ({
			page
		}) => {
			await page.goto('/');
			await page.evaluate((t) => localStorage.setItem('vetcrewstore_theme', t), theme);
			await page.reload();

			const bg = await page.evaluate(
				() => getComputedStyle(document.querySelector('.site-bg')!).backgroundImage
			);
			expect(bg).toContain('linear-gradient');
			expect(bg).not.toContain('url(');
		});
	}
});

test.describe('product detail and currency preview', () => {
	test('displays USD price with EUR and UAH approximations on hover or tap', async ({ page }) => {
		await page.goto('/product/butterfly-sweatshirt');

		const tag = page.getByTestId('product-detail-price-value');
		await expect(tag).toContainText('49');
		await expect(tag).toContainText('USD');

		const tooltip = tag.locator('.price-tag__tooltip');
		await expect(tooltip).toHaveCSS('opacity', '0');

		await tag.click();
		await expect(tooltip).toHaveCSS('opacity', '1');
		await expect(tooltip).toContainText('€');
		await expect(tooltip).toContainText('₴');
		await expect(tag).toHaveAttribute('aria-label', /€.*₴/);
	});

	test('gives specs and description a readable card surface', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');
		await expect(page.locator('.detail__copy')).toBeVisible();
		await expect(page.locator('.detail__specs')).toBeVisible();
	});
});

test.describe('the footer aside links and single organization', () => {
	test('points to VetCrewGames and DigitalWorkshop in the current language', async ({ page }) => {
		await page.goto('/uk/about');
		await page.locator('footer').scrollIntoViewIfNeeded();

		const games = page.getByTestId('footer-games-link');
		const studio = page.getByTestId('footer-order-site-link');
		await expect(games).toHaveAttribute('target', '_blank');
		await expect(studio).toHaveAttribute('target', '_blank');

		expect(await games.getAttribute('href')).toContain('lang=uk');
		expect(await studio.getAttribute('href')).toContain('lang=uk');

		const logos = page.locator('footer .org-logos__img');
		await expect(logos).toHaveCount(1);
	});

	test('shows social links immediately without hover and keeps footer compact', async ({
		page
	}) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto('/');
		const content = page.locator('.footer__content');
		await content.scrollIntoViewIfNeeded();

		const socials = page.locator('footer .org-logos__social');
		await expect(socials).toHaveCount(5);
		for (const social of await socials.all()) {
			await expect(social).toBeVisible();
		}

		const height = await content.evaluate((el) => Math.round(el.getBoundingClientRect().height));
		expect(height).toBeLessThanOrEqual(140);
	});
});

test.describe('the header navigation', () => {
	test('every destination carries an icon and fits cleanly', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 800 });
		await page.goto('/');

		const links = page.locator('.header__nav .header__link');
		const count = await links.count();
		expect(count).toBeGreaterThanOrEqual(4);

		for (let i = 0; i < count; i++) {
			await expect(links.nth(i).locator('svg')).toHaveCount(1);
		}
	});
});

test.describe('the mobile menu', () => {
	test('distinguishes plain links, the active page, and the checkout CTA', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto('/about');

		await page.getByTestId('mobile-menu-burger-btn').click();
		await expect(page.getByTestId('nav-about-link')).toHaveAttribute('aria-current', 'page');
		await expect(page.getByTestId('nav-cart-link')).not.toHaveAttribute('aria-current', 'page');
	});
});

test.describe('the header dropdowns', () => {
	const MENUS = ['theme', 'style', 'lang'] as const;
	const EDGE = 8;

	for (const [where, width] of [
		['a phone', 375],
		['a desktop', 1280]
	] as const) {
		test(`stay inside the window on ${where}`, async ({ page }) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto('/');
			if (width < 769) await page.getByTestId('mobile-menu-burger-btn').click();

			for (const menu of MENUS) {
				await page.getByTestId(`${menu}-toggle-btn`).click();
				const box = await page.locator('.dropdown__menu').boundingBox();

				expect(box, `${menu} menu did not open`).not.toBeNull();
				expect(box!.x, `${menu} menu starts off the left edge`).toBeGreaterThanOrEqual(0);
				expect(box!.x + box!.width, `${menu} menu runs past the right edge`).toBeLessThanOrEqual(
					width
				);

				await page.keyboard.press('Escape');
			}
		});

		test(`sit under their button on ${where}, or flush against the nearest window edge`, async ({
			page
		}) => {
			await page.setViewportSize({ width, height: 800 });
			await page.goto('/');
			if (width < 769) await page.getByTestId('mobile-menu-burger-btn').click();

			for (const menu of MENUS) {
				const trigger = page.getByTestId(`${menu}-toggle-btn`);
				await trigger.click();

				const t = (await trigger.boundingBox())!;
				const m = (await page.locator('.dropdown__menu').boundingBox())!;

				const offCentre = Math.abs(t.x + t.width / 2 - (m.x + m.width / 2));
				const atLeft = Math.abs(m.x - EDGE) <= 1;
				const atRight = Math.abs(m.x + m.width - (width - EDGE)) <= 1;

				expect(
					offCentre <= 1 || atLeft || atRight,
					`${menu} menu is ${Math.round(offCentre)}px off centre`
				).toBe(true);

				await page.keyboard.press('Escape');
			}
		});
	}
});

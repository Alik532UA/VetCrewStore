import { expect, test, type Page, blockAnalytics } from './fixtures';

/**
 * Saving a merch item to Favorites, header counters, flying hearts, and removing
 * items without layout glitches or motion regressions.
 */

const SEED = ['butterfly-tshirt', 'butterfly-sweatshirt'];

async function seedFavourites(page: Page, slugs: string[]) {
	await page.addInitScript((list) => {
		try {
			localStorage.setItem('vetcrewstore_favorites', JSON.stringify(list));
		} catch {
			/* private mode — assertions below report if seed failed */
		}
	}, slugs);
}

test.describe("a product's own page", () => {
	test('offers a way to keep the product, and says which state it is in', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');

		const button = page.getByTestId('detail-favorite-btn');
		await expect(button).toBeVisible();
		await expect(button).toHaveAttribute('aria-pressed', 'false');

		await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'true');
		await expect(page.getByTestId('nav-favorites-link')).toContainText('1');

		const savedLabel = await button.getAttribute('aria-label');
		await button.click();
		await expect(button).toHaveAttribute('aria-pressed', 'false');
		expect(savedLabel).toBeTruthy();
	});

	test('the button sits beside the name and meets touch target size', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');

		const button = page.getByTestId('detail-favorite-btn');
		const nameBox = await page.locator('.detail__name').boundingBox();
		const buttonBox = await button.boundingBox();
		expect(buttonBox!.x).toBeGreaterThan(nameBox!.x);

		expect(
			await page.locator('.detail__aside-actions [data-testid="detail-favorite-btn"]').count()
		).toBe(0);

		// WCAG 2.5.8 + project 44px target standard
		expect(buttonBox!.width).toBeGreaterThanOrEqual(44);
		expect(buttonBox!.height).toBeGreaterThanOrEqual(44);
	});

	test('the choice survives a reload', async ({ page }) => {
		await page.goto('/product/butterfly-sweatshirt');
		await page.getByTestId('detail-favorite-btn').click();
		await page.reload();
		await expect(page.getByTestId('detail-favorite-btn')).toHaveAttribute('aria-pressed', 'true');
	});
});

test.describe('the header on a phone', () => {
	test('offers Favorites in the bar, but only once something is saved', async ({ page }) => {
		await page.setViewportSize({ width: 480, height: 900 });
		await page.goto('/catalog');
		await expect(page.getByTestId('header-favorites-mobile-link')).toHaveCount(0);

		await page.locator('button[data-testid$="-favorite-btn"]').first().click();

		const link = page.getByTestId('header-favorites-mobile-link');
		await expect(link).toBeVisible();
		await expect(link).toContainText('1');
		await expect(link).toHaveAttribute('aria-label', /1$/);
		await expect(page.locator('[data-testid="nav-favorites-link"]')).toHaveCount(1);
	});

	test('the bar link is a phone thing — the wide layout has its own', async ({ page }) => {
		await page.setViewportSize({ width: 1280, height: 900 });
		await page.goto('/catalog');
		await page.locator('button[data-testid$="-favorite-btn"]').first().click();

		await expect(page.getByTestId('nav-favorites-link')).toBeVisible();
		await expect(page.getByTestId('header-favorites-mobile-link')).toBeHidden();
	});
});

test.describe('the hearts that fly to the counter', () => {
	test('leave the button that was pressed and clear up after themselves', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');
		await page.getByTestId('detail-favorite-btn').click();

		const layer = page.locator('.fly-to-favorites');
		await expect(layer).toBeAttached();

		const running = await layer.evaluate(
			(el) =>
				[...el.querySelectorAll('.fly-to-favorites__heart')].filter(
					(h) => h.getAnimations().length > 0
				).length
		);
		expect(running).toBeGreaterThan(0);

		await expect(layer).not.toBeAttached({ timeout: 5000 });
	});

	test('turn from red into the theme colour on the way', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');

		const tokens = await page.evaluate(() => {
			const resolve = (value: string) => {
				const probe = document.createElement('span');
				probe.style.color = value;
				document.body.append(probe);
				const resolved = getComputedStyle(probe).color;
				probe.remove();
				return resolved;
			};
			const root = getComputedStyle(document.documentElement);
			return {
				red: resolve(root.getPropertyValue('--color-error').trim()),
				accent: resolve(root.getPropertyValue('--color-primary').trim())
			};
		});
		expect(tokens.red).not.toBe(tokens.accent);

		const { frames: trace, duration } = await page.evaluate(async () => {
			(document.querySelector('[data-testid="detail-favorite-btn"]') as HTMLElement).click();
			const frames: { ms: number; colour: string }[] = [];
			const started = performance.now();
			let duration = 0;
			return await new Promise<{ frames: typeof frames; duration: number }>((resolve) => {
				const tick = () => {
					const heart = document.querySelector('.fly-to-favorites__heart');
					const elapsed = performance.now() - started;
					if (!heart || elapsed > 2500) return resolve({ frames, duration });
					duration ||= Number(heart.getAnimations()[0]?.effect?.getTiming().duration ?? 0);
					frames.push({ ms: elapsed, colour: getComputedStyle(heart).color });
					requestAnimationFrame(tick);
				};
				requestAnimationFrame(tick);
			});
		});

		expect(duration).toBeGreaterThan(0);
		expect(trace.length).toBeGreaterThan(10);
		expect(trace[0].colour).toBe(tokens.red);
		expect(trace[trace.length - 1].colour).toBe(tokens.accent);

		const blended = trace.filter((f) => f.colour !== tokens.red && f.colour !== tokens.accent);
		expect(blended.length).toBeGreaterThan(2);

		const settled = trace.find((f) => f.colour === tokens.accent)!;
		const share = settled.ms / duration;
		expect(share).toBeGreaterThan(0.1);
		expect(share).toBeLessThan(0.4);
	});

	test('are big enough to see, and readable over whatever they cross', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');
		await page.getByTestId('detail-favorite-btn').click();

		const heart = await page
			.locator('.fly-to-favorites__heart')
			.first()
			.evaluate((el) => {
				const style = getComputedStyle(el);
				return { shadow: style.textShadow, size: style.fontSize };
			});

		expect(heart.shadow).not.toBe('none');
		expect(parseFloat(heart.size)).toBeGreaterThanOrEqual(24);
	});

	test('take long enough to be followed', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');
		await page.getByTestId('detail-favorite-btn').click();

		const timing = await page
			.locator('.fly-to-favorites__heart')
			.first()
			.evaluate((el) => el.getAnimations()[0].effect!.getTiming().duration);
		expect(Number(timing)).toBeGreaterThanOrEqual(800);
	});

	test('do not fly on the way out — that would point the wrong way', async ({ page }) => {
		await seedFavourites(page, ['butterfly-tshirt']);
		await page.goto('/product/butterfly-tshirt');
		await expect(page.getByTestId('detail-favorite-btn')).toHaveAttribute('aria-pressed', 'true');

		await page.evaluate(() => {
			const seen = { flew: false };
			(window as unknown as { __flight: typeof seen }).__flight = seen;
			new MutationObserver((records) => {
				for (const record of records) {
					for (const node of record.addedNodes) {
						if (node instanceof HTMLElement && node.classList.contains('fly-to-favorites')) {
							seen.flew = true;
						}
					}
				}
			}).observe(document.body, { childList: true });
		});

		await page.getByTestId('detail-favorite-btn').click();
		await expect(page.getByTestId('detail-favorite-btn')).toHaveAttribute('aria-pressed', 'false');
		await page.waitForTimeout(300);

		const flew = await page.evaluate(
			() => (window as unknown as { __flight: { flew: boolean } }).__flight.flew
		);
		expect(flew).toBe(false);
	});
});

test.describe('letting one go', () => {
	test('the card fades while the other glides into place', async ({ page }) => {
		await seedFavourites(page, SEED);
		await page.goto('/favorites');

		const cells = page.locator('.favs-grid__cell');
		await expect(cells).toHaveCount(SEED.length);

		const sample = () =>
			page.evaluate(() => {
				const all = [...document.querySelectorAll<HTMLElement>('.favs-grid__cell')];
				const leaving = all.find((c) => getComputedStyle(c).position === 'absolute');
				const inFlow = all.filter((c) => c !== leaving);
				return {
					lastX: inFlow.at(-1) ? Math.round(inFlow.at(-1)!.getBoundingClientRect().left) : null,
					leavingIsOutOfFlow: !!leaving,
					leavingOpacity: leaving ? Number(getComputedStyle(leaving).opacity) : null
				};
			});

		const before = await sample();
		await page.locator('.favs-grid__cell button[data-testid$="-favorite-btn"]').first().click();

		const frames = [];
		for (let i = 0; i < 8; i++) {
			frames.push(await sample());
			await page.waitForTimeout(45);
		}

		expect(frames[0].leavingIsOutOfFlow).toBe(true);

		const opacities = frames.map((f) => f.leavingOpacity).filter((o): o is number => o !== null);
		expect(opacities.length).toBeGreaterThan(2);
		expect(Math.min(...opacities)).toBeLessThan(0.9);

		await expect(cells).toHaveCount(SEED.length - 1);
		const after = await sample();
		expect(after.lastX).not.toBe(before.lastX);
	});
});

test.describe('with reduced motion asked for', () => {
	test('nothing flies and nothing glides — the state still changes', async ({ browser }) => {
		const context = await browser.newContext({ reducedMotion: 'reduce' });
		await blockAnalytics(context);
		const page = await context.newPage();

		await seedFavourites(page, SEED);
		await page.goto('/favorites');
		await expect(page.locator('.favs-grid__cell')).toHaveCount(2);

		await page.locator('.favs-grid__cell button[data-testid$="-favorite-btn"]').first().click();

		await page.waitForTimeout(80);
		expect(await page.locator('.fly-to-favorites').count()).toBe(0);
		await expect(page.locator('.favs-grid__cell')).toHaveCount(1);

		await context.close();
	});
});

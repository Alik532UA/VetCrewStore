import { expect, test } from './fixtures';

/**
 * The pause on hover is the one part of the toast that unit tests can only
 * approximate: :hover cannot be produced by a synthetic event, so the CSS half of
 * the pause needs a real pointer (WCAG 2.2.1 Timing Adjustable).
 */

async function triggerEmailToast(page: import('@playwright/test').Page) {
	await page.goto('/checkout?stand=messengers');
	const org = page.getByTestId('footer-org-vetcrew-link');
	await org.scrollIntoViewIfNeeded();
	await org.hover();
	await page.getByTestId('footer-org-vetcrew-mail-link').click();
}

test('clicking the store email copies it and offers to open the mail app', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await triggerEmailToast(page);

	const toast = page.getByTestId('toast-success-toast');
	await expect(toast).toBeVisible();
	await expect(toast).toContainText('vet.crew.cooperation@gmail.com');
	await expect(page.getByTestId('toast-action-btn')).toBeVisible();

	await expect(page).toHaveURL(/\/checkout\?stand=messengers$/);

	const clipboard = await page.evaluate(() => navigator.clipboard.readText());
	expect(clipboard).toBe('vet.crew.cooperation@gmail.com');
});

test('the countdown stops under a real pointer and resumes after it leaves', async ({
	page,
	context
}) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	await triggerEmailToast(page);

	const toast = page.getByTestId('toast-success-toast');
	await expect(toast).toBeVisible();

	await toast.hover();
	await page.waitForTimeout(8000);
	await expect(toast).toBeVisible();

	const progress = toast.locator('.toast__progress');
	await expect(progress).toHaveCSS('animation-play-state', 'paused');

	await page.mouse.move(0, 0);
	await expect(toast).toBeHidden({ timeout: 10_000 });
});

test('the toast is announced rather than only shown', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-write']);
	await triggerEmailToast(page);

	await expect(page.getByTestId('toast-success-toast')).toHaveAttribute('role', 'status');
	await expect(page.locator('.toast__progress')).toHaveAttribute('aria-hidden', 'true');
});

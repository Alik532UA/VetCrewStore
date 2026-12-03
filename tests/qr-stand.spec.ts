import { expect, test } from './fixtures';

test.describe('QR handoff and stand mode', () => {
	test('product QR button opens the store QR modal', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt');

		const qrBtn = page.getByTestId('product-qr-btn');
		await expect(qrBtn).toBeVisible();
		await qrBtn.click();

		const overlay = page.getByTestId('qr-modal-overlay');
		await expect(overlay).toBeVisible();
		await expect(page.getByTestId('qr-code-container').locator('img')).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(overlay).toBeHidden();
	});

	test('?stand=qr intercepts header Order CTA into the QR modal', async ({ page }) => {
		await page.goto('/product/butterfly-tshirt?stand=qr');
		await page.getByTestId('nav-checkout-link').click();
		await expect(page.getByTestId('qr-modal-overlay')).toBeVisible();
		await page.getByTestId('qr-modal-close-btn').click();
		await expect(page.getByTestId('qr-modal-overlay')).toBeHidden();
	});
});

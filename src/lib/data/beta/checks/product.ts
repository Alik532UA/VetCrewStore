import type { BetaCheck } from '../types';

export const productChecks: readonly BetaCheck[] = [
	{
		id: 'product_1',
		category: { uk: 'Розмір і кошик', en: 'Size & Cart' },
		text: {
			uk: 'Оберіть розмір L і натисніть «Додати в кошик». Лічильник кошика в шапці мусить збільшитися, а текст кнопки — показувати обраний розмір.',
			en: 'Pick size L and press «Add to Cart». The header cart counter must increase and the button label must show the chosen size.'
		},
		steps: {
			uk: [
				'На головній сторінці відкрийте картку будь-якого товару.',
				'На сторінці товару оберіть розмір L і натисніть кнопку «Додати в кошик».',
				'Звірте, що лічильник біля «Кошик» у шапці зріс і на кнопці видно обраний розмір.'
			],
			en: [
				'Open any product card from the storefront.',
				'Select size L and click «Add to Cart».',
				'Confirm the header cart counter incremented and the button shows the selected size.'
			]
		},
		testid: 'add-to-cart-btn',
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'product_2',
		category: { uk: 'Ціна', en: 'Price' },
		text: {
			uk: 'Наведіть або натисніть на ціну в USD на сторінці товару. Орієнтовні ціни в EUR та UAH не мусять обрізатися краєм екрана на телефоні.',
			en: 'Hover or tap the USD price on the product page. Approximate EUR and UAH values must NOT clip past the screen edge on mobile.'
		},
		testid: 'product-price-section',
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'product_3',
		category: { uk: 'QR-код', en: 'QR code' },
		text: {
			uk: 'Натисніть кнопку QR біля «Додати в кошик». Мусить відкритися модалка з QR-кодом на цей товар.',
			en: 'Press the QR button beside «Add to Cart». A modal with a QR code for this product must open.'
		},
		testid: 'product-qr-btn',
		coverage: 'covered',
		test: 'tests/qr-stand.spec.ts'
	},
	{
		id: 'product_4',
		category: { uk: 'Фото', en: 'Photo' },
		text: {
			uk: 'Перевірте кадрування фото товару на комп’ютері та телефоні: голова моделі та зелений метелик на грудях мусять бути повністю в кадрі.',
			en: 'Check product photo framing on desktop and mobile: the model’s head and the green butterfly print must stay cleanly in frame.'
		},
		coverage: 'manual'
	}
];

import type { BetaCheck } from '../types';

export const cartChecks: readonly BetaCheck[] = [
	{
		id: 'cart_1',
		category: { uk: 'Кількість', en: 'Quantity' },
		text: {
			uk: 'Додайте один товар двох різних розмірів (наприклад, M і L). У кошику мусить бути два окремі рядки з коректною сумою за кожен.',
			en: 'Add the same product in two different sizes (e.g. M and L). The cart must show two separate lines with accurate subtotals.'
		},
		coverage: 'manual'
	},
	{
		id: 'cart_2',
		category: { uk: 'Перевірка', en: 'Check' },
		text: {
			uk: 'Перезавантажте сторінку з товарами в кошику. Кошик НЕ мусить обнулитися.',
			en: 'Reload the page with items in the cart. The cart must NOT reset to empty.'
		},
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'cart_3',
		category: { uk: 'Оформлення', en: 'Checkout' },
		text: {
			uk: 'Натисніть «Оформити замовлення» в підсумку кошика. Мусить відкритися форма замовлення на сайті з тими самими товарами.',
			en: 'Press «Proceed to order» in the cart summary. The on-site checkout page must open with the same items.'
		},
		testid: 'cart-checkout-link',
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	}
];

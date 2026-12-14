import type { BetaCheck } from '../types';

export const cartChecks: readonly BetaCheck[] = [
	{
		id: 'cart_1',
		category: { uk: 'Кількість', en: 'Quantity' },
		text: {
			uk: 'Додайте один товар двох різних розмірів (наприклад, M і L). У кошику мусить бути два окремі рядки із сумою «ціна × кількість» за кожен.',
			en: 'Add the same product in two different sizes (e.g. M and L). The cart must show two separate lines with unit price × quantity subtotals.'
		},
		steps: {
			uk: [
				'Відкрийте сторінку товару, виберіть розмір M і натисніть «Додати в кошик».',
				'Перемкніть розмір на L і знову натисніть «Додати в кошик».',
				'Натисніть «Кошик» у шапці й переконайтеся, що показані два окремі рядки з точними сумами.'
			],
			en: [
				'Open a product page, select size M, and press «Add to Cart».',
				'Switch to size L and press «Add to Cart» again.',
				'Open «Cart» in the header and confirm two separate lines with calculated subtotals.'
			]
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
		category: { uk: 'Валідація', en: 'Validation' },
		text: {
			uk: 'Натисніть «Підтвердити замовлення» з порожніми полями в кошику. Замовлення НЕ мусить відправитися; біля обов’язкових полів мають з’явитися підказки.',
			en: 'Press «Confirm Order» with empty fields in the cart. The order must NOT submit and validation errors must appear beside required fields.'
		},
		steps: {
			uk: [
				'Додайте будь-який товар у кошик і відкрийте сторінку «Кошик».',
				'Лишіть обов’язкові поля («Ім’я та прізвище», «Email» тощо) порожніми й натисніть «Підтвердити замовлення».',
				'Переконайтеся, що замовлення не створилося, а під полями з’явилися підказки.'
			],
			en: [
				'Add any item to the cart and open «Cart».',
				'Leave required fields empty and click «Confirm Order».',
				'Verify the form blocks submission and displays field-level hints.'
			]
		},
		testid: 'checkout-submit-btn',
		negative: true,
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'cart_4',
		category: { uk: 'Квитанція', en: 'Receipt' },
		text: {
			uk: 'Заповніть усі обов’язкові поля в кошику та натисніть «Підтвердити замовлення». На екрані мусить з’явитися номер замовлення у форматі VCS-... та кнопка копіювання деталей без переходу на сторонні сервіси.',
			en: 'Fill all required fields in the cart and confirm. A VCS-... order reference and copy button must appear on the page without leaving the site.'
		},
		steps: {
			uk: [
				'Відкрийте «Кошик» із доданим товаром і заповніть «Ім’я та прізвище», «Email», «Номер телефону», «Країна», «Місто» й «Адреса доставки / відділення».',
				'Натисніть «Підтвердити замовлення».',
				'Перевірте номер замовлення формату VCS-... і кнопку копіювання деталей на цій самій сторінці.'
			],
			en: [
				'Open «Cart» with an item and fill in all required shipping and contact fields.',
				'Click «Confirm Order».',
				'Verify a VCS-... order number and a copy-details button appear on the same page.'
			]
		},
		testid: 'checkout-submit-btn',
		coverage: 'manual'
	}
];

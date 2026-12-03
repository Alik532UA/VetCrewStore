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
		category: { uk: 'Валідація', en: 'Validation' },
		text: {
			uk: 'Натисніть «Підтвердити замовлення» з порожніми полями в кошику. Замовлення НЕ мусить відправитися; біля обов’язкових полів мають з’явитися підказки.',
			en: 'Press «Confirm Order» with empty fields in the cart. The order must NOT submit and validation errors must appear beside required fields.'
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
			uk: 'Заповніть форму в кошику коректно та підтвердіть замовлення. На екрані мусить з’явитися номер замовлення у форматі VCS-... та кнопка копіювання деталей без переходу на сторонні сервіси.',
			en: 'Fill the form in the cart validly and confirm. A VCS-... order reference and copy button must appear on the page without leaving the site.'
		},
		coverage: 'manual'
	}
];

import type { BetaCheck } from '../types';

export const checkoutChecks: readonly BetaCheck[] = [
	{
		id: 'checkout_1',
		category: { uk: 'Валідація', en: 'Validation' },
		text: {
			uk: 'Натисніть «Підтвердити замовлення» з порожніми полями. Замовлення НЕ мусить відправитися; біля обов’язкових полів мають з’явитися підказки.',
			en: 'Press «Confirm Order» with empty fields. The order must NOT submit and validation errors must appear beside required fields.'
		},
		testid: 'checkout-submit-btn',
		negative: true,
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'checkout_2',
		category: { uk: 'Квитанція', en: 'Receipt' },
		text: {
			uk: 'Заповніть форму коректно та підтвердіть замовлення. На екрані мусить з’явитися номер замовлення у форматі VCS-... та кнопка копіювання деталей без переходу на сторонні сервіси.',
			en: 'Fill the form validly and confirm. A VCS-... order reference and copy button must appear on the page without leaving the site.'
		},
		coverage: 'manual'
	}
];

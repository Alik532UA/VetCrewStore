import type { BetaCheck } from '../types';

export const aboutChecks: readonly BetaCheck[] = [
	{
		id: 'about_1',
		category: { uk: 'Прапори', en: 'Flags' },
		text: {
			uk: 'Перевірте блок доставки на сторінці «Про нас». Чотири прапори мусять бути кольоровими картинками однакового розміру, а не тонкими смужками.',
			en: 'Check the shipping block on the About page. The four flags must be colour images of the same size, not thin strips.'
		},
		coverage: 'covered',
		test: 'tests/ui.spec.ts'
	},
	{
		id: 'about_2',
		category: { uk: 'Зміст', en: 'Content' },
		text: {
			uk: 'Натисніть будь-який прапор на сторінці «Про нас». Мова мусить перемкнутися без виходу з цієї сторінки, і на ній НЕ мусить бути карток товарів.',
			en: 'Press any flag on the About page. The language must switch without leaving the page, and product cards must NOT appear here.'
		},
		testid: 'about-flag-uk-link',
		negative: true,
		coverage: 'manual'
	}
];

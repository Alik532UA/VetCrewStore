import type { BetaCheck } from '../types';

export const homeChecks: readonly BetaCheck[] = [
	{
		id: 'home_1',
		category: { uk: 'Вітрина', en: 'Showcase' },
		text: {
			uk: 'Перевірте обидві картки товарів на головній. Фото футболки та світшота мусять відображатися рівно в 2 колонки на комп’ютері та в 1 на телефоні, без нескінченної каруселі.',
			en: 'Check both product cards on the home page. T-shirt and sweatshirt photos must appear in 2 columns on desktop and 1 on mobile, with no endless carousel.'
		},
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'home_2',
		category: { uk: 'Ціни', en: 'Prices' },
		text: {
			uk: 'Наведіть курсор на ціну в USD на будь-якій картці. Мусить з’явитися підказка з орієнтовними сумами в EUR та UAH.',
			en: 'Hover over the USD price on any card. A tooltip with approximate EUR and UAH amounts must appear.'
		},
		coverage: 'manual'
	},
	{
		id: 'home_3',
		category: { uk: 'Перехід', en: 'Navigation' },
		text: {
			uk: 'Натисніть «Перейти в каталог». Мусить відкритися сторінка каталогу з фільтрами.',
			en: 'Press «Browse Catalog». The catalog page with filters must open.'
		},
		testid: 'featured-catalog-link',
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'home_4',
		category: { uk: 'Про нас', en: 'About' },
		text: {
			uk: 'Прокрутіть до секції про магазин. Чотири прапори мусять бути кольоровими картинками однакового розміру, а не смужками.',
			en: 'Scroll to the about section. The four flags must be colour images of the same size, not thin strips.'
		},
		coverage: 'covered',
		test: 'tests/ui.spec.ts'
	}
];

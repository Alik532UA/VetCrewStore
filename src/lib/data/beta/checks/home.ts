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
		category: { uk: 'Фільтри', en: 'Filters' },
		text: {
			uk: 'Натисніть фільтр категорії «Футболки» на головній вітрині. У списку мусить лишитися лише футболка, а світшот — зникнути.',
			en: 'Press the «T-Shirts» category filter on the home storefront. Only the t-shirt must remain and the sweatshirt must disappear.'
		},
		steps: {
			uk: [
				'Відкрийте головну вітрину та прокрутіть до панелі фільтрів.',
				'У групі «Категорія» натисніть «Футболки».',
				'Переконайтеся, що у списку залишилися лише футболки, а світшоти зникли.'
			],
			en: [
				'Open the home storefront and scroll to the filter bar.',
				'In the «Category» group, press «T-Shirts».',
				'Verify only t-shirts remain in the list and sweatshirts disappear.'
			]
		},
		testid: 'filter-category-tshirts-btn',
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'home_4',
		category: { uk: 'Фільтри', en: 'Filters' },
		text: {
			uk: 'Натисніть «Усі» у фільтрі категорій, щоб повернути повний список товарів і перевірити, що в URL не лишилося зайвих параметрів.',
			en: 'Press «All» in the category filter to restore the full product list and verify no stale filter parameter remains in the URL.'
		},
		steps: {
			uk: [
				'Після вибору «Футболки» натисніть кнопку «Усі» у групі «Категорія».',
				'Переконайтеся, що повернувся повний список товарів (включно зі світшотами).',
				'Перевірте адресний рядок браузера: зайвих параметрів фільтра в URL немає.'
			],
			en: [
				'With «T-Shirts» active, press the «All» button in the «Category» group.',
				'Verify the full product list returns (including sweatshirts).',
				'Check the browser address bar to ensure no stale filter query parameters remain.'
			]
		},
		testid: 'filter-category-all-btn',
		coverage: 'manual'
	}
];

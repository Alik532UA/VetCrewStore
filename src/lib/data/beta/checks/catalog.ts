import type { BetaCheck } from '../types';

export const catalogChecks: readonly BetaCheck[] = [
	{
		id: 'catalog_1',
		category: { uk: 'Фільтри', en: 'Filters' },
		text: {
			uk: 'Натисніть фільтр категорії «Футболки». У списку мусить лишитися лише футболка, а світшот — зникнути.',
			en: 'Press the «T-Shirts» category filter. Only the t-shirt must remain and the sweatshirt must disappear.'
		},
		testid: 'filter-category-tshirts-btn',
		coverage: 'covered',
		test: 'tests/journey.spec.ts'
	},
	{
		id: 'catalog_2',
		category: { uk: 'Пошук', en: 'Search' },
		text: {
			uk: 'Введіть у пошук неіснуюче слово. Сторінка мусить показати повідомлення про порожній результат, а НЕ порожню білу дірку.',
			en: 'Type a non-existent word in search. The page must show an empty-results message rather than a blank area.'
		},
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'catalog_3',
		category: { uk: 'Розміри', en: 'Sizes' },
		text: {
			uk: 'Натисніть розмір «M» і перевірте, що в адресі сторінки з’явився параметр фільтра і він лишається після перезавантаження.',
			en: 'Press size «M» and verify the filter parameter appears in the URL and survives a reload.'
		},
		testid: 'filter-size-m-btn',
		coverage: 'manual'
	}
];

import type { BetaCheck } from '../types';

export const favoriteChecks: readonly BetaCheck[] = [
	{
		id: 'favorites_1',
		category: { uk: 'Обране', en: 'Favorites' },
		text: {
			uk: 'Додайте товар в обране на головній і відкрийте сторінку обраного. Потім зніміть сердечко — картка мусить плавно зникнути, а при порожньому списку з’явитися кнопка каталогу.',
			en: 'Add a product to favorites on the home page and open favorites. Then remove the heart — the card must animate out and show the catalog button when empty.'
		},
		coverage: 'covered',
		test: 'tests/favorites.spec.ts'
	},
	{
		id: 'favorites_2',
		category: { uk: 'Порожньо', en: 'Empty state' },
		text: {
			uk: 'При порожньому списку обраного згадок про котів або собак бути НЕ мусить.',
			en: 'When favorites are empty there must be NO mentions of cats or dogs.'
		},
		negative: true,
		coverage: 'manual'
	}
];

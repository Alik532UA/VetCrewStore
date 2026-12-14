import type { BetaCheck } from '../types';

export const favoriteChecks: readonly BetaCheck[] = [
	{
		id: 'favorites_1',
		category: { uk: 'Обране', en: 'Favorites' },
		text: {
			uk: 'Додайте товар в обране на головній і відкрийте сторінку обраного. Потім зніміть сердечко — картка мусить плавно зникнути, а при порожньому списку з’явитися кнопка каталогу.',
			en: 'Add a product to favorites on the home page and open favorites. Then remove the heart — the card must animate out and show the catalog button when empty.'
		},
		steps: {
			uk: [
				'На головній сторінці натисніть сердечко на будь-якій картці товару.',
				'Перейдіть на сторінку «Обране» через посилання в шапці.',
				'Натисніть на заповнене сердечко на картці й перевірте, що з’явився порожній екран із кнопкою переходу до каталогу.'
			],
			en: [
				'Click the heart icon on a product card on the home page.',
				'Open «Favorites» from the header.',
				'Click the heart again to remove it and confirm the empty-state catalog button appears.'
			]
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

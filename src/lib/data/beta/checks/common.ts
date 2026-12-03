import type { BetaCheck } from '../types';

export const commonChecks: readonly BetaCheck[] = [
	{
		id: 'common_1',
		category: { uk: 'Тема', en: 'Theme' },
		text: {
			uk: 'Натисніть кнопку теми в шапці. Мусить відкритися список із чотирьох тем із позначеною поточною; вибір теми одразу міняє кольори сторінки.',
			en: 'Press the theme button in the header. A list of four themes must open with the current one marked; picking one changes the page colours at once.'
		},
		testid: 'theme-toggle-btn',
		coverage: 'covered',
		test: 'tests/ui.spec.ts'
	},
	{
		id: 'common_2',
		category: { uk: 'Тема', en: 'Theme' },
		text: {
			uk: 'Оберіть тему, перезавантажте сторінку клавішею F5. Обрана тема мусить лишитися; білого спалаху між завантаженням і кольорами бути НЕ мусить.',
			en: 'Pick a theme, then reload with F5. The theme must survive, and there must be NO white flash between the load and the colours.'
		},
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'common_3',
		category: { uk: 'Тема', en: 'Theme' },
		text: {
			uk: 'Пройдіть усі чотири теми на цій сторінці. У кожній усі написи мусять читатися; напису, що зливається з тлом, бути НЕ мусить.',
			en: 'Walk through all four themes on this page. Every label must stay readable in each; no label may blend into its background.'
		},
		negative: true,
		coverage: 'covered',
		test: 'tests/a11y.spec.ts'
	},
	{
		id: 'common_4',
		category: { uk: 'Вигляд', en: 'Style' },
		text: {
			uk: 'Натисніть кнопку вигляду. Мусить бути рівно два варіанти; перемикання міняє форму кутів у кнопок і карток, а кольори лишає ті самі.',
			en: 'Press the style button. There must be exactly two options; switching changes the corner shapes of buttons and cards and leaves the colours alone.'
		},
		testid: 'style-toggle-btn',
		coverage: 'covered',
		test: 'tests/skin-overrides.spec.ts'
	},
	{
		id: 'common_5',
		category: { uk: 'Мова', en: 'Language' },
		text: {
			uk: 'Натисніть кнопку мови й оберіть українську. Адреса мусить початися з /uk/, а всі підписи стати українськими — включно з шапкою й підвалом.',
			en: 'Press the language button and pick Ukrainian. The address must start with /uk/ and every label must turn Ukrainian — header and footer included.'
		},
		testid: 'lang-toggle-btn',
		coverage: 'covered',
		test: 'tests/i18n.spec.ts'
	},
	{
		id: 'common_6',
		category: { uk: 'Мова', en: 'Language' },
		text: {
			uk: 'Оберіть німецьку, потім нідерландську. Англійських рядків серед підписів лишитися НЕ мусить.',
			en: 'Pick German, then Dutch. No English strings may be left among the labels.'
		},
		testid: 'lang-toggle-btn',
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'common_7',
		category: { uk: 'Пошта', en: 'Email' },
		text: {
			uk: 'У підвалі натисніть логотип Vet Crew, щоб розкрити акаунти, і натисніть пошту. Мусить з’явитися сповіщення з кнопкою «Відкрити поштовий клієнт», а адреса — потрапити в буфер обміну.',
			en: 'In the footer, press the Vet Crew logo to reveal its accounts, then press mail. A toast must appear with «Open mail client», and the address must be copied to the clipboard.'
		},
		testid: 'footer-org-vetcrew-mail-link',
		coverage: 'manual'
	},
	{
		id: 'common_8',
		category: { uk: 'Телефон', en: 'Phone' },
		text: {
			uk: 'На телефоні поверніть його горизонтально й пройдіть сторінки. Сторінка НЕ мусить їхати вбік — горизонтальної прокрутки бути не мусить ніде.',
			en: 'On a phone, turn it sideways and walk the pages. The page must NOT slide sideways — no horizontal scrolling anywhere.'
		},
		negative: true,
		coverage: 'covered',
		test: 'tests/fluid-sizing.spec.ts'
	},
	{
		id: 'common_9',
		category: { uk: 'Службове', en: 'Internal' },
		text: {
			uk: 'Пройдіть кілька сторінок. Червоної круглої кнопки з цифрою в лівому нижньому куті бути НЕ мусить — вона лише для розробника.',
			en: 'Walk a few pages. There must be NO red round button with a number in the bottom-left corner — that one is for the developer only.'
		},
		testid: 'debug-log-copy-btn',
		negative: true,
		coverage: 'manual'
	},
	{
		id: 'common_10',
		category: { uk: 'Підвал', en: 'Footer' },
		text: {
			uk: 'Перевірте логотип у підвалі на комп’ютері й на телефоні. Сторонніх логотипів бути НЕ мусить — лише Vet Crew і два тихі бічні посилання.',
			en: 'Check the footer logo on desktop and mobile. There must be NO unrelated partner logos — only Vet Crew and the two quiet side links.'
		},
		negative: true,
		coverage: 'manual'
	}
];

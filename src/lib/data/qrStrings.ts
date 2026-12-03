import type { Locale } from '#lib/i18n/locales.ts';
import type { ContactMode } from '#lib/services/standMode.svelte.ts';

export interface QrStrings {
	title: string;
	subtitle: string;
	actionLabel: string;
	orderButton: string;
	close: string;
	modeLabel: string;
	modeOptions: Record<ContactMode, string>;
	modeHints: Record<ContactMode, string>;
	qrIconLabel: string;
}

const en: QrStrings = {
	title: 'Open on another device',
	subtitle: 'Scan the QR code with your phone camera to open this page, order merch, or contact us',
	actionLabel: 'Or continue on this device',
	orderButton: 'Go to checkout',
	close: 'Close',
	modeLabel: 'Contact & order button mode',
	modeOptions: {
		messengers: 'Direct',
		adaptive: 'Auto',
		qr: 'QR code'
	},
	modeHints: {
		messengers: 'Always opens the checkout page or email directly with a QR button on all devices',
		adaptive: 'Opens QR code first on desktop, direct action on mobile',
		qr: 'Always opens QR code first on all devices (demo stand mode)'
	},
	qrIconLabel: 'QR code for another device'
};

const uk: QrStrings = {
	title: 'Відкрити на іншому пристрої',
	subtitle:
		'Відскануйте QR-код камерою телефону, щоб відкрити цю сторінку, замовити мерч або написати нам',
	actionLabel: 'Або продовжити з цього пристрою',
	orderButton: 'Перейти до замовлення',
	close: 'Закрити',
	modeLabel: 'Режим кнопки замовлення та зв’язку',
	modeOptions: {
		messengers: 'Прямий',
		adaptive: 'Авто',
		qr: 'QR-код'
	},
	modeHints: {
		messengers:
			'На всіх пристроях одразу відкривається оформлення замовлення чи пошта та показується кнопка QR',
		adaptive: 'На комп’ютері одразу відкривається QR-код, на телефоні — замовлення чи пошта',
		qr: 'На всіх пристроях одразу відкривається QR-код (режим стенда)'
	},
	qrIconLabel: 'QR-код для іншого пристрою'
};

const de: QrStrings = {
	title: 'Auf einem anderen Gerät öffnen',
	subtitle:
		'Scannen Sie den QR-Code mit der Handykamera, um diese Seite zu öffnen, Merch zu bestellen oder uns zu schreiben',
	actionLabel: 'Oder auf diesem Gerät fortfahren',
	orderButton: 'Zur Bestellung',
	close: 'Schließen',
	modeLabel: 'Modus der Kontakt- & Bestellschaltfläche',
	modeOptions: {
		messengers: 'Direkt',
		adaptive: 'Auto',
		qr: 'QR-Code'
	},
	modeHints: {
		messengers:
			'Öffnet auf allen Geräten direkt das Bestellformular oder E-Mail mit einer QR-Schaltfläche',
		adaptive: 'Öffnet auf dem Desktop zuerst den QR-Code, auf dem Handy direkt',
		qr: 'Öffnet auf allen Geräten immer zuerst den QR-Code (Stand-Modus)'
	},
	qrIconLabel: 'QR-Code für ein anderes Gerät'
};

const nl: QrStrings = {
	title: 'Openen op een ander apparaat',
	subtitle:
		'Scan de QR-code met de camera van je telefoon om deze pagina te openen, merch te bestellen of contact op te nemen',
	actionLabel: 'Of ga verder op dit apparaat',
	orderButton: 'Naar bestellen',
	close: 'Sluiten',
	modeLabel: 'Modus van contact- & bestelknop',
	modeOptions: {
		messengers: 'Direct',
		adaptive: 'Auto',
		qr: 'QR-code'
	},
	modeHints: {
		messengers: 'Opent op alle apparaten direct het bestelformulier of e-mail met een QR-knop',
		adaptive: 'Opent op desktop eerst de QR-code, op mobiel direct',
		qr: 'Opent op alle apparaten altijd eerst de QR-code (standmodus)'
	},
	qrIconLabel: 'QR-code voor een ander apparaat'
};

const STRINGS: Record<Locale, QrStrings> = { en, uk, de, nl };

export function getQrStrings(locale: Locale): QrStrings {
	return STRINGS[locale] ?? en;
}

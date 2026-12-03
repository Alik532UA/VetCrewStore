import type { ProductSummary, Translations } from '../types';
import { buildColorVariants } from '../productColors';

export const summary: ProductSummary = {
	slug: 'butterfly-tshirt',
	sku: 'VCS-TS-001',
	category: 'tshirts',
	name: {
		en: 'VetCrew Butterfly T-Shirt',
		uk: 'Футболка VetCrew «Метелик»',
		de: 'VetCrew Schmetterling T-Shirt',
		nl: 'VetCrew Vlinder T-shirt'
	},
	subtitle: {
		en: 'Classic white organic cotton tee with signature green Vet Crew emblem',
		uk: 'Класична біла бавовняна футболка з фірмовим зеленим метеликом Vet Crew',
		de: 'Klassisches weißes Baumwoll-T-Shirt mit grünem Vet Crew Emblem',
		nl: 'Klassiek wit katoenen T-shirt met het groene Vet Crew embleem'
	},
	// Placeholder USD price — adjust directly here when final pricing is confirmed.
	priceUsd: 29,
	inStock: true,
	sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
	defaultColor: 'yellow',
	colors: buildColorVariants({
		white: '/images/products/tshirt-butterfly.webp',
		green: '/images/products/tshirt-butterfly-green.webp',
		yellow: '/images/products/tshirt-butterfly-yellow.webp',
		pink: '/images/products/tshirt-butterfly-pink.webp'
	}),
	color: {
		en: 'White, Green, Yellow, Pink',
		uk: 'Білий, зелений, жовтий, рожевий',
		de: 'Weiß, Grün, Gelb, Rosa',
		nl: 'Wit, Groen, Geel, Roze'
	},
	material: {
		en: '100% combed cotton (190 g/m²)',
		uk: '100% чесана бавовна (190 г/м²)',
		de: '100 % gekämmte Baumwolle (190 g/m²)',
		nl: '100% gekamd katoen (190 g/m²)'
	},
	fit: {
		en: 'Unisex relaxed fit',
		uk: 'Вільний крій унісекс',
		de: 'Unisex Relaxed Fit',
		nl: 'Unisex relaxed fit'
	},
	image: '/images/products/tshirt-butterfly-yellow.webp',
	imagePosition: '50% 18%'
};

export const description: Translations = {
	en: [
		'A clean, everyday white unisex t-shirt featuring the minimalist green Vet Crew butterfly emblem printed on the left chest.',
		'Crafted from breathable 100% combed cotton for comfortable daily wear, volunteering, or warm-weather walks with your pets.',
		'Every order directly supports Vet Crew’s rescue, veterinary treatment, and shelter care for animals saved from frontline regions of Ukraine.'
	],
	uk: [
		'Лаконічна біла футболка унісекс із мінімалістичним зеленим принтом метелика Vet Crew на лівій стороні грудей.',
		'Виготовлена зі щільної дихаючої 100% чесаної бавовни — зручна для щоденного носіння, волонтерства та прогулянок.',
		'Кожне замовлення напряму підтримує порятунок, лікування та утримання тварин, яких команда Vet Crew евакуює з прифронтових регіонів України.'
	],
	de: [
		'Ein schlichtes weißes Unisex-T-Shirt für jeden Tag mit dem minimalistischen grünen Vet Crew Schmetterling-Emblem auf der linken Brust.',
		'Gefertigt aus atmungsaktiver, gekämmter Baumwolle (100 %) für angenehmen Tragekomfort im Alltag und beim Spaziergang.',
		'Jede Bestellung unterstützt direkt die Rettung, medizinische Versorgung und Betreuung von Tieren durch Vet Crew in der Ukraine.'
	],
	nl: [
		'Een tijdloos wit unisex T-shirt met het minimalistische groene Vet Crew vlinderembleem op de linkerborst.',
		'Gemaakt van ademend 100% gekamd katoen voor dagelijks draagcomfort, vrijwilligerswerk of een wandeling met je huisdier.',
		'Elke bestelling steunt rechtstreeks de redding, medische zorg en opvang van dieren door Vet Crew in Oekraïne.'
	]
};

export const care: Translations = {
	en: [
		'Machine wash inside out at 30°C with similar colors.',
		'Do not bleach or tumble dry; iron inside out avoiding the print.'
	],
	uk: [
		'Прати навиворіт при температурі до 30°C зі схожими кольорами.',
		'Не відбілювати, не сушити в сушильній машині; прасувати з вивороту, оминаючи принт.'
	],
	de: [
		'Auf links bei bis zu 30 °C mit ähnlichen Farben waschen.',
		'Nicht bleichen oder im Trockner trocknen; auf links bügeln und Druck aussparen.'
	],
	nl: [
		'Binnenstebuiten wassen op maximaal 30 °C met gelijke kleuren.',
		'Niet bleken of in de droger doen; binnenstebuiten strijken en de print vermijden.'
	]
};

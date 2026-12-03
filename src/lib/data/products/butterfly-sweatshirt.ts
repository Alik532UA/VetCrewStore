import type { ProductSummary, Translations } from '../types';
import { buildColorVariants } from '../productColors';

export const summary: ProductSummary = {
	slug: 'butterfly-sweatshirt',
	sku: 'VCS-SW-002',
	category: 'sweatshirts',
	name: {
		en: 'VetCrew Butterfly Sweatshirt',
		uk: 'Світшот VetCrew «Метелик»',
		de: 'VetCrew Schmetterling Sweatshirt',
		nl: 'VetCrew Vlinder Sweater'
	},
	subtitle: {
		en: 'Cozy white crewneck sweatshirt with signature green Vet Crew emblem',
		uk: 'Теплий білий світшот із фірмовим зеленим метеликом Vet Crew',
		de: 'Gemütliches weißes Crewneck-Sweatshirt mit grünem Vet Crew Emblem',
		nl: 'Comfortabele witte crewneck sweater met het groene Vet Crew embleem'
	},
	// Placeholder USD price — adjust directly here when final pricing is confirmed.
	priceUsd: 49,
	inStock: true,
	sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
	defaultColor: 'green',
	colors: buildColorVariants({
		white: '/images/products/sweatshirt-butterfly.webp',
		green: '/images/products/sweatshirt-butterfly-green.webp',
		yellow: '/images/products/sweatshirt-butterfly-yellow.webp',
		pink: '/images/products/sweatshirt-butterfly-pink.webp'
	}),
	color: {
		en: 'White, Green, Yellow, Pink',
		uk: 'Білий, зелений, жовтий, рожевий',
		de: 'Weiß, Grün, Gelb, Rosa',
		nl: 'Wit, Groen, Geel, Roze'
	},
	material: {
		en: '80% cotton, 20% recycled polyester fleece (320 g/m²)',
		uk: '80% бавовна, 20% перероблений поліестер з начосом (320 г/м²)',
		de: '80 % Baumwolle, 20 % recyceltes Polyester-Fleece (320 g/m²)',
		nl: '80% katoen, 20% gerecycled polyester fleece (320 g/m²)'
	},
	fit: {
		en: 'Unisex relaxed crewneck',
		uk: 'Вільний крій унісекс (crewneck)',
		de: 'Unisex Relaxed Crewneck',
		nl: 'Unisex relaxed crewneck'
	},
	image: '/images/products/sweatshirt-butterfly-green.webp',
	imagePosition: '50% 18%'
};

export const description: Translations = {
	en: [
		'A soft, heavyweight white crewneck sweatshirt finished with the minimalist green Vet Crew butterfly emblem on the left chest.',
		'Brushed fleece interior keeps you warm during cool mornings, outdoor shelter events, and evening walks.',
		'Proceeds go straight toward Vet Crew’s emergency animal rescue missions, vaccinations, and veterinary care in Ukraine.'
	],
	uk: [
		'М’який та теплий білий світшот із мінімалістичним зеленим принтом метелика Vet Crew на лівій стороні грудей.',
		'Щільний трикотаж із м’яким флісовим начосом усередині зігріває у прохолодні ранки, під час поїздок і вечірніх прогулянок.',
		'Кошти з кожного світшота йдуть на евакуацію, лікування, вакцинацію та турботу про врятованих тварин команди Vet Crew.'
	],
	de: [
		'Ein weiches, schweres weißes Crewneck-Sweatshirt mit dem minimalistischen grünen Vet Crew Schmetterling-Emblem auf der linken Brust.',
		'Das angeraute Fleece-Innenfutter hält Sie an kühlen Morgen, bei Einsätzen und Abendspaziergängen angenehm warm.',
		'Die Erlöse fließen direkt in die Rettungseinsätze, Impfungen und tierärztliche Versorgung von Vet Crew in der Ukraine.'
	],
	nl: [
		'Een zachte, stevige witte crewneck sweater met het minimalistische groene Vet Crew vlinderembleem op de linkerborst.',
		'De geborstelde fleece binnenkant houdt je warm tijdens frisse ochtenden, evenementen en avondwandelingen.',
		'De opbrengst gaat rechtstreeks naar de reddingsacties, vaccinaties en diergeneeskundige zorg van Vet Crew in Oekraïne.'
	]
};

export const care: Translations = {
	en: [
		'Machine wash inside out at 30°C gentle cycle.',
		'Dry flat to preserve shape; iron inside out avoiding the print.'
	],
	uk: [
		'Делікатне прання навиворіт при температурі до 30°C.',
		'Сушити горизонтально для збереження форми; прасувати з вивороту, оминаючи принт.'
	],
	de: [
		'Auf links im Schonwaschgang bei bis zu 30 °C waschen.',
		'Liegend trocknen, um die Form zu bewahren; auf links bügeln und Druck aussparen.'
	],
	nl: [
		'Binnenstebuiten wassen op een fijnwasprogramma tot 30 °C.',
		'Liggend laten drogen om de pasvorm te behouden; binnenstebuiten strijken en de print vermijden.'
	]
};

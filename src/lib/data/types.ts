import type { Locale } from '#lib/i18n/locales.ts';

export type MultiLangString = {
	en: string;
	uk: string;
	de: string;
	nl: string;
};

export type Translations = {
	en: string[];
	uk: string[];
	de: string[];
	nl: string[];
};

export const PRODUCT_CATEGORIES = ['tshirts', 'sweatshirts'] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export const CLOTHING_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type ClothingSize = (typeof CLOTHING_SIZES)[number];

export const PRODUCT_COLORS = ['white', 'green', 'yellow', 'pink'] as const;
export type ProductColor = (typeof PRODUCT_COLORS)[number];

export interface ProductColorVariant {
	id: ProductColor;
	label: MultiLangString;
	hex: string;
	image: string;
}

export interface ProductSummary {
	slug: string;
	sku: string;
	category: ProductCategory;
	name: MultiLangString;
	subtitle: MultiLangString;
	/** Base price in USD. Approximate EUR and UAH equivalents are derived in `currency.ts`. */
	priceUsd: number;
	inStock: boolean;
	sizes: readonly ClothingSize[];
	defaultColor: ProductColor;
	colors: readonly ProductColorVariant[];
	color: MultiLangString;
	material: MultiLangString;
	fit: MultiLangString;
	image: string;
	/** CSS `object-position` inside square/4:3 frames so the face and print remain centered. */
	imagePosition?: string;
}

export interface ProductDetail extends ProductSummary {
	description: Translations;
	care: Translations;
}

export interface ProductFilterState {
	category: string;
	size: string;
	search: string;
}

export interface CartItem {
	slug: string;
	size: ClothingSize;
	color?: ProductColor;
	quantity: number;
}

export interface OrderItem {
	slug: string;
	sku: string;
	name: string;
	size: ClothingSize;
	color?: ProductColor;
	quantity: number;
	unitPriceUsd: number;
}

export interface OrderCustomer {
	name: string;
	email: string;
	phone: string;
	country: string;
	city: string;
	address: string;
	comment?: string;
}

export interface OrderPayload {
	customer: OrderCustomer;
	items: OrderItem[];
	subtotalUsd: number;
	locale: Locale;
	createdAt: string;
}

/** `stub` is the on-site demo: the order reaches nobody. Every other mode is a real shop. */
export type OrderMode = 'stub' | 'firebase';

export interface OrderReceipt {
	orderId: string;
	mode: OrderMode;
	createdAt: string;
	subtotalUsd: number;
	items: OrderItem[];
	customer: OrderCustomer;
}

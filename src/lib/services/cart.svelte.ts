import { browser } from '$app/env';
import { allProducts } from '#lib/data/products.ts';
import {
	CLOTHING_SIZES,
	PRODUCT_COLORS,
	type CartItem,
	type ClothingSize,
	type ProductColor,
	type ProductColorVariant,
	type ProductSummary
} from '#lib/data/types.ts';
import { logService } from '#lib/services/logService.svelte.ts';
import { storage } from '#lib/services/storage.ts';

const CART_STORAGE_KEY = 'cart';
const MAX_ITEM_QUANTITY = 99;
const isCartArray = (value: unknown): value is unknown[] => Array.isArray(value);

export interface CartLine {
	product: ProductSummary;
	size: ClothingSize;
	color: ProductColor;
	colorVariant: ProductColorVariant;
	quantity: number;
	lineTotalUsd: number;
}

function isValidCartItem(value: unknown): value is CartItem {
	if (!value || typeof value !== 'object') return false;
	const item = value as Record<string, unknown>;
	if (typeof item.slug !== 'string' || typeof item.size !== 'string') return false;
	if (typeof item.quantity !== 'number' || !Number.isInteger(item.quantity) || item.quantity < 1) {
		return false;
	}
	if (!(CLOTHING_SIZES as readonly string[]).includes(item.size)) return false;
	if (
		item.color !== undefined &&
		(typeof item.color !== 'string' || !(PRODUCT_COLORS as readonly string[]).includes(item.color))
	) {
		return false;
	}
	const product = allProducts.find((p) => p.slug === item.slug);
	return Boolean(product && product.sizes.includes(item.size as ClothingSize));
}

class CartService {
	items = $state<CartItem[]>([]);

	constructor() {
		if (browser) {
			const saved = storage.getJSON(CART_STORAGE_KEY, isCartArray);
			if (saved) {
				this.items = saved.filter(isValidCartItem);
				logService.info('storage', `Loaded ${this.items.length} cart entries`);
			}
		}

		$effect.root(() => {
			$effect(() => {
				if (browser) {
					storage.setJSON(CART_STORAGE_KEY, $state.snapshot(this.items));
				}
			});
		});
	}

	get lines(): CartLine[] {
		const resolved: CartLine[] = [];
		for (const item of this.items) {
			const product = allProducts.find((p) => p.slug === item.slug);
			if (!product) continue;
			const color = item.color ?? product.colors[0].id;
			const colorVariant = product.colors.find((c) => c.id === color) ?? product.colors[0];
			resolved.push({
				product,
				size: item.size,
				color,
				colorVariant,
				quantity: item.quantity,
				lineTotalUsd: Math.round(product.priceUsd * item.quantity * 100) / 100
			});
		}
		return resolved;
	}

	get totalItems(): number {
		return this.items.reduce((sum, item) => sum + item.quantity, 0);
	}

	get subtotalUsd(): number {
		return Math.round(this.lines.reduce((sum, line) => sum + line.lineTotalUsd, 0) * 100) / 100;
	}

	addItem(slug: string, size: ClothingSize, quantity = 1, color: ProductColor = 'white'): boolean {
		const product = allProducts.find((p) => p.slug === slug);
		if (!product || !product.inStock || !product.sizes.includes(size)) return false;

		const safeQty = Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.floor(quantity)));
		const existing = this.items.find(
			(item) => item.slug === slug && item.size === size && (item.color ?? 'white') === color
		);

		if (existing) {
			this.items = this.items.map((item) =>
				item.slug === slug && item.size === size && (item.color ?? 'white') === color
					? { ...item, quantity: Math.min(MAX_ITEM_QUANTITY, item.quantity + safeQty) }
					: item
			);
		} else {
			this.items = [...this.items, { slug, size, color, quantity: safeQty }];
		}

		logService.info('storage', `Added to cart: ${slug} (${size}, ${color}) x${safeQty}`);
		return true;
	}

	setQuantity(
		slug: string,
		size: ClothingSize,
		quantity: number,
		color: ProductColor = 'white'
	): void {
		const rounded = Math.floor(quantity);
		if (rounded <= 0) {
			this.removeItem(slug, size, color);
			return;
		}
		const clamped = Math.min(MAX_ITEM_QUANTITY, rounded);
		this.items = this.items.map((item) =>
			item.slug === slug && item.size === size && (item.color ?? 'white') === color
				? { ...item, quantity: clamped }
				: item
		);
	}

	removeItem(slug: string, size: ClothingSize, color: ProductColor = 'white'): void {
		this.items = this.items.filter(
			(item) => !(item.slug === slug && item.size === size && (item.color ?? 'white') === color)
		);
		logService.info('storage', `Removed from cart: ${slug} (${size}, ${color})`);
	}

	clear(): void {
		this.items = [];
		logService.info('storage', 'Cleared cart');
	}
}

export const cart = new CartService();

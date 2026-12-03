import type { BetaTab } from './types';
import { cartChecks } from './checks/cart';
import { catalogChecks } from './checks/catalog';
import { checkoutChecks } from './checks/checkout';
import { commonChecks } from './checks/common';
import { favoriteChecks } from './checks/favorites';
import { homeChecks } from './checks/home';
import { productChecks } from './checks/product';

export const BETA_TABS: readonly BetaTab[] = [
	{
		id: 'common',
		title: { uk: 'Спільне для сайту', en: 'Shared across the site' },
		routes: [],
		checks: commonChecks
	},
	{
		id: 'home',
		title: { uk: 'Головна', en: 'Home' },
		routes: ['/'],
		checks: homeChecks
	},
	{
		id: 'catalog',
		title: { uk: 'Каталог', en: 'Catalog' },
		routes: ['/catalog'],
		checks: catalogChecks
	},
	{
		id: 'product',
		title: { uk: 'Сторінка товару', en: 'Product page' },
		routes: ['/product/[slug]'],
		checks: productChecks
	},
	{
		id: 'favorites',
		title: { uk: 'Обране', en: 'Favorites' },
		routes: ['/favorites'],
		checks: favoriteChecks
	},
	{
		id: 'cart',
		title: { uk: 'Кошик', en: 'Cart' },
		routes: ['/cart'],
		checks: cartChecks
	},
	{
		id: 'checkout',
		title: { uk: 'Замовлення', en: 'Checkout' },
		routes: ['/checkout'],
		checks: checkoutChecks
	}
];

export const BETA_UNCOVERED_ROUTES: readonly string[] = ['/beta-test-checklists'];

export const ALL_BETA_CHECKS = BETA_TABS.flatMap((tab) => tab.checks);

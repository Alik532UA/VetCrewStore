/**
 * Centralized USD base pricing and approximate EUR / UAH equivalents.
 *
 * Displayed on hover/focus (and accessible labels) alongside the primary USD price.
 * Update these indicative rates whenever currency markets shift materially.
 */
export const EXCHANGE_RATES = {
	EUR_PER_USD: 0.92,
	UAH_PER_USD: 41.5
} as const;

/** Formats a USD amount cleanly (`$29` for whole dollars, `$29.50` when cents are present). */
export function formatUsd(amountUsd: number): string {
	const rounded = Math.round(amountUsd * 100) / 100;
	const formatted = Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(2);
	return `$${formatted}`;
}

export function convertFromUsd(amountUsd: number): {
	usd: number;
	eur: number;
	uah: number;
} {
	return {
		usd: Math.round(amountUsd * 100) / 100,
		eur: Math.round(amountUsd * EXCHANGE_RATES.EUR_PER_USD),
		uah: Math.round(amountUsd * EXCHANGE_RATES.UAH_PER_USD)
	};
}

export function formatEquivalents(amountUsd: number): {
	usd: string;
	eur: string;
	uah: string;
	combined: string;
} {
	const { eur, uah } = convertFromUsd(amountUsd);
	const usd = formatUsd(amountUsd);
	const eurText = `~€${eur}`;
	const uahText = `~₴${uah.toLocaleString('en-US').replaceAll(',', ' ')}`;

	return {
		usd,
		eur: eurText,
		uah: uahText,
		combined: `${eurText} · ${uahText}`
	};
}

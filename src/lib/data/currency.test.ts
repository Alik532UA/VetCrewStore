import { describe, expect, it } from 'vitest';
import { convertFromUsd, EXCHANGE_RATES, formatEquivalents, formatUsd } from './currency';

describe('currency formatting and conversions', () => {
	it('formats whole and fractional USD prices cleanly', () => {
		expect(formatUsd(29)).toBe('$29');
		expect(formatUsd(49.5)).toBe('$49.50');
		expect(formatUsd(0)).toBe('$0');
	});

	it('converts USD to rounded EUR and UAH using configured rates', () => {
		const converted = convertFromUsd(29);
		expect(converted.usd).toBe(29);
		expect(converted.eur).toBe(Math.round(29 * EXCHANGE_RATES.EUR_PER_USD));
		expect(converted.uah).toBe(Math.round(29 * EXCHANGE_RATES.UAH_PER_USD));
	});

	it('builds combined hover equivalents string with EUR and UAH', () => {
		const eq = formatEquivalents(49);
		expect(eq.usd).toBe('$49');
		expect(eq.eur).toMatch(/^~€\d+$/);
		expect(eq.uah).toMatch(/^~₴[\d ]+$/);
		expect(eq.combined).toBe(`${eq.eur} · ${eq.uah}`);
	});
});

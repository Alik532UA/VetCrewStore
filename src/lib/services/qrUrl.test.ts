// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildQrTargetUrl } from './qrUrl';

describe('buildQrTargetUrl', () => {
	it('preserves locale, path, and animal/filter params while stripping stand/debug/hotkeys', () => {
		const result = buildQrTargetUrl(
			'https://alik532ua.github.io/VetCrewStore/uk/product/butterfly-tshirt?stand=qr&debug=1&hotkeys=1&size=M'
		);
		expect(result).toBe(
			'https://alik532ua.github.io/VetCrewStore/uk/product/butterfly-tshirt?size=M'
		);
	});

	it('returns clean URL without trailing ? when only service params were present', () => {
		const result = buildQrTargetUrl(
			'https://alik532ua.github.io/VetCrewStore/catalog?stand=adaptive&debug=0'
		);
		expect(result).toBe('https://alik532ua.github.io/VetCrewStore/catalog');
	});

	it('returns raw input unchanged if URL cannot be parsed', () => {
		expect(buildQrTargetUrl('not a valid url')).toBe('not a valid url');
	});
});

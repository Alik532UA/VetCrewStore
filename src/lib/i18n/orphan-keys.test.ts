// @vitest-environment node
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { en } from './translations/en';

/**
 * Keys deliberately kept in the dictionary even though no active component renders them.
 * Currently only `style.minimal` (parked in `menuOptions.ts`, stylesheet intact).
 */
const ORPHANS: readonly string[] = ['style.minimal'];

const DICTIONARY_DIR = join('lib', 'i18n', 'translations');

function sourceFiles(dir: string, out: string[] = []): string[] {
	for (const entry of readdirSync(dir)) {
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) {
			if (!full.includes(DICTIONARY_DIR)) sourceFiles(full, out);
		} else if (/\.(ts|svelte)$/.test(entry) && !/\.(test|spec)\.ts$/.test(entry)) {
			out.push(full);
		}
	}
	return out;
}

const files = sourceFiles('src');
const corpus = files.map((file) => readFileSync(file, 'utf8')).join('\n');

const dynamicBases = [
	...new Set([
		...[...corpus.matchAll(/`([a-zA-Z][\w.-]*)\.\$\{/g)].map((m) => m[1]),
		...[...corpus.matchAll(/\btPlural\(\s*['"]([a-zA-Z][\w.-]*)['"]/g)].map((m) => m[1])
	])
];

const orphans = Object.keys(en).filter(
	(key) => !corpus.includes(key) && !dynamicBases.some((base) => key.startsWith(`${base}.`))
);

describe('ключі словника, яких не показує ніхто', () => {
	it('перевірка жива: джерела прочитано', () => {
		expect(files.length, 'сканер не знайшов джерел — шукає не там').toBeGreaterThan(40);
		expect(corpus.length, 'джерела порожні').toBeGreaterThan(10_000);
	});

	it('перевірка жива: більшість ключів усе-таки вживані', () => {
		expect(
			orphans.length,
			'сиротою виглядає майже весь словник — зламався пошук, а не проєкт'
		).toBeLessThan(Object.keys(en).length / 2);
	});

	it('перелік сиріт дослівно збігається з фактом', () => {
		expect(orphans).toEqual(ORPHANS);
	});
});

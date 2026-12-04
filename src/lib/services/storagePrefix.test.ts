import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { PROJECT_PREFIX, STORAGE_PREFIX } from './storagePrefix';

const PROJECT_CONTEXT = readFileSync(
	new URL('../../../PROJECT-CONTEXT.md', import.meta.url),
	'utf8'
);
const REGISTRY_SECTION =
	PROJECT_CONTEXT.split('### Реєстр префіксів спільного origin')[1]?.split('\n## ')[0] ?? '';

describe('storage prefix registry', () => {
	const registry = [
		...REGISTRY_SECTION.matchAll(/^\|\s*([^|]+?)\s*\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|$/gm)
	].map(([, project, production, development]) => ({
		project: project.trim(),
		production,
		development
	}));

	it('documents the current production and development prefixes', () => {
		const own = registry.find((entry) => entry.project === 'VetCrewStore');

		expect(own).toEqual({
			project: 'VetCrewStore',
			production: PROJECT_PREFIX,
			development: 'vetcrewstore-dev_'
		});
		expect(own?.production).toBe(STORAGE_PREFIX);
	});

	it('has no prefixes that overlap by startsWith', () => {
		const prefixes = registry.flatMap((entry) => [entry.production, entry.development]);

		for (let left = 0; left < prefixes.length; left++) {
			for (let right = left + 1; right < prefixes.length; right++) {
				expect(prefixes[left].startsWith(prefixes[right])).toBe(false);
				expect(prefixes[right].startsWith(prefixes[left])).toBe(false);
			}
		}
	});
});

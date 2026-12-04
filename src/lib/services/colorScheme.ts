export const THEMES = ['dark', 'light-green', 'orange-purple', 'winter'] as const;
export type Theme = (typeof THEMES)[number];

export const SCHEME: Readonly<Record<Theme, 'only light' | 'dark'>> = {
	dark: 'dark',
	'light-green': 'only light',
	'orange-purple': 'dark',
	winter: 'only light'
};

export const THEME_KEY = 'theme';
export const DEFAULT_THEME: Theme = 'light-green';

export const isTheme = (value: unknown): value is Theme =>
	(THEMES as readonly unknown[]).includes(value);

export function themeFirstFrame(storagePrefix: string): string {
	return JSON.stringify({
		key: storagePrefix + THEME_KEY,
		scheme: SCHEME,
		default: DEFAULT_THEME
	});
}

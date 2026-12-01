/**
 * Shared UI state (language + theme).
 */
export type Lang = 'en' | 'id';
export type Theme = 'light' | 'dark';

export const ui = $state<{ lang: Lang; theme: Theme }>({ lang: 'en', theme: 'light' });

export function initUi() {
	ui.lang = localStorage.getItem('lang') === 'id' ? 'id' : 'en';
	ui.theme = localStorage.getItem('theme') === 'dark' ? 'dark' : 'light';
	document.documentElement.lang = ui.lang;
	document.documentElement.dataset.theme = ui.theme;
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', ui.theme === 'dark' ? '#0B1221' : '#F7F9FC');
}

export function setLang(next: Lang) {
	ui.lang = next;
	document.documentElement.lang = next;
	localStorage.setItem('lang', next);
}

export function setTheme(next: Theme) {
	ui.theme = next;
	document.documentElement.dataset.theme = next;
	localStorage.setItem('theme', next);
	document
		.querySelector('meta[name="theme-color"]')
		?.setAttribute('content', next === 'dark' ? '#0B1221' : '#F7F9FC');
}

export function t(en: string, id: string) {
	return ui.lang === 'id' ? id : en;
}

export type Lang = 'en' | 'id';
export type Theme = 'light' | 'dark';

export const ui = $state<{ lang: Lang; theme: Theme }>({ lang: 'id', theme: 'light' });

export function initUi() {
	ui.lang = document.documentElement.lang === 'en' ? 'en' : 'id';
	ui.theme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

function save(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		/* Private browsing can block storage. */
	}
}
export function setLang(next: Lang) {
	ui.lang = next;
	document.documentElement.lang = next;
	save('lang', next);
}
export function setTheme(next: Theme) {
	ui.theme = next;
	document.documentElement.dataset.theme = next;
	save('theme', next);
}
export function t(en: string, id: string) {
	return ui.lang === 'id' ? id : en;
}

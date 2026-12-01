<script lang="ts">
	import { onMount } from 'svelte';
	import { Sun, Moon, Menu, X } from '@lucide/svelte';

	let theme = $state<'light' | 'dark'>('light');
	let language = $state<'en' | 'id'>('en');
	let menuOpen = $state(false);

	onMount(() => {
		const savedTheme = localStorage.getItem('theme');
		theme = savedTheme === 'dark' ? 'dark' : 'light';
		document.documentElement.dataset.theme = theme;

		const savedLanguage = localStorage.getItem('lang');
		language = savedLanguage === 'id' ? 'id' : 'en';
		document.documentElement.lang = language;
	});

	function setTheme(next: 'light' | 'dark') {
		theme = next;
		document.documentElement.dataset.theme = next;
		localStorage.setItem('theme', next);
	}

	function setLanguage(next: 'en' | 'id') {
		language = next;
		document.documentElement.lang = next;
		localStorage.setItem('lang', next);
		window.dispatchEvent(new CustomEvent('langchange', { detail: next }));
	}

	function closeMenu() {
		menuOpen = false;
		document.body.classList.remove('menu-open');
	}

	function toggleMenu() {
		menuOpen = !menuOpen;
		document.body.classList.toggle('menu-open', menuOpen);
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape' && menuOpen) {
			closeMenu();
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="topbar">
	<div class="wrap topbar-inner">
		<a class="brand" href="#top" aria-label="Sabil Ahmad — home">
			<span class="brand-mark" aria-hidden="true">SA</span>
			<span class="brand-name">Sabil Ahmad</span>
		</a>

		<nav class="nav-links" aria-label="Primary navigation">
			<a href="#about">{language === 'id' ? 'Tentang' : 'About'}</a>
			<a href="#toolkit">{language === 'id' ? 'Alat' : 'Toolkit'}</a>
			<a href="#projects">{language === 'id' ? 'Proyek' : 'Work'}</a>
			<a href="#contact">{language === 'id' ? 'Kontak' : 'Contact'}</a>
		</nav>

		<div class="nav-actions">
			<div class="lang-switch" role="group" aria-label="Language">
				<button type="button" onclick={() => setLanguage('en')} aria-pressed={language === 'en'}>EN</button>
				<button type="button" onclick={() => setLanguage('id')} aria-pressed={language === 'id'}>ID</button>
			</div>
			<button
				class="icon-button"
				type="button"
				aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
				onclick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
			>
				{#if theme === 'dark'}
					<Sun size={18} aria-hidden="true" />
				{:else}
					<Moon size={18} aria-hidden="true" />
				{/if}
			</button>
			<button
				class="icon-button menu-button"
				type="button"
				aria-expanded={menuOpen}
				aria-controls="mobile-menu"
				aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
				onclick={toggleMenu}
			>
				{#if menuOpen}
					<X size={18} aria-hidden="true" />
				{:else}
					<Menu size={18} aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>
</header>

<nav class="mobile-menu" class:is-open={menuOpen} id="mobile-menu" aria-label="Mobile navigation">
	<a href="#about" onclick={closeMenu}><span>{language === 'id' ? 'Tentang' : 'About'}</span><span aria-hidden="true">→</span></a>
	<a href="#toolkit" onclick={closeMenu}><span>{language === 'id' ? 'Alat' : 'Toolkit'}</span><span aria-hidden="true">→</span></a>
	<a href="#projects" onclick={closeMenu}><span>{language === 'id' ? 'Proyek' : 'Work'}</span><span aria-hidden="true">→</span></a>
	<a href="#contact" onclick={closeMenu}><span>{language === 'id' ? 'Kontak' : 'Contact'}</span><span aria-hidden="true">→</span></a>
	<div class="mobile-language" role="group" aria-label="Language">
		<button type="button" onclick={() => setLanguage('en')} aria-pressed={language === 'en'}>EN</button>
		<button type="button" onclick={() => setLanguage('id')} aria-pressed={language === 'id'}>ID</button>
	</div>
</nav>

<style>
	.topbar {
		position: sticky;
		z-index: 100;
		top: 0;
		border-bottom: 1px solid var(--color-line);
		background: color-mix(in srgb, var(--color-soft-white) 94%, transparent);
		backdrop-filter: blur(12px);
	}
	.topbar-inner {
		min-height: 72px;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1.5rem;
	}
	.brand { display: inline-flex; align-items: center; gap: .7rem; width: max-content; font: 800 1rem/1 var(--font-display); letter-spacing: -.025em; }
	.brand-mark { width: 38px; height: 38px; display: grid; place-items: center; border: 1.5px solid currentColor; border-radius: 50%; font: 500 .72rem var(--font-mono); }
	.nav-links { display: flex; gap: .15rem; }
	.nav-links a { min-height: 44px; display: inline-flex; align-items: center; padding: .55rem .75rem; font-size: .84rem; font-weight: 700; border-bottom: 2px solid transparent; }
	.nav-links a:hover { border-bottom-color: var(--color-ocean-blue); }
	.nav-actions { justify-self: end; display: flex; gap: .45rem; }
	.icon-button { width: 44px; height: 44px; display: grid; place-items: center; border: 1px solid var(--color-line); border-radius: 50%; background: var(--color-soft-white); cursor: pointer; }
	.icon-button:hover { border-color: currentColor; }
	.lang-switch { height: 44px; display: flex; border: 1px solid var(--color-line); border-radius: 999px; background: var(--color-soft-white); overflow: hidden; }
	.lang-switch button { min-width: 44px; border: 0; background: transparent; font: 500 .72rem var(--font-mono); cursor: pointer; }
	.lang-switch button[aria-pressed='true'] { background: var(--color-ocean-blue); color: #FAFAFA; }
	.menu-button { display: none; }
	.mobile-menu { display: none; }
	.mobile-language { display: flex; gap: .5rem; margin-top: 1.5rem; }
	.mobile-language button { min-width: 48px; min-height: 44px; border: 1px solid var(--color-line); border-radius: 999px; background: var(--color-soft-white); font: 500 .72rem var(--font-mono); }
	.mobile-language button[aria-pressed='true'] { background: var(--color-ocean-blue); color: #FAFAFA; }

	@media (max-width: 860px) {
		.topbar-inner { grid-template-columns: 1fr auto; }
		.nav-links { display: none; }
		.menu-button { display: grid; }
		.mobile-menu { position: fixed; z-index: 90; inset: 72px 0 0; display: flex; flex-direction: column; padding: 1.5rem 1rem; background: var(--color-soft-white); opacity: 0; visibility: hidden; transform: translateY(-10px); transition: opacity var(--duration), transform 260ms var(--ease-out), visibility var(--duration); }
		.mobile-menu.is-open { opacity: 1; visibility: visible; transform: none; }
		.mobile-menu a { min-height: 68px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--color-line); font: 800 2rem var(--font-display); }
	}
	@media (max-width: 600px) {
		.topbar-inner { min-height: 64px; }
		.brand-name, .lang-switch { display: none; }
		.mobile-menu { inset: 64px 0 0; }
	}
</style>

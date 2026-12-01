<script lang="ts">
	import { onMount } from 'svelte';
	import { Sun, Moon, Menu, X } from '@lucide/svelte';
	import { ui, setLang, setTheme, t } from '#lib/ui.svelte';

	let menuOpen = $state(false);
	let activeId = $state('');

	const navItems = [
		{ id: 'about', en: 'About', idLabel: 'Tentang' },
		{ id: 'toolkit', en: 'Toolkit', idLabel: 'Alat' },
		{ id: 'projects', en: 'Projects', idLabel: 'Proyek' },
		{ id: 'contact', en: 'Contact', idLabel: 'Kontak' }
	] as const;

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

	onMount(() => {
		const sections = navItems
			.map((item) => document.getElementById(item.id))
			.filter((el): el is HTMLElement => Boolean(el));

		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						activeId = entry.target.id;
					}
				}
			},
			{ rootMargin: '-30% 0px -55% 0px', threshold: 0 }
		);
		sections.forEach((section) => observer.observe(section));

		function onScroll() {
			if (window.scrollY < 180) activeId = '';
		}
		window.addEventListener('scroll', onScroll, { passive: true });

		const mq = window.matchMedia('(min-width: 861px)');
		function onMedia(e: MediaQueryListEvent) {
			if (e.matches && menuOpen) closeMenu();
		}
		mq.addEventListener('change', onMedia);

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', onScroll);
			mq.removeEventListener('change', onMedia);
			document.body.classList.remove('menu-open');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="topbar">
	<div class="topbar-inner">
		<a class="brand" href="#top" aria-label="Sabil Ahmad — home" onclick={closeMenu}>
			<span class="brand-mark" aria-hidden="true">SA</span>
			<span class="brand-name">Sabil Ahmad</span>
		</a>

		<nav class="nav-links" aria-label={t('Primary navigation', 'Navigasi utama')}>
			{#each navItems as item}
				<a
					href={`#${item.id}`}
					class:is-active={activeId === item.id}
					aria-current={activeId === item.id ? 'true' : undefined}
				>
					{t(item.en, item.idLabel)}
				</a>
			{/each}
		</nav>

		<div class="nav-actions">
			<div class="lang-switch" role="group" aria-label={t('Language', 'Bahasa')}>
				<button type="button" onclick={() => setLang('en')} aria-pressed={ui.lang === 'en'}>EN</button>
				<button type="button" onclick={() => setLang('id')} aria-pressed={ui.lang === 'id'}>ID</button>
			</div>

			<button
				class="icon-button"
				type="button"
				aria-label={ui.theme === 'dark' ? t('Switch to light theme', 'Ganti ke tema terang') : t('Switch to dark theme', 'Ganti ke tema gelap')}
				onclick={() => setTheme(ui.theme === 'dark' ? 'light' : 'dark')}
			>
				{#if ui.theme === 'dark'}
					<Sun size={17} aria-hidden="true" />
				{:else}
					<Moon size={17} aria-hidden="true" />
				{/if}
			</button>

			<button
				class="icon-button menu-button"
				type="button"
				aria-expanded={menuOpen}
				aria-controls="mobile-menu"
				aria-label={menuOpen ? t('Close navigation', 'Tutup navigasi') : t('Open navigation', 'Buka navigasi')}
				onclick={toggleMenu}
			>
				<span class="menu-label">{menuOpen ? t('Close', 'Tutup') : 'Menu'}</span>
				{#if menuOpen}
					<X size={17} aria-hidden="true" />
				{:else}
					<Menu size={17} aria-hidden="true" />
				{/if}
			</button>
		</div>
	</div>
</header>

<nav class="mobile-menu" class:is-open={menuOpen} id="mobile-menu" aria-label={t('Mobile navigation', 'Navigasi mobile')} aria-hidden={!menuOpen}>
	{#each navItems as item}
		<a
			href={`#${item.id}`}
			class:is-active={activeId === item.id}
			tabindex={menuOpen ? 0 : -1}
			onclick={closeMenu}
		>
			<span>{t(item.en, item.idLabel)}</span>
			<span class="mobile-arrow" aria-hidden="true">→</span>
		</a>
	{/each}
	<div class="mobile-language" role="group" aria-label={t('Language', 'Bahasa')}>
		<button type="button" tabindex={menuOpen ? 0 : -1} onclick={() => setLang('en')} aria-pressed={ui.lang === 'en'}>EN</button>
		<button type="button" tabindex={menuOpen ? 0 : -1} onclick={() => setLang('id')} aria-pressed={ui.lang === 'id'}>ID</button>
	</div>
</nav>

<style>
	.topbar {
		position: fixed;
		z-index: 100;
		inset: 16px 0 auto;
		padding-inline: 1rem;
		pointer-events: none;
	}

	.topbar-inner {
		width: min(580px, 100%);
		min-height: 56px;
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: 0.85rem;
		margin-inline: auto;
		padding: 0.4rem 0.55rem;
		border: 1px solid rgba(18, 24, 35, 0.1);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.86);
		color: #121823;
		box-shadow:
			0 12px 28px -18px rgba(2, 8, 18, 0.55),
			inset 0 1px rgba(255, 255, 255, 0.9);
		backdrop-filter: blur(18px);
		-webkit-backdrop-filter: blur(18px);
		pointer-events: auto;
		transition: background-color var(--duration) var(--ease-out), border-color var(--duration) var(--ease-out), color var(--duration) var(--ease-out);
	}

	:global([data-theme='dark']) .topbar-inner {
		border-color: rgba(241, 245, 251, 0.14);
		background: rgba(16, 24, 38, 0.84);
		color: #F1F5FB;
		box-shadow:
			0 14px 32px -18px rgba(0, 0, 0, 0.72),
			inset 0 1px rgba(255, 255, 255, 0.08);
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		width: max-content;
		font: 700 0.88rem/1 var(--font-display);
		letter-spacing: -0.025em;
	}

	.brand-name {
		display: none;
	}

	.brand-mark {
		width: 38px;
		height: 38px;
		display: grid;
		place-items: center;
		border: 1px solid rgba(18, 24, 35, 0.14);
		border-radius: 50%;
		background: #FFFFFF;
		color: #121823;
		font: 600 0.68rem var(--font-mono);
		transition: border-color var(--duration), transform var(--duration) var(--ease-out);
	}

	.brand:hover .brand-mark {
		border-color: var(--color-ocean-blue);
		transform: scale(1.04);
	}

	:global([data-theme='dark']) .brand-mark {
		border-color: rgba(241, 245, 251, 0.18);
		background: rgba(255, 255, 255, 0.06);
		color: #F1F5FB;
	}

	.nav-links {
		display: flex;
		justify-content: center;
		gap: 0.15rem;
	}

	.nav-links a {
		min-height: 38px;
		display: inline-flex;
		align-items: center;
		padding: 0.45rem 0.78rem;
		border-radius: 999px;
		color: rgba(18, 24, 35, 0.78);
		font-size: 0.81rem;
		font-weight: 600;
		transition: background-color var(--duration), color var(--duration);
	}

	.nav-links a:hover,
	.nav-links a.is-active {
		background: rgba(36, 102, 215, 0.11);
		color: var(--color-ocean-blue);
	}

	:global([data-theme='dark']) .nav-links a {
		color: rgba(241, 245, 251, 0.78);
	}

	:global([data-theme='dark']) .nav-links a:hover,
	:global([data-theme='dark']) .nav-links a.is-active {
		background: rgba(91, 151, 255, 0.16);
		color: #8FB8FF;
	}

	.nav-actions {
		justify-self: end;
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	.icon-button {
		width: 38px;
		height: 38px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		border: 1px solid rgba(18, 24, 35, 0.12);
		border-radius: 50%;
		background: #FFFFFF;
		color: #121823;
		cursor: pointer;
		transition: background-color var(--duration), border-color var(--duration), color var(--duration), transform var(--duration) var(--ease-out);
	}

	.icon-button:hover {
		border-color: var(--color-ocean-blue);
		color: var(--color-ocean-blue);
		transform: translateY(-1px);
	}

	:global([data-theme='dark']) .icon-button {
		border-color: rgba(241, 245, 251, 0.16);
		background: rgba(255, 255, 255, 0.06);
		color: #F1F5FB;
	}

	:global([data-theme='dark']) .icon-button:hover {
		border-color: #8FB8FF;
		color: #8FB8FF;
	}

	.lang-switch {
		height: 38px;
		display: flex;
		align-items: center;
		padding: 3px;
		border: 1px solid rgba(18, 24, 35, 0.1);
		border-radius: 999px;
		background: #FFFFFF;
	}

	:global([data-theme='dark']) .lang-switch {
		border-color: rgba(241, 245, 251, 0.16);
		background: rgba(255, 255, 255, 0.06);
	}

	.lang-switch button {
		min-width: 32px;
		height: 30px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: #566273;
		font: 500 0.68rem var(--font-mono);
		cursor: pointer;
		transition: background-color var(--duration), color var(--duration);
	}

	:global([data-theme='dark']) .lang-switch button {
		color: #A9B6CA;
	}

	.lang-switch button[aria-pressed='true'] {
		background: #3E86FF;
		color: #FFFFFF;
	}

	.menu-label {
		display: none;
		font-size: 0.78rem;
		font-weight: 600;
	}

	.menu-button {
		display: none;
	}

	.mobile-menu {
		display: none;
	}

	.mobile-language {
		display: flex;
		gap: 0.5rem;
		margin-top: 1.5rem;
	}

	.mobile-language button {
		min-width: 48px;
		min-height: 44px;
		border: 1px solid var(--color-line);
		border-radius: 999px;
		background: var(--color-surface);
		color: var(--color-deep-navy);
		font: 500 0.72rem var(--font-mono);
		cursor: pointer;
	}

	.mobile-language button[aria-pressed='true'] {
		border-color: var(--color-ocean-blue);
		background: var(--color-ocean-blue);
		color: #FFFFFF;
	}

	@media (max-width: 860px) {
		.topbar-inner {
			width: min(460px, 100%);
			grid-template-columns: auto 1fr auto;
			gap: 0.5rem;
		}

		.brand-name {
			display: inline;
		}

		.nav-links {
			display: none;
		}

		.menu-button {
			width: auto;
			min-width: 78px;
			display: inline-flex;
			padding-inline: 0.8rem;
			border-radius: 999px;
		}

		.menu-label {
			display: inline;
		}

		.mobile-menu {
			position: fixed;
			z-index: 90;
			inset: 84px 1rem auto;
			display: flex;
			flex-direction: column;
			max-width: 460px;
			margin-inline: auto;
			max-height: calc(100dvh - 100px);
			overflow-y: auto;
			padding: 1.1rem 1.35rem 1.5rem;
			border: 1px solid var(--color-line);
			border-radius: 20px;
			background: var(--color-surface);
			box-shadow: 0 22px 50px -24px rgba(2, 8, 18, 0.56);
			opacity: 0;
			visibility: hidden;
			transform: translateY(-10px);
			transition: opacity var(--duration), transform 260ms var(--ease-out), visibility var(--duration);
		}

		.mobile-menu.is-open {
			opacity: 1;
			visibility: visible;
			transform: none;
		}

		.mobile-menu a {
			min-height: 60px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: 1px solid var(--color-line);
			font: 600 1.55rem var(--font-display);
			letter-spacing: -0.03em;
			transition: color var(--duration);
		}

		.mobile-menu a.is-active,
		.mobile-menu a:hover {
			color: var(--color-ocean-blue);
		}

		.mobile-arrow {
			font-size: 1.2rem;
			color: var(--color-muted);
		}
	}

	@media (max-width: 600px) {
		.topbar {
			inset-block-start: 12px;
			padding-inline: 0.75rem;
		}

		.topbar-inner {
			min-height: 52px;
			padding: 0.3rem 0.4rem;
			gap: 0.35rem;
		}

		.brand-mark {
			width: 36px;
			height: 36px;
		}

		.brand-name {
			display: none;
		}

		.lang-switch {
			height: 36px;
		}

		.lang-switch button {
			min-width: 30px;
			height: 28px;
		}

		.icon-button {
			width: 36px;
			height: 36px;
		}

		.menu-button {
			min-width: 74px;
		}

		.mobile-menu {
			inset-block-start: 72px;
			inset-inline: 0.75rem;
		}
	}
</style>

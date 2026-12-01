<script lang="ts">
	import { onMount } from 'svelte';
	import { Sun, Moon, Menu, X } from '@lucide/svelte';
	import { ui, setLang, setTheme, t } from '#lib/ui.svelte';
	import { pauseSmoothScroll, resumeSmoothScroll } from '#lib/scroll';
	import { contact } from '#lib/data';

	let menuOpen = $state(false);
	let activeId = $state('');
	let overDark = $state(true);

	const navItems = [
		{ id: 'about', en: 'About', idLabel: 'Tentang' },
		{ id: 'projects', en: 'Projects', idLabel: 'Proyek' },
		{ id: 'toolkit', en: 'Toolkit', idLabel: 'Toolkit' },
		{ id: 'contact', en: 'Contact', idLabel: 'Kontak' }
	] as const;

	function closeMenu() {
		if (menuOpen) resumeSmoothScroll();
		menuOpen = false;
		document.body.classList.remove('menu-open');
	}

	function toggleMenu() {
		menuOpen = !menuOpen;
		document.body.classList.toggle('menu-open', menuOpen);
		if (menuOpen) pauseSmoothScroll();
		else resumeSmoothScroll();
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
			{ rootMargin: '-28% 0px -56% 0px', threshold: 0 }
		);
		sections.forEach((section) => observer.observe(section));

		const heroEl = document.getElementById('top');
		const closingEl = document.getElementById('closing-chapter');

		function updateSurface() {
			const y = window.scrollY;
			if (y < 160) activeId = '';

			const probeY = 44; // mid-height of floating islands
			let onDarkBand = false;
			if (heroEl) {
				const r = heroEl.getBoundingClientRect();
				if (r.top <= probeY && r.bottom - 95 >= probeY) onDarkBand = true;
			}
			if (closingEl) {
				const r = closingEl.getBoundingClientRect();
				if (r.top + 115 <= probeY && r.bottom >= probeY) onDarkBand = true;
			}
			overDark = onDarkBand;
		}

		updateSurface();
		window.addEventListener('scroll', updateSurface, { passive: true });
		window.addEventListener('resize', updateSurface, { passive: true });

		const mq = window.matchMedia('(min-width: 901px)');
		function onMedia(e: MediaQueryListEvent) {
			if (e.matches && menuOpen) closeMenu();
		}
		mq.addEventListener('change', onMedia);

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', updateSurface);
			window.removeEventListener('resize', updateSurface);
			mq.removeEventListener('change', onMedia);
			if (menuOpen) resumeSmoothScroll();
			document.body.classList.remove('menu-open');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="topbar" class:over-dark={overDark}>
	<div class="wrap topbar-inner">
		<!-- Left Island: Brand + Availability -->
		<a class="island island-brand" href="#top" aria-label="Sabil Ahmad — home" onclick={closeMenu}>
			<span class="brand-mark" aria-hidden="true">SA</span>
			<span class="brand-name">Sabil Ahmad</span>
			<span class="avail-dot" aria-hidden="true" title={t('Available for projects', 'Tersedia untuk proyek')}></span>
		</a>

		<!-- Right Island: Navigation + Controls -->
		<div class="island island-nav">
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

			<span class="island-sep" aria-hidden="true"></span>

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
						<Sun size={16} aria-hidden="true" />
					{:else}
						<Moon size={16} aria-hidden="true" />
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
						<X size={16} aria-hidden="true" />
					{:else}
						<Menu size={16} aria-hidden="true" />
					{/if}
				</button>
			</div>
		</div>
	</div>
</header>

<nav
	class="mobile-menu"
	class:is-open={menuOpen}
	id="mobile-menu"
	data-lenis-prevent
	aria-label={t('Mobile navigation', 'Navigasi mobile')}
	aria-hidden={!menuOpen}
>
	<div class="mobile-menu-head">
		<span class="mobile-avail">
			<span class="avail-dot" aria-hidden="true"></span>
			{t('Available for projects', 'Tersedia untuk proyek')}
		</span>
		<span class="mobile-loc">Banjarbaru · WITA</span>
	</div>

	{#each navItems as item, idx}
		<a
			href={`#${item.id}`}
			class="mobile-link"
			class:is-active={activeId === item.id}
			tabindex={menuOpen ? 0 : -1}
			onclick={closeMenu}
		>
			<span class="mobile-link-left">
				<span class="mobile-num">0{idx + 1}</span>
				<span>{t(item.en, item.idLabel)}</span>
			</span>
			<span class="mobile-arrow" aria-hidden="true">↗</span>
		</a>
	{/each}

	<div class="mobile-foot">
		<div class="mobile-language" role="group" aria-label={t('Language', 'Bahasa')}>
			<button type="button" tabindex={menuOpen ? 0 : -1} onclick={() => setLang('en')} aria-pressed={ui.lang === 'en'}>EN</button>
			<button type="button" tabindex={menuOpen ? 0 : -1} onclick={() => setLang('id')} aria-pressed={ui.lang === 'id'}>ID</button>
		</div>
		<a class="mobile-email" href={`mailto:${contact.email}`} tabindex={menuOpen ? 0 : -1}>{contact.email}</a>
	</div>
</nav>

<style>
	.topbar {
		position: fixed;
		z-index: 100;
		inset: 16px 0 auto;
		pointer-events: none;
	}

	.topbar-inner {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.island {
		pointer-events: auto;
		min-height: 52px;
		display: inline-flex;
		align-items: center;
		border-radius: 999px;
		border: 1px solid var(--color-border);
		background: rgba(255, 255, 255, 0.88);
		color: var(--color-text);
		box-shadow: 0 10px 28px -18px rgba(11, 18, 33, 0.24);
		backdrop-filter: blur(18px);
		-webkit-backdrop-filter: blur(18px);
		transition:
			background-color 280ms var(--ease-out),
			border-color 280ms var(--ease-out),
			color 280ms var(--ease-out),
			box-shadow 280ms var(--ease-out);
	}

	/* Dark-glass state when floating over Hero or Abyssal Navy closing chapter */
	.topbar.over-dark .island {
		border-color: rgba(247, 249, 252, 0.2);
		background: rgba(11, 18, 33, 0.72);
		color: #F7F9FC;
		box-shadow: 0 14px 32px -16px rgba(4, 9, 20, 0.72);
	}

	:global([data-theme='dark']) .topbar .island {
		border-color: rgba(216, 224, 236, 0.16);
		background: rgba(15, 24, 42, 0.82);
		color: #F1F5FB;
		box-shadow: 0 14px 32px -18px rgba(0, 0, 0, 0.7);
	}

	.island-brand {
		gap: 0.6rem;
		padding: 0.35rem 0.9rem 0.35rem 0.4rem;
		font: 600 0.88rem/1 var(--font-display);
		letter-spacing: -0.02em;
	}

	.brand-mark {
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--color-accent);
		color: #FFFFFF;
		font: 600 0.68rem var(--font-mono);
		letter-spacing: 0.02em;
		transition: transform var(--duration) var(--ease-out), background-color var(--duration);
	}

	.topbar.over-dark .brand-mark {
		background: rgba(255, 255, 255, 0.14);
		border: 1px solid rgba(255, 255, 255, 0.28);
		color: #FFFFFF;
	}

	.island-brand:hover .brand-mark {
		transform: scale(1.05);
	}

	.avail-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #22C55E;
		box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.22);
		flex-shrink: 0;
	}

	.island-nav {
		gap: 0.35rem;
		padding: 0.35rem 0.42rem 0.35rem 0.55rem;
	}

	.nav-links {
		display: flex;
		align-items: center;
		gap: 0.12rem;
	}

	.nav-links a {
		min-height: 36px;
		display: inline-flex;
		align-items: center;
		padding: 0.4rem 0.78rem;
		border-radius: 999px;
		font-size: 0.82rem;
		font-weight: 500;
		color: var(--color-text-muted);
		transition: background-color var(--duration), color var(--duration);
	}

	.nav-links a:hover,
	.nav-links a.is-active {
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}

	.topbar.over-dark .nav-links a {
		color: rgba(247, 249, 252, 0.78);
	}

	.topbar.over-dark .nav-links a:hover,
	.topbar.over-dark .nav-links a.is-active {
		background: rgba(255, 255, 255, 0.15);
		color: #FFFFFF;
	}

	.island-sep {
		width: 1px;
		height: 20px;
		background: var(--color-border);
		margin-inline: 0.2rem;
	}

	.topbar.over-dark .island-sep {
		background: rgba(247, 249, 252, 0.2);
	}

	.nav-actions {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}

	.lang-switch {
		height: 36px;
		display: flex;
		align-items: center;
		padding: 3px;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: var(--color-bg);
	}

	.topbar.over-dark .lang-switch {
		border-color: rgba(247, 249, 252, 0.2);
		background: rgba(255, 255, 255, 0.08);
	}

	.lang-switch button {
		min-width: 31px;
		height: 28px;
		border: 0;
		border-radius: 999px;
		background: transparent;
		color: var(--color-text-muted);
		font: 500 0.66rem var(--font-mono);
		cursor: pointer;
		transition: background-color var(--duration), color var(--duration);
	}

	.topbar.over-dark .lang-switch button {
		color: rgba(247, 249, 252, 0.74);
	}

	.lang-switch button[aria-pressed='true'] {
		background: var(--color-accent);
		color: #FFFFFF;
	}

	.topbar.over-dark .lang-switch button[aria-pressed='true'] {
		background: #FFFFFF;
		color: #0B1221;
	}

	.icon-button {
		width: 36px;
		height: 36px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		border: 1px solid var(--color-border);
		border-radius: 50%;
		background: var(--color-surface);
		color: var(--color-text);
		cursor: pointer;
		transition: background-color var(--duration), border-color var(--duration), color var(--duration), transform var(--duration) var(--ease-out);
	}

	.icon-button:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	.topbar.over-dark .icon-button {
		border-color: rgba(247, 249, 252, 0.2);
		background: rgba(255, 255, 255, 0.08);
		color: #F7F9FC;
	}

	.topbar.over-dark .icon-button:hover {
		border-color: rgba(255, 255, 255, 0.52);
		background: rgba(255, 255, 255, 0.16);
		color: #FFFFFF;
	}

	.menu-label {
		display: none;
		font-size: 0.76rem;
		font-weight: 600;
	}

	.menu-button {
		display: none;
	}

	.mobile-menu {
		display: none;
	}

	@media (max-width: 900px) {
		.nav-links,
		.island-sep {
			display: none;
		}

		.island-nav {
			padding-inline: 0.4rem;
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
			z-index: 95;
			inset: 80px 1rem auto;
			display: flex;
			flex-direction: column;
			max-width: 480px;
			margin-inline: auto;
			max-height: calc(100dvh - 96px);
			overflow-y: auto;
			padding: 1.25rem 1.35rem 1.45rem;
			border: 1px solid var(--color-border);
			border-radius: var(--radius-lg);
			background: var(--color-surface);
			color: var(--color-text);
			box-shadow: 0 24px 56px -22px rgba(11, 18, 33, 0.48);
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

		.mobile-menu-head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 0.75rem;
			padding-bottom: 0.9rem;
			border-bottom: 1px solid var(--color-border);
			font: 500 0.66rem var(--font-mono);
			letter-spacing: 0.05em;
			text-transform: uppercase;
			color: var(--color-text-muted);
		}

		.mobile-avail {
			display: inline-flex;
			align-items: center;
			gap: 0.45rem;
			color: var(--color-text);
		}

		.mobile-link {
			min-height: 58px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: 1px solid var(--color-border);
			font: 600 1.45rem var(--font-display);
			letter-spacing: -0.03em;
			transition: color var(--duration);
		}

		.mobile-link-left {
			display: inline-flex;
			align-items: baseline;
			gap: 0.75rem;
		}

		.mobile-num {
			font: 500 0.7rem var(--font-mono);
			color: var(--color-text-muted);
		}

		.mobile-link.is-active,
		.mobile-link:hover {
			color: var(--color-accent);
		}

		.mobile-arrow {
			font-size: 1.15rem;
			color: var(--color-text-muted);
		}

		.mobile-foot {
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			justify-content: space-between;
			gap: 1rem;
			padding-top: 1.25rem;
		}

		.mobile-language {
			display: flex;
			gap: 0.4rem;
		}

		.mobile-language button {
			min-width: 44px;
			min-height: 38px;
			border: 1px solid var(--color-border);
			border-radius: 999px;
			background: var(--color-bg);
			color: var(--color-text);
			font: 500 0.7rem var(--font-mono);
			cursor: pointer;
		}

		.mobile-language button[aria-pressed='true'] {
			border-color: var(--color-accent);
			background: var(--color-accent);
			color: #FFFFFF;
		}

		.mobile-email {
			font: 500 0.8rem var(--font-mono);
			color: var(--color-text-muted);
		}
	}

	@media (max-width: 520px) {
		.topbar {
			inset-block-start: 12px;
		}

		.island {
			min-height: 48px;
		}

		.island-brand {
			padding: 0.3rem 0.65rem 0.3rem 0.32rem;
			gap: 0.45rem;
		}

		.brand-name {
			display: none;
		}

		.brand-mark {
			width: 34px;
			height: 34px;
		}

		.lang-switch {
			height: 34px;
		}

		.lang-switch button {
			min-width: 28px;
			height: 26px;
		}

		.icon-button {
			width: 34px;
			height: 34px;
		}

		.menu-button {
			min-width: 72px;
			padding-inline: 0.68rem;
		}

		.mobile-menu {
			inset: 70px 0.75rem auto;
		}
	}
</style>

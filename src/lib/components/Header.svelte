<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight, Globe, Menu, Moon, X } from '@lucide/svelte';
	import { ArrowRight as AnimatedArrowRight, House, Sun } from '@jis3r/icons';
	import { ui, setLang, setTheme, t } from '#lib/ui.svelte';
	import { contact } from '#lib/data';

	let menuOpen = $state(false);
	let activeId = $state('top');
	let scrollProgress = $state(0);
	let hoveredHome = $state(false);
	let hoveredTheme = $state(false);
	let hoveredCta = $state(false);

	const navItems = [
		{ id: 'top', en: 'Home', idLabel: 'Beranda' },
		{ id: 'projects', en: 'Work', idLabel: 'Proyek' },
		{ id: 'toolkit', en: 'Toolkit', idLabel: 'Toolkit' },
		{ id: 'process', en: 'Process', idLabel: 'Proses' },
		{ id: 'about', en: 'About', idLabel: 'Tentang' },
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

	function toggleLang() {
		setLang(ui.lang === 'en' ? 'id' : 'en');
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

		const onScrollTop = () => {
			if (window.scrollY < 140) activeId = 'top';
			const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
			scrollProgress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
		};
		onScrollTop();
		window.addEventListener('scroll', onScrollTop, { passive: true });

		const mq = window.matchMedia('(min-width: 961px)');
		const onMedia = (e: MediaQueryListEvent) => {
			if (e.matches && menuOpen) closeMenu();
		};
		mq.addEventListener('change', onMedia);

		return () => {
			observer.disconnect();
			window.removeEventListener('scroll', onScrollTop);
			mq.removeEventListener('change', onMedia);
			document.body.classList.remove('menu-open');
		};
	});
</script>

<svelte:window onkeydown={handleKeydown} />

<header class="site-nav">
	<nav class="nav-dock" aria-label={t('Primary navigation', 'Navigasi utama')}>
		<!-- Brand Mark Pod -->
		<a class="dock-brand" href="#top" aria-label="Sabil Ahmad — Home" onclick={closeMenu}>
			<span class="brand-glyph" aria-hidden="true">SA</span>
		</a>

		<span class="dock-bridge" aria-hidden="true"></span>

		<!-- Main Links Pod (Desktop) -->
		<div class="dock-links">
			{#each navItems as item, idx}
				<a
					href={`#${item.id}`}
					class="dock-link"
					class:is-active={activeId === item.id}
					aria-current={activeId === item.id ? 'true' : undefined}
					onmouseenter={() => { if (item.id === 'top') hoveredHome = true; }}
					onmouseleave={() => { if (item.id === 'top') hoveredHome = false; }}
					onfocus={() => { if (item.id === 'top') hoveredHome = true; }}
					onblur={() => { if (item.id === 'top') hoveredHome = false; }}
				>
					{#if item.id === 'top'}
						<span class="mi-wrap" aria-hidden="true">
							<House size={14} animate={hoveredHome} />
						</span>
					{/if}
					<span>{t(item.en, item.idLabel)}</span>
				</a>
				{#if idx < navItems.length - 1}
					<span class="dock-sep" aria-hidden="true"></span>
				{/if}
			{/each}
		</div>

		<!-- Mobile Brand Label -->
		<a class="dock-mobile-title" href="#top" onclick={closeMenu}>
			<span>Sabil Ahmad</span>
		</a>

		<span class="dock-bridge dock-bridge-desktop" aria-hidden="true"></span>

		<!-- Utility Controls Pod: Language + Theme -->
		<div class="dock-utils">
			<button
				type="button"
				class="util-lang"
				onclick={toggleLang}
				aria-label={t('Switch language to Indonesian', 'Ganti bahasa ke Inggris')}
				title={t('Switch to Indonesian', 'Ganti ke Inggris')}
			>
				<Globe size={14} aria-hidden="true" />
				<span>{ui.lang.toUpperCase()}</span>
			</button>

			<button
				type="button"
				class="util-icon"
				onclick={() => setTheme(ui.theme === 'dark' ? 'light' : 'dark')}
				onmouseenter={() => (hoveredTheme = true)}
				onmouseleave={() => (hoveredTheme = false)}
				onfocus={() => (hoveredTheme = true)}
				onblur={() => (hoveredTheme = false)}
				aria-label={ui.theme === 'dark'
					? t('Switch to light theme', 'Ganti ke tema terang')
					: t('Switch to dark theme', 'Ganti ke tema gelap')}
			>
				{#if ui.theme === 'dark'}
					<span class="mi-wrap" aria-hidden="true">
						<Sun size={15} animate={hoveredTheme} />
					</span>
				{:else}
					<Moon size={15} aria-hidden="true" />
				{/if}
			</button>

			<button
				type="button"
				class="util-menu"
				aria-expanded={menuOpen}
				aria-controls="mobile-drawer"
				aria-label={menuOpen
					? t('Close navigation', 'Tutup navigasi')
					: t('Open navigation', 'Buka navigasi')}
				onclick={toggleMenu}
			>
				{#if menuOpen}
					<X size={16} aria-hidden="true" />
				{:else}
					<Menu size={16} aria-hidden="true" />
				{/if}
			</button>
		</div>

		<span class="dock-bridge dock-bridge-desktop" aria-hidden="true"></span>

		<!-- Primary Action Pod (Desktop) -->
		<a
			class="dock-cta"
			href="#contact"
			onmouseenter={() => (hoveredCta = true)}
			onmouseleave={() => (hoveredCta = false)}
			onfocus={() => (hoveredCta = true)}
			onblur={() => (hoveredCta = false)}
		>
			<span class="dock-cta-pill">{t('Start a project', 'Diskusi proyek')}</span>
			<span class="dock-cta-circle" aria-hidden="true">
				<span class="mi-wrap">
					<AnimatedArrowRight size={15} animate={hoveredCta} />
				</span>
			</span>
		</a>

		<!-- Live Reading Progress Hairline -->
		<span class="dock-progress" aria-hidden="true">
			<span class="dock-progress-fill" style={`transform: scaleX(${scrollProgress});`}></span>
		</span>
	</nav>
</header>

<nav
	class="mobile-drawer"
	class:is-open={menuOpen}
	id="mobile-drawer"
	aria-label={t('Mobile navigation', 'Navigasi mobile')}
	aria-hidden={!menuOpen}
>
	<div class="drawer-head">
		<span class="drawer-status">
			<span class="drawer-dot" aria-hidden="true"></span>
			{t('Available for projects', 'Tersedia untuk proyek')}
		</span>
		<span class="drawer-loc">Banjarbaru · ID</span>
	</div>

	<ul class="drawer-list">
		{#each navItems as item, idx}
			<li style={`--drawer-i: ${idx};`}>
				<a
					href={`#${item.id}`}
					class="drawer-link"
					class:is-active={activeId === item.id}
					tabindex={menuOpen ? 0 : -1}
					onclick={closeMenu}
				>
					<span class="drawer-link-left">
						<span class="drawer-num">0{idx + 1}</span>
						<span>{t(item.en, item.idLabel)}</span>
					</span>
					<ArrowRight size={17} aria-hidden="true" />
				</a>
			</li>
		{/each}
	</ul>

	<div class="drawer-foot">
		<a class="pill-cta drawer-cta" href={`mailto:${contact.email}`} tabindex={menuOpen ? 0 : -1} onclick={closeMenu}>
			<span class="pill-cta-label">{t('Send email', 'Kirim email')}</span>
			<span class="pill-cta-orb" aria-hidden="true"><ArrowRight size={16} /></span>
		</a>
		<a class="drawer-email" href={`mailto:${contact.email}`} tabindex={menuOpen ? 0 : -1}>
			{contact.email}
		</a>
	</div>
</nav>

<style>
	.site-nav {
		position: fixed;
		z-index: 100;
		inset: 16px 0 auto;
		display: flex;
		justify-content: center;
		padding-inline: 12px;
		pointer-events: none;
	}

	.nav-dock {
		position: relative;
		overflow: hidden;
		pointer-events: auto;
		display: inline-flex;
		align-items: center;
		max-width: 100%;
		padding: 6px;
		border-radius: var(--radius-pill);
		background: var(--color-navy);
		border: 1px solid rgba(220, 231, 255, 0.16);
		box-shadow: var(--shadow-nav);
		color: #F7F9FC;
	}

	.dock-progress {
		position: absolute;
		left: 24px;
		right: 24px;
		bottom: 0;
		height: 2px;
		pointer-events: none;
		overflow: hidden;
		border-radius: 999px;
	}

	.dock-progress-fill {
		display: block;
		width: 100%;
		height: 100%;
		background: linear-gradient(90deg, rgba(96, 165, 250, 0.45) 0%, #93C5FD 100%);
		transform-origin: left center;
		transition: transform 80ms linear;
	}

	.dock-brand {
		width: 44px;
		height: 44px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--color-navy-elevated);
		border: 1px solid rgba(220, 231, 255, 0.18);
		color: #F7F9FC;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.dock-brand:hover {
		background: var(--color-sky);
		color: var(--color-sky-ink);
		transform: scale(1.04);
	}

	.brand-glyph {
		font: 600 0.78rem/1 var(--font-display);
		letter-spacing: -0.02em;
	}

	.dock-bridge {
		width: 6px;
		height: 18px;
		flex-shrink: 0;
		background: transparent;
	}

	.dock-links {
		display: flex;
		align-items: center;
		gap: 2px;
		padding-inline: 2px;
	}

	.dock-link {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0 0.9rem;
		border-radius: var(--radius-pill);
		font: 500 0.84rem/1 var(--font-body);
		color: rgba(249, 249, 249, 0.76);
		white-space: nowrap;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out);
	}

	.dock-link:hover {
		color: #FFFFFF;
		background: rgba(249, 249, 249, 0.08);
	}

	.dock-link.is-active {
		background: #FFFFFF;
		color: #0F172A;
	}

	.dock-sep {
		width: 1px;
		height: 14px;
		background: rgba(249, 249, 249, 0.14);
		flex-shrink: 0;
	}

	.dock-mobile-title {
		display: none;
	}

	.dock-utils {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 2px 4px;
		border-radius: var(--radius-pill);
		border: 1px solid rgba(249, 249, 249, 0.14);
		background: rgba(255, 255, 255, 0.04);
	}

	.util-lang {
		min-height: 36px;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0 0.7rem;
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: rgba(249, 249, 249, 0.86);
		font: 500 0.76rem/1 var(--font-mono);
		cursor: pointer;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out);
	}

	.util-lang:hover {
		background: rgba(249, 249, 249, 0.12);
		color: #FFFFFF;
	}

	.util-icon,
	.util-menu {
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		border: 0;
		border-radius: 50%;
		background: transparent;
		color: rgba(249, 249, 249, 0.84);
		cursor: pointer;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out);
	}

	.util-icon:hover,
	.util-menu:hover {
		background: rgba(249, 249, 249, 0.12);
		color: #FFFFFF;
	}

	.util-menu {
		display: none;
	}

	.dock-cta {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		flex-shrink: 0;
	}

	.dock-cta-pill {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		padding: 0 1.05rem;
		border-radius: var(--radius-pill);
		background: var(--color-sky);
		color: var(--color-sky-ink);
		font: 600 0.82rem/1 var(--font-body);
		white-space: nowrap;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.dock-cta-circle {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--color-sky);
		color: var(--color-sky-ink);
		transition:
			background-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.dock-cta:hover .dock-cta-pill,
	.dock-cta:hover .dock-cta-circle {
		background: var(--color-sky-hover);
	}

	.dock-link:active,
	.util-lang:active,
	.util-icon:active,
	.util-menu:active {
		transform: scale(0.93);
	}

	.util-icon :global(svg) {
		transition: transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.util-icon:hover :global(svg) {
		transform: rotate(22deg) scale(1.08);
	}

	.util-lang :global(svg) {
		transition: transform 280ms var(--ease-out);
	}

	.util-lang:hover :global(svg) {
		transform: rotate(18deg);
	}

	.dock-cta:hover .dock-cta-circle {
		transform: translateX(3px) scale(1.05);
	}

	.dock-cta:hover .dock-cta-circle :global(svg) {
		animation: arrowSweep 340ms var(--ease-out);
	}

	.dock-cta:active .dock-cta-pill,
	.dock-cta:active .dock-cta-circle {
		transform: scale(0.97);
	}

	.mobile-drawer {
		display: none;
	}

	@media (max-width: 1080px) {
		.dock-link {
			padding: 0 0.7rem;
			font-size: 0.8rem;
		}
	}

	@media (max-width: 960px) {
		.nav-dock {
			width: min(100%, 480px);
			justify-content: space-between;
			gap: 0.5rem;
			padding: 5px;
		}

		.dock-links,
		.dock-cta,
		.dock-bridge {
			display: none;
		}

		.dock-mobile-title {
			min-height: 44px;
			display: inline-flex;
			align-items: center;
			font: 500 0.92rem/1 var(--font-display);
			letter-spacing: -0.02em;
			color: #F7F9FC;
			margin-right: auto;
			padding-left: 0.35rem;
		}

		.util-lang {
			min-height: 40px;
			padding-inline: 0.65rem;
		}

		.util-icon,
		.util-menu {
			width: 40px;
			height: 40px;
		}

		.util-menu {
			display: grid;
			background: var(--color-sky);
			color: var(--color-sky-ink);
		}

		.util-menu:hover {
			background: var(--color-sky-hover);
			color: var(--color-sky-ink);
		}

		.mobile-drawer {
			position: fixed;
			z-index: 95;
			inset: 80px 12px auto;
			display: flex;
			flex-direction: column;
			width: min(calc(100% - 24px), 480px);
			margin-inline: auto;
			max-height: calc(100dvh - 96px);
			overflow-y: auto;
			padding: 1.25rem 1.35rem 1.45rem;
			border-radius: var(--radius-lg);
			background: var(--color-navy);
			border: 1px solid rgba(220, 231, 255, 0.16);
			color: #F7F9FC;
			box-shadow: 0 24px 56px -20px rgba(4, 9, 20, 0.72);
			opacity: 0;
			visibility: hidden;
			transform: translateY(-10px);
			transition:
				opacity var(--dur-micro) var(--ease-out),
				transform var(--dur-micro) var(--ease-out),
				visibility var(--dur-micro);
		}

		.mobile-drawer.is-open {
			opacity: 1;
			visibility: visible;
			transform: translateY(0);
		}

		.drawer-head {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 0.75rem;
			padding-bottom: 0.9rem;
			border-bottom: 1px solid rgba(249, 249, 249, 0.12);
			font: 500 0.7rem/1 var(--font-mono);
			letter-spacing: 0.06em;
			text-transform: uppercase;
			color: rgba(249, 249, 249, 0.68);
		}

		.drawer-status {
			display: inline-flex;
			align-items: center;
			gap: 0.45rem;
			color: #F9F9F9;
		}

		.drawer-dot {
			width: 7px;
			height: 7px;
			border-radius: 50%;
			background: var(--color-sky);
		}

		.drawer-list li {
			opacity: 0;
			transform: translateX(-8px);
			transition:
				opacity 260ms var(--ease-out) calc(var(--drawer-i, 0) * 35ms),
				transform 300ms var(--ease-out) calc(var(--drawer-i, 0) * 35ms);
		}

		.mobile-drawer.is-open .drawer-list li {
			opacity: 1;
			transform: translateX(0);
		}

		.drawer-link {
			min-height: 54px;
			display: flex;
			align-items: center;
			justify-content: space-between;
			border-bottom: 1px solid rgba(220, 231, 255, 0.12);
			font: 500 1.25rem/1 var(--font-display);
			letter-spacing: -0.025em;
			color: rgba(247, 249, 252, 0.88);
			transition: color var(--dur-micro);
		}

		.drawer-link.is-active,
		.drawer-link:hover {
			color: var(--color-sky);
		}

		.drawer-link-left {
			display: inline-flex;
			align-items: baseline;
			gap: 0.75rem;
		}

		.drawer-num {
			font: 500 0.72rem/1 var(--font-mono);
			color: rgba(249, 249, 249, 0.5);
		}

		.drawer-foot {
			display: flex;
			flex-direction: column;
			gap: 0.85rem;
			padding-top: 1.2rem;
		}

		.drawer-cta {
			width: 100%;
		}

		.drawer-cta :global(.pill-cta-label) {
			flex: 1;
			background: var(--color-sky);
			color: var(--color-sky-ink);
		}

		.drawer-cta :global(.pill-cta-orb) {
			background: var(--color-sky);
			color: var(--color-sky-ink);
		}

		.drawer-email {
			min-height: 44px;
			display: inline-flex;
			align-items: center;
			font: 400 0.82rem/1.4 var(--font-mono);
			color: rgba(249, 249, 249, 0.68);
		}
	}

	@media (max-width: 380px) {
		.dock-mobile-title {
			font-size: 0.84rem;
		}

		.util-lang span {
			display: none;
		}
	}
</style>

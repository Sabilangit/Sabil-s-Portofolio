<script lang="ts">
	import { tick } from 'svelte';
	import { ArrowLeft, ArrowUpRight, Check, Copy } from '@lucide/svelte';
	import { contact } from '#lib/data';
	import { ui, t, setLang } from '#lib/ui.svelte';
	import { uiAudio } from '#lib/audio';
	import HeaderWaveform from './HeaderWaveform.svelte';
	import SlotText from './SlotText.svelte';

	let {
		caseOpen = false,
		caseAccent = '',
		onCloseCase
	}: {
		caseOpen?: boolean;
		caseAccent?: string;
		onCloseCase?: () => void;
	} = $props();

	let open = $state(false);
	let hoveredNav = $state(-1);
	let copied = $state(false);
	let trigger: HTMLButtonElement;
	let drawer = $state<HTMLElement>();
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

	const links = [
		{ href: '#top', en: 'Home', id: 'Beranda' },
		{ href: '#projects', en: 'Projects', id: 'Proyek' },
		{ href: '#process', en: 'Process', id: 'Proses' },
		{ href: '#toolkit', en: 'Toolkit', id: 'Toolkit' },
		{ href: '#about', en: 'About', id: 'Tentang' },
		{ href: '#contact', en: 'Contact', id: 'Kontak' }
	];

	function close() {
		open = false;
	}

	function escape(event: KeyboardEvent) {
		if (open && event.key === 'Escape') {
			open = false;
			trigger?.focus();
		}
	}

	async function toggle() {
		uiAudio.play('click');
		open = !open;
		if (open) {
			await tick();
			drawer?.querySelector('a')?.focus({ preventScroll: true });
		}
	}

	async function navigate(href: string, event: MouseEvent) {
		uiAudio.play('click');
		if (caseOpen) onCloseCase?.();
		close();
		if (href === '#top') {
			event.preventDefault();
			window.scrollTo({ top: 0, behavior: 'smooth' });
		}
	}

	async function copyEmail() {
		uiAudio.play('click');
		try {
			await navigator.clipboard.writeText(contact.email);
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 2200);
		} catch {
			/* Fallback handled by footer */
		}
	}
</script>

<svelte:window onkeydown={escape} />

<header class="l-header" class:is-menu-open={open} class:is-case-open={caseOpen}>
	<a
		href="#top"
		class="l-logo"
		style={caseOpen && caseAccent ? `color: ${caseAccent}; mix-blend-mode: normal;` : undefined}
		onclick={(e) => navigate('#top', e)}
		aria-label="Sabil Ahmad — Back to top"
	>
		SABIL&nbsp;AHMAD
	</a>

	<div class="l-header-right">
		<HeaderWaveform />

		<button
			type="button"
			class="l-lang-btn"
			aria-label={t('Switch to Bahasa Indonesia', 'Switch to English')}
			onclick={() => {
				uiAudio.play('click');
				setLang(ui.lang === 'id' ? 'en' : 'id');
			}}
		>
			{ui.lang === 'id' ? 'ID' : 'EN'}
		</button>

		{#if caseOpen && onCloseCase}
			<button
				type="button"
				class="l-back-pill"
				aria-label={t('Back to projects', 'Kembali ke proyek')}
				onclick={() => {
					uiAudio.play('click');
					onCloseCase();
				}}
			>
				<ArrowLeft size={16} strokeWidth={2.2} />
			</button>
		{:else}
			<a
				href="#contact"
				class="l-talk-pill"
				onpointerenter={() => uiAudio.play('hover')}
				onclick={(e) => navigate('#contact', e)}
			>
				<span class="l-talk-arrow" aria-hidden="true"><ArrowLeft size={14} strokeWidth={2.2} /></span>
				<span class="l-talk-label">{t("LET'S TALK", 'NGOBROL')}</span>
				<span class="l-talk-dot" aria-hidden="true"></span>
			</a>
		{/if}

		<button
			type="button"
			class="l-menu-pill"
			class:is-open={open}
			bind:this={trigger}
			aria-expanded={open}
			aria-controls="l-menu-drawer"
			aria-label={open ? t('Close menu', 'Tutup menu') : t('Open menu', 'Buka menu')}
			onpointerenter={() => uiAudio.play('hover')}
			onclick={toggle}
		>
			<span class="l-menu-text">
				<span class="l-menu-word">{open ? t('CLOSE', 'TUTUP') : 'MENU'}</span>
			</span>
			<span class="l-menu-dots" aria-hidden="true">
				<i></i><i></i>
			</span>
		</button>
	</div>
</header>

{#if open}
	<div class="l-menu-backdrop" onclick={close} aria-hidden="true"></div>
	<nav
		id="l-menu-drawer"
		class="l-menu-drawer"
		bind:this={drawer}
		aria-label={t('Main navigation', 'Navigasi utama')}
	>
		<!-- Card 1: White Primary Nav -->
		<div class="menu-card menu-card-nav" style:--delay="0s">
			<ul>
				{#each links as link, i (link.href)}
					<li>
						<a
							href={link.href}
							onpointerenter={() => {
								hoveredNav = i;
								uiAudio.play('hover');
							}}
							onpointerleave={() => (hoveredNav = -1)}
							onclick={(e) => navigate(link.href, e)}
						>
							<span class="menu-idx">{String(i + 1).padStart(2, '0')}</span>
							<SlotText text={ui.lang === 'id' ? link.id.toUpperCase() : link.en.toUpperCase()} active={hoveredNav === i} />
							<span class="menu-dot" aria-hidden="true"></span>
						</a>
					</li>
				{/each}
			</ul>
		</div>

		<!-- Card 2: White Contact / Quick Copy -->
		<div class="menu-card menu-card-contact" style:--delay="0.04s">
			<span class="mono-label menu-muted">{t('Direct email', 'Email langsung')}</span>
			<div class="menu-email-row">
				<a href={'mailto:' + contact.email} class="menu-email" onclick={close}>
					{contact.email}
				</a>
				<button type="button" class="menu-copy" onclick={copyEmail} aria-label={t('Copy email', 'Salin email')}>
					{#if copied}<Check size={16} />{:else}<Copy size={16} />{/if}
				</button>
			</div>
			<div class="menu-socials">
				<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} /></a>
				<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} /></a>
			</div>
		</div>

		<!-- Card 3: Black Contrast Card (mirrors Lusion Labs card) -->
		<a
			href={contact.github}
			target="_blank"
			rel="noopener noreferrer"
			class="menu-card menu-card-labs"
			style:--delay="0.08s"
			onpointerenter={() => uiAudio.play('hover')}
			onclick={close}
		>
			<div>
				<span class="mono-label" style="opacity:0.6">{t('Open source', 'Kode sumber')}</span>
				<strong>GITHUB LABS</strong>
			</div>
			<span class="labs-arrow" aria-hidden="true"><ArrowUpRight size={28} strokeWidth={1.8} /></span>
		</a>
	</nav>
{/if}

<style>
	.l-header {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 60;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: clamp(16px, 2.1vw, 28px) var(--pad-x);
		pointer-events: none;
	}
	.l-header > * {
		pointer-events: auto;
	}

	.l-logo {
		font-family: var(--font-display);
		font-size: clamp(14px, 1.05vw, 18px);
		font-weight: 650;
		letter-spacing: 0.08em;
		color: #111218;
		white-space: nowrap;
		transition: color 0.35s ease;
		min-height: 44px;
	}

	:global(html.is-header-dark) .l-logo,
	:global(html.is-header-dark) .l-lang-btn {
		color: #f0f1fa;
	}

	.l-header-right {
		display: flex;
		align-items: center;
		gap: clamp(8px, 1vw, 14px);
	}

	.l-lang-btn {
		min-width: 44px;
		height: 44px;
		padding: 0 10px;
		border-radius: 9999px;
		font-family: var(--font-mono);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.06em;
		color: #111218;
		transition: transform 0.2s var(--ease-out), color 0.35s ease;
	}
	.l-lang-btn:hover {
		transform: scale(1.06);
	}

	.l-back-pill {
		width: 46px;
		height: 46px;
		border-radius: 9999px;
		background: #ffffff;
		color: #111218;
		box-shadow: 0 8px 24px rgba(0, 0, 0, 0.22);
		transition: transform 0.25s var(--ease-out), background-color 0.25s ease, color 0.25s ease;
	}
	.l-back-pill:hover {
		background: var(--l-blue);
		color: #ffffff;
		transform: translateX(-2px);
	}

	.l-talk-pill {
		position: relative;
		height: 46px;
		padding: 0 20px 0 22px;
		border-radius: 9999px;
		background: var(--l-slate-pill);
		color: #f0f1fa;
		font-family: var(--font-display);
		font-size: 12.5px;
		font-weight: 560;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		overflow: hidden;
		transition: background-color 0.32s cubic-bezier(0.22, 1, 0.36, 1), transform 0.22s var(--ease-out);
	}
	.l-talk-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #f0f1fa;
		transition: transform 0.28s ease, opacity 0.2s ease;
	}
	.l-talk-label {
		transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.l-talk-arrow {
		position: absolute;
		left: 16px;
		top: 50%;
		transform: translate(-10px, -50%);
		opacity: 0;
		transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease;
	}
	@media (hover: hover) and (pointer: fine) {
		.l-talk-pill:hover {
			background: var(--l-blue-menu);
		}
		.l-talk-pill:hover .l-talk-dot {
			transform: scale(0);
			opacity: 0;
		}
		.l-talk-pill:hover .l-talk-label {
			transform: translateX(10px);
		}
		.l-talk-pill:hover .l-talk-arrow {
			opacity: 1;
			transform: translate(0, -50%);
		}
	}

	.l-menu-pill {
		height: 46px;
		padding: 0 18px 0 20px;
		border-radius: 9999px;
		background: #e4e6f0;
		color: #111218;
		font-family: var(--font-display);
		font-size: 12.5px;
		font-weight: 560;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		gap: 10px;
		box-shadow: 0 4px 18px rgba(17, 18, 24, 0.08);
		transition: background-color 0.28s ease, color 0.28s ease, transform 0.22s var(--ease-out);
	}
	.l-menu-pill:hover,
	.l-menu-pill.is-open {
		background: #ffffff;
	}
	.l-menu-dots {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
	}
	.l-menu-dots i {
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: currentColor;
		display: block;
	}
	.l-menu-pill:hover .l-menu-dots,
	.l-menu-pill.is-open .l-menu-dots {
		transform: rotate(270deg);
	}

	/* Menu Backdrop & Stacked 3-Card Drawer */
	.l-menu-backdrop {
		position: fixed;
		inset: 0;
		z-index: 54;
		background: linear-gradient(270deg, rgba(11, 11, 18, 0.62) 0%, rgba(11, 11, 18, 0.12) 60%, rgba(11, 11, 18, 0) 100%);
		animation: fadeIn 0.28s ease both;
	}
	.l-menu-drawer {
		position: fixed;
		top: clamp(74px, 7.5vw, 96px);
		right: var(--pad-x);
		bottom: clamp(18px, 3vh, 32px);
		z-index: 55;
		width: min(390px, calc(100vw - var(--pad-x) * 2));
		display: flex;
		flex-direction: column;
		gap: 12px;
		overflow-y: auto;
	}

	.menu-card {
		border-radius: 18px;
		padding: 22px 24px;
		animation: cardSlide 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
		animation-delay: var(--delay, 0s);
	}

	.menu-card-nav {
		background: #ffffff;
		color: #111218;
		flex: 1 0 auto;
		display: flex;
		align-items: center;
	}
	.menu-card-nav ul {
		list-style: none;
		width: 100%;
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.menu-card-nav a {
		width: 100%;
		justify-content: flex-start;
		padding: 8px 4px;
		font-family: var(--font-display);
		font-size: clamp(22px, 2vw, 28px);
		font-weight: 500;
		letter-spacing: -0.025em;
		gap: 14px;
		transition: color 0.22s ease;
	}
	.menu-card-nav a:hover {
		color: var(--l-blue);
	}
	.menu-idx {
		font-family: var(--font-mono);
		font-size: 11px;
		opacity: 0.42;
		width: 22px;
	}
	.menu-dot {
		margin-left: auto;
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--l-blue);
		opacity: 0;
		transform: scale(0.4);
		transition: opacity 0.2s ease, transform 0.24s ease;
	}
	.menu-card-nav a:hover .menu-dot {
		opacity: 1;
		transform: scale(1);
	}

	.menu-card-contact {
		background: #ffffff;
		color: #111218;
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.menu-muted {
		color: var(--l-muted);
	}
	.menu-email-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}
	.menu-email {
		font-size: 15px;
		font-weight: 550;
		word-break: break-all;
		justify-content: flex-start;
	}
	.menu-email:hover {
		color: var(--l-blue);
	}
	.menu-copy {
		width: 38px;
		height: 38px;
		border-radius: 9999px;
		background: var(--l-bg);
		color: #111218;
		flex-shrink: 0;
	}
	.menu-copy:hover {
		background: var(--l-blue);
		color: #ffffff;
	}
	.menu-socials {
		display: flex;
		gap: 16px;
		font-size: 13px;
		font-weight: 500;
		color: var(--l-muted);
	}
	.menu-socials a:hover {
		color: var(--l-blue);
	}

	.menu-card-labs {
		background: #0d0e14;
		color: #f0f1fa;
		display: flex;
		align-items: center;
		justify-content: space-between;
		text-align: left;
		transition: background-color 0.3s ease, transform 0.25s var(--ease-out);
	}
	.menu-card-labs strong {
		display: block;
		font-family: var(--font-display);
		font-size: 24px;
		font-weight: 550;
		letter-spacing: -0.02em;
		margin-top: 2px;
	}
	.labs-arrow {
		transition: transform 0.28s var(--ease-out);
	}
	.menu-card-labs:hover {
		background: var(--l-blue);
	}
	.menu-card-labs:hover .labs-arrow {
		transform: translate(3px, -3px);
	}

	/* Mobile Full-Screen Electric Cobalt Flood (mirrors lusion.co <=812px) */
	@media (max-width: 812px) {
		.l-talk-pill {
			display: none;
		}
		.l-menu-pill {
			width: 46px;
			padding: 0;
		}
		.l-menu-text {
			display: none;
		}
		.l-header.is-menu-open .l-logo,
		.l-header.is-menu-open .l-lang-btn {
			color: #ffffff;
			mix-blend-mode: normal;
		}
		.l-menu-backdrop {
			background: var(--l-blue-menu);
		}
		.l-menu-drawer {
			inset: 78px var(--pad-x) 20px;
			width: auto;
		}
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes cardSlide {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.985);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.menu-card,
		.l-menu-backdrop {
			animation: none;
		}
	}
</style>

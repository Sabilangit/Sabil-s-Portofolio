<script lang="ts">
	import { tick } from 'svelte';
	import { Menu, Moon, Sun, X, ArrowUpRight } from '@lucide/svelte';
	import { ui, t, setLang, setTheme } from '#lib/ui.svelte';
	import Mark from './Mark.svelte';
	let open = $state(false);
	let trigger: HTMLButtonElement;
	let nav: HTMLElement;
	let bar: HTMLElement;
	function dismiss(event: Event) {
		if (open && !bar.contains(event.target as Node)) open = false;
	}
	function escape(event: KeyboardEvent) {
		if (open && event.key === 'Escape') {
			open = false;
			trigger.focus();
		}
	}
	async function toggle() {
		open = !open;
		if (open) {
			await tick();
			nav.querySelector('a')?.focus({ preventScroll: true });
		}
	}
</script>

<svelte:window onkeydown={escape} onpointerdown={dismiss} onfocusin={dismiss} />
<header id="top">
	<div class="wrap nav" bind:this={bar}>
		<a href="#top" class="brand" onclick={() => (open = false)}><Mark /> Sabilangit</a>
		<nav id="navigation" bind:this={nav} class:open aria-label={t('Main', 'Utama')}>
			<a href="#projects" onclick={() => (open = false)}>{t('Work', 'Proyek')}</a>
			<a href="#toolkit" onclick={() => (open = false)}>Toolkit</a>
			<a href="#process" onclick={() => (open = false)}>{t('Process', 'Proses')}</a>
			<a href="#about" onclick={() => (open = false)}>{t('About', 'Tentang')}</a>
		</nav>
		<div class="options">
			<button
				id="lang"
				aria-label={t('Bahasa Indonesia', 'English')}
				onclick={() => setLang(ui.lang === 'id' ? 'en' : 'id')}
			>
				<b>{ui.lang.toUpperCase()}</b> / {t('ID', 'EN')}
			</button>
			<button
				id="theme"
				aria-label={t('Dark theme', 'Tema gelap')}
				aria-pressed={ui.theme === 'dark'}
				onclick={() => setTheme(ui.theme === 'dark' ? 'light' : 'dark')}
			>
				{#if ui.theme === 'dark'}<Sun />{:else}<Moon />{/if}
			</button>
			<a href="#contact" class="contact" onclick={() => (open = false)}>
				{t('Contact', 'Kontak')}
				<ArrowUpRight />
			</a>
			<button
				id="menu"
				bind:this={trigger}
				aria-expanded={open}
				aria-controls="navigation"
				aria-label="Menu"
				onclick={toggle}
			>
				{#if open}<X />{:else}<Menu />{/if}
			</button>
		</div>
	</div>
</header>

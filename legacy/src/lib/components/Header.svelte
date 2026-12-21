<script lang="ts">
	import { tick } from 'svelte';
	import { ArrowUpRight, Moon, Sun, Menu, X, Volume2, VolumeX } from '@lucide/svelte';
	import { ui, t, setTheme, setLang } from '#lib/ui.svelte';
	import { uiAudio } from '#lib/audio';
	import { projects } from '#lib/data';
	import Mark from './Mark.svelte';
	import { magnetic } from '#lib/actions/magnetic';
	let open = $state(false);
	let sound = $state(uiAudio.enabled);
	let bar: HTMLElement;
	let trigger: HTMLButtonElement;
	let drawer: HTMLElement;
	function dismiss(event: Event) {
		if (open && !bar.contains(event.target as Node)) open = false;
	}
	function escape(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			open = false;
			trigger.focus();
		}
	}
	async function toggle() {
		open = !open;
		if (open) {
			await tick();
			drawer.querySelector('a')?.focus({ preventScroll: true });
		}
	}
</script>

<svelte:window
	onpointerdown={dismiss}
	onfocusin={dismiss}
	onkeydown={escape}
	onresize={() => {
		if (innerWidth > 980) open = false;
	}}
/>
{#snippet audio()}
	<button
		class="sound"
		aria-pressed={sound}
		aria-label={t('Interface sounds', 'Suara antarmuka')}
		onclick={() => {
			sound = !sound;
			uiAudio.setEnabled(sound);
		}}
	>
		{#if sound}<Volume2 />{:else}<VolumeX />{/if}
	</button>
{/snippet}
<header bind:this={bar}>
	<a class="logo" href="#top" onclick={() => (open = false)}><Mark /></a>
	<nav aria-label={t('Main', 'Utama')}>
		<a href="#musa">{t('Work', 'Karya')} <sup>03</sup></a>
		<a href="#about">{t('About', 'Tentang')}</a><a href="#toolkit">Toolkit</a>
	</nav>
	<div class="util">
		{@render audio()}
		<button
			id="lang"
			aria-label={t('Bahasa Indonesia', 'English')}
			onclick={() => setLang(ui.lang === 'id' ? 'en' : 'id')}
		>
			{#if ui.lang === 'id'}<b>ID</b><span>/</span>EN{:else}ID<span>/</span><b>EN</b>{/if}
		</button>
		<button
			id="theme"
			aria-label={t('Dark theme', 'Tema gelap')}
			aria-pressed={ui.theme === 'dark'}
			onclick={() => setTheme(ui.theme === 'dark' ? 'light' : 'dark')}
		>
			{#if ui.theme === 'dark'}<Sun />{:else}<Moon />{/if}
		</button>
		<a class="pill" href="#contact" onclick={() => (open = false)} use:magnetic={{ strength: 6 }}>
			{t('Contact', 'Kontak')}
			<ArrowUpRight />
		</a>
		<button
			id="menu"
			bind:this={trigger}
			aria-expanded={open}
			aria-controls="drawer"
			aria-label="Menu"
			onclick={toggle}
		>
			{#if open}<X />{:else}<Menu />{/if}
		</button>
	</div>
	<div bind:this={drawer} id="drawer" hidden={!open}>
		{#each projects as p (p.name)}
			<a href={'#' + p.showcase.scene} onclick={() => (open = false)}>{p.name}<ArrowUpRight /></a>
		{/each}
		<a href="#about" onclick={() => (open = false)}>{t('About', 'Tentang')}<ArrowUpRight /></a>
		<a href="#toolkit" onclick={() => (open = false)}>Toolkit<ArrowUpRight /></a>
		<a href="#contact" onclick={() => (open = false)}>{t('Contact', 'Kontak')}<ArrowUpRight /></a>
		{@render audio()}
	</div>
</header>

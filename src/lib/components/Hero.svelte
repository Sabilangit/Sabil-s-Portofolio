<script lang="ts">
	import { onMount } from 'svelte';
	let language = $state<'en' | 'id'>('en');

	onMount(() => {
		language = localStorage.getItem('lang') === 'id' ? 'id' : 'en';
		function handleLang(event: Event) {
			language = (event as CustomEvent<'en' | 'id'>).detail;
		}
		window.addEventListener('langchange', handleLang);
		return () => window.removeEventListener('langchange', handleLang);
	});
</script>

<section class="hero" id="top" aria-labelledby="hero-title">
	<div class="wrap hero-grid">
		<div class="hero-meta reveal">
			<span class="availability">{language === 'id' ? 'Terbuka untuk proyek' : 'Available for projects'}</span>
			<span>Banjarmasin, Indonesia</span>
		</div>
		<div class="hero-copy reveal">
			<p class="hero-kicker">Flutter · Node.js · Developer</p>
			<h1 id="hero-title">{language === 'id' ? 'Perangkat lunak untuk' : 'Software made'} <em>{language === 'id' ? 'kehidupan nyata.' : 'for real life.'}</em></h1>
			<p class="hero-summary">{language === 'id' ? 'Saya membangun aplikasi mobile dan web yang mengubah ide jelas menjadi perangkat lunak praktis dan aksesibel.' : 'I build mobile and web applications that turn clear ideas into practical, accessible software.'}</p>
			<div class="hero-actions">
				<a class="button button-primary" href="#projects">{language === 'id' ? 'Lihat proyek pilihan' : 'Explore selected work'}</a>
				<a class="button" href="#contact">{language === 'id' ? 'Mulai proyek' : 'Start a project'}</a>
			</div>
		</div>
		<div class="hero-specimen reveal" aria-label="Sabil Ahmad developer specimen">
			<div class="specimen-head"><span>SA / 01</span><span>DEV</span></div>
			<div class="specimen-center"><div class="specimen-mark" aria-hidden="true">S<span>A</span></div></div>
			<div class="specimen-foot"><span>FLUTTER</span><span>NODE.JS</span></div>
		</div>
	</div>
</section>

<style>
	.hero { position: relative; min-height: calc(100svh - 72px); display: flex; align-items: center; overflow: hidden; border-bottom: 1px solid var(--color-line); }
	.hero-grid { display: grid; grid-template-columns: minmax(0, 1.38fr) minmax(280px, .62fr); gap: clamp(2rem, 7vw, 7rem); align-items: end; padding-block: clamp(4rem, 10vh, 8rem); }
	.hero-meta { grid-column: 1 / -1; display: flex; justify-content: space-between; align-items: center; padding-bottom: 1.2rem; border-bottom: 1px solid var(--color-line); font: 500 .72rem var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: var(--color-muted); }
	.availability { display: flex; align-items: center; gap: .55rem; color: var(--color-deep-navy); }
	.availability::before { content: ""; width: 9px; height: 9px; border-radius: 50%; background: var(--color-ocean-blue); }
	.hero-kicker { display: flex; align-items: center; gap: .8rem; margin-bottom: 1.5rem; font-size: .9rem; color: var(--color-muted); }
	.hero-kicker::before { content: ""; width: 48px; height: 2px; background: var(--color-ocean-blue); }
	h1 { max-width: 9.5ch; font: 800 clamp(3.7rem, 7.8vw, 8.1rem)/.82 var(--font-display); letter-spacing: -.075em; }
	h1 em { font-family: var(--font-editorial); font-weight: 500; color: var(--color-ocean-blue); }
	.hero-summary { max-width: 38rem; margin-top: 2.2rem; color: var(--color-muted); font-size: clamp(1.05rem, 1.5vw, 1.22rem); }
	.hero-actions { display: flex; flex-wrap: wrap; gap: .65rem; margin-top: 2rem; }
	.button { min-height: 48px; display: inline-flex; align-items: center; justify-content: center; gap: .6rem; border: 1px solid var(--color-deep-navy); border-radius: 2px; padding: .75rem 1.15rem; background: transparent; font-size: .88rem; font-weight: 700; transition: transform var(--duration) var(--ease-out), background var(--duration), color var(--duration); }
	.button-primary { background: var(--color-ocean-blue); border-color: var(--color-ocean-blue); color: #FAFAFA; }
	.button:hover { transform: translateY(-2px); }
	.button-primary:hover { background: var(--color-deep-navy); border-color: var(--color-deep-navy); }
	.hero-specimen { aspect-ratio: .88/1; max-height: 520px; display: grid; grid-template-rows: auto 1fr auto; border: 1px solid var(--color-deep-navy); background: var(--color-ice-blue); color: var(--color-deep-navy); }
	.specimen-head, .specimen-foot { display: flex; justify-content: space-between; gap: 1rem; padding: .75rem 1rem; font: 500 .68rem var(--font-mono); text-transform: uppercase; }
	.specimen-head { border-bottom: 1px solid var(--color-line); }
	.specimen-foot { border-top: 1px solid var(--color-line); }
	.specimen-center { position: relative; display: grid; place-items: center; overflow: hidden; }
	.specimen-center::before, .specimen-center::after { content: ""; position: absolute; border: 1px solid var(--color-ocean-blue); }
	.specimen-center::before { width: 70%; aspect-ratio: 1; border-radius: 50%; }
	.specimen-center::after { width: 46%; height: 46%; transform: rotate(45deg); }
	.specimen-mark { position: relative; z-index: 1; font: 800 clamp(4.5rem, 8vw, 8rem)/1 var(--font-display); letter-spacing: -.12em; }
	.specimen-mark span { color: var(--color-ocean-blue); }

	@media (max-width: 860px) {
		.hero-grid { grid-template-columns: 1fr; }
		.hero-specimen { width: min(420px, 100%); max-height: 420px; justify-self: end; }
	}
	@media (max-width: 600px) {
		.hero { min-height: auto; }
		.hero-grid { padding-block: 2.5rem 3.5rem; }
		.hero-meta { align-items: flex-start; }
		h1 { font-size: clamp(3.2rem, 16vw, 5.4rem); }
		.hero-summary { font-size: 1rem; }
		.hero-actions .button { flex: 1 1 150px; }
		.hero-specimen { width: 100%; max-height: 360px; }
	}
</style>

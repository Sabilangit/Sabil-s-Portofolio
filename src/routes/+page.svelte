<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { projectForHash, type Scene } from '#lib/showcase';
	import { t } from '#lib/ui.svelte';
	import Preloader from '#lib/components/Preloader.svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Philosophy from '#lib/components/Philosophy.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import Profile from '#lib/components/Profile.svelte';
	import WebGLTunnel from '#lib/components/WebGLTunnel.svelte';

	let active = $state<Scene>('kontribusiq');
	let heroReady = $state(false);
	let entered = $state(false);
	let caseOpen = $state(false);
	let caseAccent = $state('');

	let heroProgress = $state(0);
	let ribbonProgress = $state(0.5);
	let tunnelProgress = $state(0);

	let rail: ProjectRail;

	function onCaseState(open: boolean, accent: string) {
		caseOpen = open;
		caseAccent = accent;
	}

	async function openProject(scene: Scene) {
		active = scene;
		await tick();
		rail?.openCase(scene);
	}

	async function restoreHash() {
		const project = projectForHash(location.hash);
		if (project) {
			active = project.showcase.scene;
			await tick();
			rail?.openCase(active);
		}
	}

	onMount(() => {
		if (prefersReducedMotion.current) {
			heroReady = true;
			entered = true;
		}

		let raf = 0;
		const updateScroll = () => {
			raf = 0;
			const vh = window.innerHeight || 1;
			const y = window.scrollY;

			// Hero scroll progress (0 -> 1 across first viewport)
			heroProgress = Math.max(0, Math.min(1, y / vh));

			// Philosophy ribbon scroll progress
			const ph = document.getElementById('philosophy');
			if (ph) {
				const r = ph.getBoundingClientRect();
				ribbonProgress = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
			}

			// Dark Polarity flip (Lusion html.is-black-bg) + exact top-bar header contrast
			const darkZone = document.getElementById('dark-zone');
			const footer = document.querySelector('footer.l-footer');
			if (darkZone) {
				const dr = darkZone.getBoundingClientRect();
				const fr = footer?.getBoundingClientRect();
				const inDark = dr.top <= vh * 0.85 && dr.bottom >= vh * 0.08;
				const headerOverDark = dr.top <= 56 && dr.bottom >= 56 && (!fr || fr.top > 56);
				document.documentElement.classList.toggle('is-black-bg', inDark);
				document.documentElement.classList.toggle('is-header-dark', headerOverDark);
				tunnelProgress = Math.max(0, Math.min(1, (vh - dr.top) / Math.max(dr.height + vh, 1)));
			}
		};

		const onScroll = () => {
			if (!raf) raf = requestAnimationFrame(updateScroll);
		};

		updateScroll();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onScroll, { passive: true });

		void restoreHash();

		return () => {
			if (raf) cancelAnimationFrame(raf);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onScroll);
			document.documentElement.classList.remove('is-black-bg');
			document.documentElement.classList.remove('is-header-dark');
		};
	});
</script>

<svelte:window onhashchange={restoreHash} />

<a class="skip" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>

<Preloader ready={heroReady} ondone={() => (entered = true)} />

<WebGLTunnel scrollProgress={tunnelProgress} />

<Header {caseOpen} {caseAccent} onCloseCase={() => rail?.dismiss()} />

<main id="main">
	<Hero scrollProgress={heroProgress} {entered} onReady={() => (heroReady = true)} />
	<Philosophy scrollProgress={ribbonProgress} onOpenProject={openProject} />
	<ProjectRail {active} onStateChange={onCaseState} bind:this={rail} />
	<Profile onOpenProject={openProject} />
</main>

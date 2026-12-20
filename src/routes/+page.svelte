<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { goto } from '$app/navigation';
	import { prefersReducedMotion } from 'svelte/motion';
	import { t } from '#lib/ui.svelte';
	import { icons, projectForHash, type Scene } from '#lib/showcase';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import Profile from '#lib/components/Profile.svelte';

	let active = $state<Scene>('musa');
	let bill = $state(0);
	let transfer: HTMLSpanElement;
	let flight: gsap.core.Timeline | undefined;
	let motion = $state.raw<typeof import('gsap').gsap>();
	let Icon = $derived(icons[active]);
	let rail: ProjectRail;

	function cancel() {
		flight?.kill();
		flight = undefined;
		transfer.hidden = true;
	}
	function carry(from: DOMRect) {
		if (!motion || prefersReducedMotion.current) return;
		const tab = document.querySelector<HTMLButtonElement>('.tabs [aria-pressed="true"]')!;
		const target = tab.querySelector('svg')!.getBoundingClientRect();
		const dest = document.getElementById('projects')!.getBoundingClientRect();
		const colors = getComputedStyle(tab);
		transfer.hidden = false;
		flight = motion
			.timeline({
				onComplete: () => {
					transfer.hidden = true;
					flight = undefined;
				}
			})
			.fromTo(
				transfer,
				{
					x: from.x + from.width / 2 - 32,
					y: from.y + from.height / 2 - 32,
					backgroundColor: colors.backgroundColor,
					color: colors.color,
					opacity: 1,
					rotation: -8,
					scale: 0.8
				},
				{
					x: target.x + target.width / 2 - 32,
					y: target.y + target.height / 2 - dest.y + 12 - 32,
					rotation: 0,
					scale: 0.52,
					ease: 'power2.inOut',
					duration: 0.52
				}
			)
			.to(transfer, { opacity: 0, duration: 0.12 }, 0.43);
	}

	async function follow(event: MouseEvent, scene: Scene) {
		if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
		event.preventDefault();
		const link = event.currentTarget as HTMLElement;
		const from = link.closest('.keys') ? link.getBoundingClientRect() : null;
		cancel();
		if (location.hash !== '#' + scene) await goto('#' + scene, { shallow: true, reset: true });
		active = scene;
		await tick();
		if (from) carry(from);
		rail.reveal(true);
	}
	function pick(scene: Scene) {
		cancel();
		if (scene === active) return;
		active = scene;
		void goto('#' + scene, { shallow: true, replace: true });
	}
	async function restore(event?: Event) {
		cancel();
		rail.dismiss();
		// A browser-created hash entry can lack SvelteKit's saved scroll coordinates.
		if (event?.type === 'popstate' && location.hash === '#top') {
			window.scrollTo({ top: 0, behavior: 'instant' });
			return;
		}
		const project = projectForHash(location.hash);
		if (!project && location.hash !== '#works') return;
		if (project) active = project.showcase.scene;
		await tick();
		rail.reveal(false);
	}
	function escape(event: KeyboardEvent) {
		if (event.key === 'Escape' && flight) {
			cancel();
			window.scrollTo({ top: window.scrollY, behavior: 'instant' });
		}
	}
	onMount(() => {
		let mounted = true;
		restore();
		import('gsap')
			.then(({ gsap }) => {
				if (mounted) motion = gsap;
			})
			.catch(() => {
				/* Native navigation still works. */
			});
		return () => {
			mounted = false;
			flight?.kill();
		};
	});
</script>

<svelte:window
	onkeydown={escape}
	onhashchange={restore}
	onpopstate={restore}
	onwheel={cancel}
	ontouchstart={cancel}
/>
<a class="skip" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>
<Header />
<main id="main">
	<Hero {active} {bill} {follow} />
	<ProjectRail {active} {pick} {motion} bind:bill bind:this={rail} />
	<Profile {follow} />
</main>
<span class="transfer" aria-hidden="true" bind:this={transfer} hidden><Icon /></span>

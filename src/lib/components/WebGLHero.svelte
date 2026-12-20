<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { WebGLController } from '#lib/webgl/heroScene';

	let {
		scrollProgress = 0,
		onReady
	}: {
		scrollProgress?: number;
		onReady?: () => void;
	} = $props();

	let host: HTMLDivElement;
	let fallback = $state(false);
	let ctrl: WebGLController | null = null;

	$effect(() => {
		ctrl?.setScroll(scrollProgress);
	});

	onMount(() => {
		let active = true;
		if (prefersReducedMotion.current) {
			fallback = true;
			onReady?.();
			return;
		}
		import('#lib/webgl/heroScene')
			.then(({ mountHeroScene }) => {
				if (!active) return;
				ctrl = mountHeroScene(host, onReady);
				if (!ctrl) {
					fallback = true;
					onReady?.();
				}
			})
			.catch(() => {
				if (!active) return;
				fallback = true;
				onReady?.();
			});

		return () => {
			active = false;
			ctrl?.dispose();
			ctrl = null;
		};
	});
</script>

<div class="webgl-hero" bind:this={host} class:is-fallback={fallback}>
	{#if fallback}
		<div class="hero-static-sculpture" aria-hidden="true">
			<span class="shape shape-cobalt"></span>
			<span class="shape shape-white"></span>
			<span class="shape shape-dark"></span>
		</div>
	{/if}
</div>

<style>
	.webgl-hero {
		position: relative;
		width: 100%;
		height: 100%;
		background: radial-gradient(circle at 50% 38%, #eceffa 0%, #d9dff2 68%, #cfd6ee 100%);
		overflow: hidden;
	}
	.hero-static-sculpture {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
	}
	.shape {
		position: absolute;
		border-radius: 9999px;
	}
	.shape-cobalt {
		width: clamp(160px, 24vw, 310px);
		height: clamp(64px, 9.5vw, 120px);
		background: linear-gradient(135deg, #3c50ff 0%, #1a2ffb 55%, #071bdf 100%);
		box-shadow: 0 30px 60px rgba(26, 47, 251, 0.32);
		transform: rotate(-22deg);
	}
	.shape-white {
		width: clamp(120px, 17vw, 220px);
		height: clamp(50px, 7.5vw, 92px);
		background: linear-gradient(145deg, #ffffff 0%, #dde2f4 100%);
		box-shadow: 0 24px 48px rgba(17, 18, 24, 0.14);
		transform: translate(18%, -42%) rotate(28deg);
	}
	.shape-dark {
		width: clamp(120px, 16vw, 200px);
		height: clamp(48px, 7vw, 86px);
		background: linear-gradient(145deg, #2d303c 0%, #111218 100%);
		box-shadow: 0 24px 48px rgba(17, 18, 24, 0.24);
		transform: translate(-24%, 44%) rotate(16deg);
	}
</style>

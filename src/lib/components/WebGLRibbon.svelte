<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { WebGLController } from '#lib/webgl/heroScene';

	let { scrollProgress = 0.5 }: { scrollProgress?: number } = $props();
	let host: HTMLDivElement;
	let ctrl: WebGLController | null = null;

	$effect(() => {
		ctrl?.setScroll(scrollProgress);
	});

	onMount(() => {
		let active = true;
		if (prefersReducedMotion.current) return;
		import('#lib/webgl/ribbonScene')
			.then(({ mountRibbonScene }) => {
				if (!active) return;
				ctrl = mountRibbonScene(host);
			})
			.catch(() => {});
		return () => {
			active = false;
			ctrl?.dispose();
			ctrl = null;
		};
	});
</script>

<div class="webgl-ribbon" bind:this={host} aria-hidden="true"></div>

<style>
	.webgl-ribbon {
		position: absolute;
		inset: -12% 0;
		width: 100%;
		height: 124%;
		pointer-events: none;
		z-index: 0;
		opacity: 0.92;
	}
</style>

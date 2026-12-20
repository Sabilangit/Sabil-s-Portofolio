<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import type { WebGLController } from '#lib/webgl/heroScene';

	let { scrollProgress = 0 }: { scrollProgress?: number } = $props();
	let host: HTMLDivElement;
	let ctrl: WebGLController | null = null;

	$effect(() => {
		ctrl?.setScroll(scrollProgress);
	});

	onMount(() => {
		let active = true;
		if (prefersReducedMotion.current) return;
		import('#lib/webgl/tunnelScene')
			.then(({ mountTunnelScene }) => {
				if (!active) return;
				ctrl = mountTunnelScene(host);
			})
			.catch(() => {});
		return () => {
			active = false;
			ctrl?.dispose();
			ctrl = null;
		};
	});
</script>

<div class="webgl-tunnel" bind:this={host} aria-hidden="true"></div>

<style>
	.webgl-tunnel {
		position: fixed;
		inset: 0;
		width: 100vw;
		height: 100vh;
		pointer-events: none;
		z-index: 0;
		opacity: 0;
		transition: opacity 0.65s cubic-bezier(0.22, 1, 0.36, 1);
	}
	:global(html.is-black-bg) .webgl-tunnel {
		opacity: 1;
	}
</style>

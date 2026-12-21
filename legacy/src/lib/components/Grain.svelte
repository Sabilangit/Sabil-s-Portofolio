<script lang="ts">
	import { onMount } from 'svelte';
	import { atLeast, tier } from '#lib/motion';
	let show = $state(false);
	onMount(() => (show = atLeast(tier(), 'full')));
</script>

{#if show}
	<svg class="grain" aria-hidden="true">
		<filter id="grain-filter">
			<feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="3" stitchTiles="stitch" />
			<feColorMatrix type="saturate" values="0" />
		</filter>
		<rect width="100%" height="100%" filter="url(#grain-filter)" />
	</svg>
{/if}

<script lang="ts">
	import { onMount } from 'svelte';
	import { cursor, labelFor } from '#lib/cursor.svelte';
	import { atLeast, finePointer, tier } from '#lib/motion';

	let dot = $state<HTMLDivElement>();
	let ring = $state<HTMLDivElement>();
	let enabled = $state(false);

	onMount(() => {
		if (!finePointer() || !atLeast(tier(), 'lite')) return;
		enabled = true;
		let x = innerWidth / 2,
			y = innerHeight / 2,
			rx = x,
			ry = y,
			frame = 0;

		const paint = () => {
			rx += (x - rx) * 0.18;
			ry += (y - ry) * 0.18;
			if (dot) dot.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
			if (ring) ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
			frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(paint) : 0;
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(paint);
		};
		const move = (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			x = event.clientX;
			y = event.clientY;
			cursor.visible = true;
			schedule();
		};
		const over = (event: PointerEvent) => (cursor.mode = labelFor(event.target as Element));
		const down = () => (cursor.mode = 'drag');
		const up = (event: PointerEvent) => (cursor.mode = labelFor(event.target as Element));
		const leave = () => (cursor.visible = false);

		addEventListener('pointermove', move, { passive: true });
		addEventListener('pointerover', over, { passive: true });
		addEventListener('pointerdown', down, { passive: true });
		addEventListener('pointerup', up, { passive: true });
		document.addEventListener('pointerleave', leave);
		return () => {
			removeEventListener('pointermove', move);
			removeEventListener('pointerover', over);
			removeEventListener('pointerdown', down);
			removeEventListener('pointerup', up);
			document.removeEventListener('pointerleave', leave);
			if (frame) cancelAnimationFrame(frame);
		};
	});
</script>

{#if enabled}
	<div
		class="cursor-dot"
		class:visible={cursor.visible}
		class:action={cursor.mode === 'action'}
		class:drag={cursor.mode === 'drag'}
		bind:this={dot}
		aria-hidden="true"
	></div>
	<div
		class="cursor-ring"
		class:visible={cursor.visible}
		class:action={cursor.mode === 'action'}
		class:drag={cursor.mode === 'drag'}
		bind:this={ring}
		aria-hidden="true"
	></div>
{/if}

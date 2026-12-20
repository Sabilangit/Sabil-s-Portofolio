<script lang="ts">
	import { onDestroy } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	let {
		text,
		class: className = '',
		trigger = 0
	}: {
		text: string;
		class?: string;
		trigger?: number;
	} = $props();

	const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-';
	let displayed = $state('');
	let raf: number | undefined;

	function runDecode(target: string) {
		if (raf) cancelAnimationFrame(raf);
		if (prefersReducedMotion.current) {
			displayed = target;
			return;
		}
		let frame = 0;
		const total = Math.max(18, target.length * 1.4);
		const step = () => {
			frame += 1;
			const ratio = frame / total;
			const resolved = Math.floor(target.length * ratio);
			let out = '';
			for (let i = 0; i < target.length; i++) {
				const ch = target[i];
				if (i < resolved || ch === ' ' || ch === '·' || ch === '/') {
					out += ch;
				} else {
					out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
				}
			}
			displayed = out;
			if (frame < total) {
				raf = requestAnimationFrame(step);
			} else {
				displayed = target;
				raf = undefined;
			}
		};
		raf = requestAnimationFrame(step);
	}

	$effect(() => {
		const target = text;
		void trigger;
		if (trigger === 0) {
			displayed = target;
		} else {
			runDecode(target);
		}
	});

	onDestroy(() => {
		if (raf) cancelAnimationFrame(raf);
	});
</script>

<span class={`scramble-tag ${className}`} aria-label={text}>{displayed || text}</span>

<style>
	.scramble-tag {
		font-family: var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-variant-numeric: tabular-nums;
	}
</style>

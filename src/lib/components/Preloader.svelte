<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';

	let {
		ready = false,
		ondone
	}: {
		ready?: boolean;
		ondone?: () => void;
	} = $props();

	let progress = $state(0);
	let visible = $state(true);
	let leaving = $state(false);

	onMount(() => {
		if (prefersReducedMotion.current) {
			visible = false;
			ondone?.();
			return;
		}

		const start = performance.now();
		const minDuration = 580;
		const maxDuration = 1100;
		let raf = 0;

		const tick = (now: number) => {
			const elapsed = now - start;
			const target = ready ? 100 : Math.min(86, (elapsed / maxDuration) * 100);
			const next = Math.min(100, elapsed >= minDuration && ready ? 100 : Math.max(progress, (elapsed / minDuration) * 92));
			progress = Math.round(elapsed >= maxDuration ? 100 : Math.min(next, ready ? 100 : target));

			if (progress >= 100 || elapsed >= maxDuration) {
				progress = 100;
				leaving = true;
				window.setTimeout(() => {
					visible = false;
					ondone?.();
				}, 520);
				return;
			}
			raf = requestAnimationFrame(tick);
		};

		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	});
</script>

{#if visible}
	<div class="preloader" class:is-leaving={leaving} aria-hidden="true">
		<div class="preloader-bar-wrap">
			<div class="preloader-bar" style:transform={`scaleX(${progress / 100})`}></div>
		</div>
		<div class="preloader-bottom">
			<span class="preloader-count">{String(progress).padStart(3, '0')}</span>
			<span class="preloader-tag">SABIL AHMAD · PORTFOLIO</span>
		</div>
	</div>
{/if}

<style>
	.preloader {
		position: fixed;
		inset: 0;
		z-index: 90;
		background: #000000;
		color: #f0f1fa;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		padding: clamp(20px, 3vw, 44px);
		transition:
			opacity 0.48s cubic-bezier(0.22, 1, 0.36, 1),
			transform 0.52s cubic-bezier(0.76, 0, 0.24, 1);
	}
	.preloader.is-leaving {
		opacity: 0;
		transform: translateY(-2%);
		pointer-events: none;
	}
	.preloader-bar-wrap {
		position: absolute;
		top: 50%;
		left: 50%;
		width: min(72vw, 420px);
		height: 2px;
		transform: translate(-50%, -50%);
		background: rgba(240, 241, 250, 0.16);
		overflow: hidden;
	}
	.preloader-bar {
		width: 100%;
		height: 100%;
		background: var(--l-blue);
		transform-origin: left center;
		transition: transform 0.12s linear;
	}
	.preloader-bottom {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}
	.preloader-count {
		font-family: var(--font-mono);
		font-size: clamp(56px, 10vw, 136px);
		line-height: 0.85;
		letter-spacing: -0.04em;
		font-variant-numeric: tabular-nums;
	}
	.preloader-tag {
		font-family: var(--font-mono);
		font-size: 11px;
		letter-spacing: 0.12em;
		opacity: 0.6;
		padding-bottom: 8px;
	}
	@media (prefers-reduced-motion: reduce) {
		.preloader {
			display: none;
		}
	}
</style>

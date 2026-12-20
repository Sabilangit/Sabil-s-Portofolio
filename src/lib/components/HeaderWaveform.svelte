<script lang="ts">
	import { onMount } from 'svelte';
	import { uiAudio } from '#lib/audio';
	import { t } from '#lib/ui.svelte';

	let enabled = $state(false);
	let hovered = $state(false);
	let canvas: HTMLCanvasElement;

	function toggle() {
		enabled = !enabled;
		uiAudio.setEnabled(enabled);
	}

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;
		let raf = 0;
		let phase = 0;

		const render = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			const w = 36;
			const h = 24;
			if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
				canvas.width = w * dpr;
				canvas.height = h * dpr;
			}
			ctx.save();
			ctx.scale(dpr, dpr);
			ctx.clearRect(0, 0, w, h);

			const color = getComputedStyle(canvas).color || '#ffffff';
			ctx.strokeStyle = color;
			ctx.lineWidth = 1.8;
			ctx.lineCap = 'round';
			ctx.beginPath();

			const amp = enabled ? (hovered ? 7.5 : 5.5) : hovered ? 3.2 : 0.4;
			const speed = enabled ? 0.14 : 0.08;
			phase += speed;

			for (let x = 2; x <= w - 2; x++) {
				const norm = (x - 2) / (w - 4);
				const env = Math.sin(norm * Math.PI);
				const y = h / 2 + Math.sin(norm * Math.PI * 3.5 + phase) * amp * env;
				if (x === 2) ctx.moveTo(x, y);
				else ctx.lineTo(x, y);
			}
			ctx.stroke();
			ctx.restore();
			raf = requestAnimationFrame(render);
		};
		raf = requestAnimationFrame(render);
		return () => cancelAnimationFrame(raf);
	});
</script>

<button
	type="button"
	class="sound-btn"
	aria-pressed={enabled}
	aria-label={enabled
		? t('Mute interface sound', 'Matikan suara antarmuka')
		: t('Enable interface sound', 'Aktifkan suara antarmuka')}
	title={enabled ? t('Sound on', 'Suara aktif') : t('Sound off', 'Suara mati')}
	onpointerenter={() => (hovered = true)}
	onpointerleave={() => (hovered = false)}
	onclick={toggle}
>
	<canvas bind:this={canvas} aria-hidden="true"></canvas>
</button>

<style>
	.sound-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		border-radius: 9999px;
		color: #111218;
		transition: transform 0.22s var(--ease-out), color 0.35s ease;
	}
	:global(html.is-header-dark) .sound-btn {
		color: #f0f1fa;
	}
	.sound-btn:hover {
		transform: scale(1.08);
	}
	.sound-btn canvas {
		width: 36px;
		height: 24px;
		display: block;
		color: inherit;
	}
	@media (max-width: 812px) {
		.sound-btn {
			display: none;
		}
	}
</style>

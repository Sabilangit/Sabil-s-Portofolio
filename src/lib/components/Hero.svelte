<script lang="ts">
	import { t } from '#lib/ui.svelte';
	import Crosshair from './Crosshair.svelte';
	import WebGLHero from './WebGLHero.svelte';

	let {
		scrollProgress = 0,
		entered = false,
		onReady
	}: {
		scrollProgress?: number;
		entered?: boolean;
		onReady?: () => void;
	} = $props();
</script>

<section id="top" class="l-hero" class:is-entered={entered} aria-labelledby="hero-title">
	<div class="l-container hero-top l-grid">
		<div class="hero-statement">
			<h1 id="hero-title">
				<span class="line-mask">
					<span class="line-inner" style:--d="0.05s">
						{t('We build web apps and', 'Membangun aplikasi web')}
					</span>
				</span>
				<span class="line-mask">
					<span class="line-inner" style:--d="0.14s">
						{t('offline-first Android tools', 'dan Android offline-first')}
					</span>
				</span>
				<span class="line-mask">
					<span class="line-inner" style:--d="0.23s">
						{t('made for real people.', 'untuk kebutuhan nyata.')}
					</span>
				</span>
			</h1>
		</div>
		<div class="hero-meta">
			<span class="mono-label">SABIL AHMAD</span>
			<span class="mono-label meta-soft">
				{t('Banjarbaru · Web & Android', 'Banjarbaru · Web & Android')}
			</span>
		</div>
	</div>

	<div class="l-container hero-stage-wrap">
		<div class="hero-stage">
			<WebGLHero {scrollProgress} {onReady} />
		</div>
	</div>

	<div class="l-container hero-hud">
		<Crosshair />
		<span class="mono-label hud-center">
			{t('Scroll to explore', 'Scroll untuk menjelajah')}
		</span>
		<span class="mono-label hud-sub">3°26'S · 114°49'E</span>
		<Crosshair />
	</div>
</section>

<style>
	.l-hero {
		position: relative;
		min-height: 100svh;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		padding-top: clamp(84px, 8.5vw, 118px);
		padding-bottom: clamp(16px, 2vw, 26px);
		background: var(--l-bg);
		color: var(--l-ink);
		gap: clamp(16px, 2.2vh, 28px);
		z-index: 2;
	}

	.hero-top {
		align-items: end;
		row-gap: 16px;
	}

	.hero-statement {
		grid-column: 1 / span 9;
	}

	h1 {
		font-family: var(--font-display);
		font-size: clamp(28px, 3.15vw, 54px);
		font-weight: 450;
		line-height: 1.08;
		letter-spacing: -0.03em;
	}

	.line-mask {
		display: block;
		overflow: hidden;
		padding-bottom: 0.06em;
	}
	.line-inner {
		display: block;
		transform: translate3d(0, 115%, 0) rotate(2deg);
		transform-origin: left bottom;
		opacity: 0;
		transition:
			transform 0.85s cubic-bezier(0.22, 1, 0.36, 1),
			opacity 0.5s ease;
		transition-delay: var(--d, 0s);
	}
	.l-hero.is-entered .line-inner {
		transform: translate3d(0, 0, 0) rotate(0deg);
		opacity: 1;
	}

	.hero-meta {
		grid-column: 10 / span 3;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		text-align: right;
		gap: 4px;
		padding-bottom: 6px;
	}
	.meta-soft {
		color: var(--l-muted);
	}

	.hero-stage-wrap {
		flex: 1 1 auto;
		display: flex;
		min-height: clamp(320px, 54svh, 640px);
	}
	.hero-stage {
		position: relative;
		width: 100%;
		min-height: 100%;
		border-radius: var(--l-radius-card);
		overflow: hidden;
		box-shadow: 0 24px 70px rgba(26, 47, 251, 0.08);
		cursor: grab;
	}
	.hero-stage:active {
		cursor: grabbing;
	}

	.hero-hud {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding-top: 4px;
		color: var(--l-ink);
	}
	.hud-center {
		font-weight: 600;
		letter-spacing: 0.14em;
	}
	.hud-sub {
		color: var(--l-muted);
	}

	@media (max-width: 812px) {
		.hero-statement {
			grid-column: 1 / span 6;
		}
		.hero-meta {
			grid-column: 1 / span 6;
			align-items: flex-start;
			text-align: left;
		}
		.hud-sub {
			display: none;
		}
		.hero-stage-wrap {
			min-height: clamp(300px, 46svh, 480px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.line-inner {
			transform: none;
			opacity: 1;
			transition: none;
		}
	}
</style>

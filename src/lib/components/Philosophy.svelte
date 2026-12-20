<script lang="ts">
	import { asset } from '$app/paths';
	import { Play } from '@lucide/svelte';
	import { projects } from '#lib/data';
	import type { Scene } from '#lib/showcase';
	import { t } from '#lib/ui.svelte';
	import Crosshair from './Crosshair.svelte';
	import DotButton from './DotButton.svelte';
	import WebGLRibbon from './WebGLRibbon.svelte';

	let {
		scrollProgress = 0.5,
		onOpenProject
	}: {
		scrollProgress?: number;
		onOpenProject: (scene: Scene) => void;
	} = $props();

	const featured = projects.find((p) => p.showcase.scene === 'kontribusiq') ?? projects[0];
</script>

<section id="philosophy" class="l-philosophy" aria-labelledby="philosophy-title">
	<WebGLRibbon {scrollProgress} />

	<div class="l-container ph-content">
		<h2 id="philosophy-title" class="ph-display l-grid">
			<span class="ph-line-1">{t('Built For', 'Dibuat Untuk')}</span>
			<span class="ph-line-2">{t('Real Users', 'Dipakai Nyata')}</span>
		</h2>

		<div class="l-grid ph-body">
			<div class="ph-copy">
				<p>
					{t(
						'From voice-assisted Rupiah learning and offline communication cards for children, to transparent 40/20/40 scoring for student teams — every line of code solves a specific everyday barrier.',
						'Dari belajar Rupiah bersuara dan kartu komunikasi offline untuk anak, hingga penilaian kontribusi 40/20/40 yang adil untuk tim kuliah — setiap fitur dibuat untuk menyelesaikan masalah nyata.'
					)}
				</p>
				<div class="ph-cta">
					<DotButton href="#process" variant="light" size="md">
						{t('Our process', 'Lihat proses')}
					</DotButton>
				</div>
			</div>
		</div>

		<!-- Lusion Watch Reel equivalent: interactive showcase card with marquee strips -->
		<div class="reel-frame-wrap">
			<div class="reel-hud">
				<Crosshair />
				<span class="mono-label">{t('Interactive case studies inside', 'Demo interaktif di tiap studi kasus')}</span>
				<Crosshair />
			</div>

			<button
				type="button"
				class="reel-card"
				onclick={() => onOpenProject(featured.showcase.scene)}
				aria-label={t(
					'Open featured project KontribusiQ case study',
					'Buka studi kasus proyek unggulan KontribusiQ'
				)}
			>
				<img
					src={asset(featured.image.src)}
					alt={featured.image.alt.en}
					width={featured.image.width}
					height={featured.image.height}
					loading="lazy"
					class="reel-img"
				/>
				<div class="reel-scrim" aria-hidden="true"></div>

				<div class="reel-marquee" aria-hidden="true">
					<div class="reel-track">
						{#each [0, 1, 2, 3] as _ (_)}
							<span>▶▶▶&nbsp; MUSA &nbsp;·&nbsp; KOMPAK &nbsp;·&nbsp; KONTRIBUSIQ &nbsp;</span>
						{/each}
					</div>
				</div>

				<span class="reel-play-pill" aria-hidden="true">
					<Play size={22} fill="currentColor" strokeWidth={1.6} />
					<span>{t('EXPLORE LAB', 'BUKA DEMO')}</span>
				</span>
			</button>

			<div class="reel-hud">
				<Crosshair />
				<span class="mono-label">03 {t('SHIPPED & LIVE PROJECTS', 'PROYEK NYATA & AKTIF')}</span>
				<Crosshair />
			</div>
		</div>
	</div>
</section>

<style>
	.l-philosophy {
		position: relative;
		padding-block: clamp(80px, 11vw, 170px);
		background: var(--l-bg);
		color: var(--l-ink);
		overflow: hidden;
		z-index: 2;
	}

	.ph-content {
		position: relative;
		z-index: 2;
	}

	.ph-display {
		font-family: var(--font-display);
		font-size: clamp(46px, 9.6vw, 168px);
		font-weight: 450;
		line-height: 0.94;
		letter-spacing: -0.035em;
		row-gap: 0.04em;
	}
	.ph-line-1 {
		grid-column: 3 / span 10;
	}
	.ph-line-2 {
		grid-column: 1 / span 12;
	}

	.ph-body {
		margin-top: clamp(32px, 4.5vw, 72px);
	}
	.ph-copy {
		grid-column: 7 / span 5;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}
	.ph-copy p {
		font-size: clamp(17px, 1.45vw, 26px);
		line-height: 1.42;
		letter-spacing: -0.015em;
		color: var(--l-ink);
	}
	.ph-cta {
		display: flex;
	}

	/* Showcase Reel Card */
	.reel-frame-wrap {
		margin-top: clamp(56px, 7vw, 110px);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.reel-hud {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		color: var(--l-ink);
	}
	.reel-card {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--l-radius-card);
		overflow: hidden;
		background: #0d1222;
		box-shadow: 0 28px 80px rgba(17, 18, 24, 0.14);
	}
	.reel-img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.8s cubic-bezier(0.22, 1, 0.36, 1), filter 0.6s ease;
	}
	.reel-scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, rgba(11, 16, 32, 0.25) 0%, rgba(11, 16, 32, 0.52) 100%);
		transition: opacity 0.4s ease;
	}

	.reel-marquee {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 18px;
		overflow: hidden;
		color: rgba(240, 241, 250, 0.82);
		font-family: var(--font-mono);
		font-size: clamp(11px, 0.85vw, 13px);
		letter-spacing: 0.14em;
		white-space: nowrap;
		pointer-events: none;
	}
	.reel-track {
		display: inline-flex;
		animation: marquee 22s linear infinite;
	}

	.reel-play-pill {
		position: absolute;
		top: 50%;
		left: 50%;
		transform: translate(-50%, -50%);
		display: inline-flex;
		align-items: center;
		gap: 10px;
		height: clamp(56px, 6vw, 84px);
		padding: 0 clamp(24px, 3vw, 42px);
		border-radius: 9999px;
		background: #ffffff;
		color: #111218;
		font-family: var(--font-display);
		font-size: clamp(12px, 0.95vw, 15px);
		font-weight: 600;
		letter-spacing: 0.08em;
		box-shadow: 0 20px 50px rgba(0, 0, 0, 0.28);
		transition:
			transform 0.42s cubic-bezier(0.22, 1, 0.36, 1),
			background-color 0.3s ease,
			color 0.3s ease;
	}

	.reel-card:hover .reel-img {
		transform: scale(1.045);
	}
	.reel-card:hover .reel-play-pill {
		transform: translate(-50%, -50%) scale(1.08);
		background: var(--l-blue);
		color: #ffffff;
	}

	@keyframes marquee {
		from {
			transform: translateX(0%);
		}
		to {
			transform: translateX(-50%);
		}
	}

	@media (max-width: 812px) {
		.ph-line-1,
		.ph-line-2 {
			grid-column: 1 / span 6;
		}
		.ph-copy {
			grid-column: 1 / span 6;
		}
		.reel-card {
			aspect-ratio: 16 / 9;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.reel-track {
			animation: none;
		}
		.reel-img,
		.reel-play-pill {
			transition: none;
		}
	}
</style>

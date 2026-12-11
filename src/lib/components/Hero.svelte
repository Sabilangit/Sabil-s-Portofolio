<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import WitaClock from '#lib/components/WitaClock.svelte';
	import { clock, useWitaClock } from '#lib/clock.svelte';
	import { projects } from '#lib/data';
	import { createWordCycler } from '#lib/typewriter.svelte';
	import { ui, t } from '#lib/ui.svelte';

	let { onOpenProject }: { onOpenProject?: (index: number) => void } = $props();

	const heroWordsEn = ['Ship.', 'Last.', 'Scale.', 'Work.'] as const;
	const heroWordsId = ['Siap Pakai.', 'Rapi.', 'Cepat.', 'Andal.'] as const;
	const heroCycler = createWordCycler(() => (ui.lang === 'id' ? heroWordsId : heroWordsEn));

	onMount(() => useWitaClock());

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function handleSpotlight(event: MouseEvent) {
		const el = event.currentTarget as HTMLElement;
		const rect = el.getBoundingClientRect();
		el.style.setProperty('--mx', `${event.clientX - rect.left}px`);
		el.style.setProperty('--my', `${event.clientY - rect.top}px`);
	}
</script>

<section class="hero" id="top" aria-labelledby="hero-title">
	<div class="wrap hero-inner">
		<!-- Compact live status & hard fact -->
		<p class="hero-status hero-enter" style="--delay: 0ms">
			<span class="status-dot" aria-hidden="true"></span>
			<span>{t('Available for projects', 'Tersedia untuk proyek')}</span>
			<span class="status-sep" aria-hidden="true">·</span>
			<span>Banjarbaru, ID</span>
			{#if clock.wita}
				<span class="status-time">
					<span class="status-sep" aria-hidden="true">·</span>
					<WitaClock />
				</span>
			{/if}
		</p>

		<!-- Centered Geist display centerpiece -->
		<h1 id="hero-title" class="hero-title hero-enter" style="--delay: 70ms">
			{#if ui.lang === 'id'}
				Aplikasi Web &amp; Mobile
				<span class="hero-line-break">
					yang <span class="sr-only">Siap Pakai.</span><span class="hero-accent" aria-hidden="true">{heroCycler.text}</span>
				</span>
			{:else}
				Web &amp; Mobile Apps
				<span class="hero-line-break">
					Built to <span class="sr-only">Ship.</span><span class="hero-accent" aria-hidden="true">{heroCycler.text}</span>
				</span>
			{/if}
		</h1>

		<!-- Real Project Preview Strip (clickable directly into Case Studies) -->
		<div class="hero-showcase hero-enter" style="--delay: 140ms">
			{#each projects as project, idx}
				<button
					type="button"
					class="showcase-frame"
					class:is-center={idx === 0}
					onmousemove={handleSpotlight}
					onclick={() => onOpenProject?.(idx)}
					aria-label={`${t('Open case study for', 'Buka studi kasus')} ${project.name}`}
				>
					<span class="showcase-sheen" aria-hidden="true"></span>
					<span class="showcase-media">
						<img
							src={asset(project.image.src)}
							alt={loc(project.image.alt)}
							width={project.image.width}
							height={project.image.height}
							loading={idx === 0 ? 'eager' : 'lazy'}
							decoding="async"
						/>
					</span>
					<span class="showcase-pill" aria-hidden="true">
						<span>{project.name}</span>
						<span class="showcase-pill-sep">·</span>
						<span>{t('Case study', 'Detail')} ↗</span>
					</span>
				</button>
			{/each}
		</div>

		<!-- Concise plain description & paired actions -->
		<div class="hero-bottom hero-enter" style="--delay: 210ms">
			<p class="hero-lead">
				{t(
					'Sabil Ahmad — software developer building full-stack web tools and offline Android apps from first screen to release.',
					'Sabil Ahmad — software developer yang membangun aplikasi web full-stack dan Android offline dari layar pertama hingga rilis.'
				)}
			</p>

			<div class="hero-actions">
				<a class="pill-cta" href="#projects">
					<span class="pill-cta-label">{t('See selected work', 'Lihat proyek pilihan')}</span>
					<span class="pill-cta-orb" aria-hidden="true">
						<ArrowRight size={17} />
					</span>
				</a>

				<a class="arrow-link hero-secondary" href="#contact">
					<span>{t('Contact Sabil', 'Hubungi Sabil')}</span>
					<ArrowRight size={16} aria-hidden="true" />
				</a>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		min-height: 100svh;
		display: flex;
		align-items: center;
		padding-top: clamp(5.75rem, 10vh, 7.25rem);
		padding-bottom: clamp(2.5rem, 5vh, 3.75rem);
		background: var(--color-bg);
	}

	.hero-inner {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		gap: clamp(1.35rem, 2.8vh, 2.25rem);
	}

	.hero-enter {
		animation: heroRise 620ms var(--ease-out) both;
		animation-delay: var(--delay, 0ms);
	}

	@keyframes heroRise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.hero-status {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.42rem 0.9rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		font: 500 0.72rem/1.1 var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}

	.status-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-accent);
		box-shadow: 0 0 0 3px var(--color-accent-tint);
		animation: radarPulse 2.4s ease-out infinite;
		flex-shrink: 0;
	}

	.status-sep {
		opacity: 0.45;
	}

	.status-time {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		font-variant-numeric: tabular-nums;
	}

	.hero-title {
		max-width: 15ch;
		font: 500 clamp(2.65rem, 6vw, 5.45rem)/1.01 var(--font-display);
		letter-spacing: -0.038em;
		color: var(--color-text);
	}

	.hero-line-break {
		display: block;
		margin-top: 0.06em;
		min-height: 1.08em;
	}

	.hero-accent {
		position: relative;
		display: inline-block;
		min-width: 0.25ch;
		min-height: 1.02em;
		vertical-align: bottom;
		padding: 0 0.14em 0.04em 0.08em;
		color: var(--color-accent);
		background: linear-gradient(90deg, rgba(220, 231, 255, 0.22) 0%, var(--color-accent-wash) 100%);
		border-right: 2.5px solid var(--color-accent);
		animation: caretBlink 1.15s steps(2, start) infinite;
	}

	@keyframes caretBlink {
		0%, 49% {
			border-right-color: var(--color-accent);
		}
		50%, 100% {
			border-right-color: transparent;
		}
	}

	/* 3-up real project showcase strip */
	.hero-showcase {
		width: 100%;
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.24fr) minmax(0, 1fr);
		align-items: center;
		gap: clamp(0.85rem, 1.8vw, 1.35rem);
		margin-block: 0.25rem;
	}

	.showcase-frame {
		position: relative;
		display: block;
		width: 100%;
		padding: 8px;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		background: var(--color-surface-muted);
		box-shadow: var(--shadow-card);
		cursor: pointer;
		overflow: hidden;
		transition:
			transform 360ms cubic-bezier(0.22, 1, 0.36, 1),
			opacity 300ms var(--ease-out),
			border-color var(--dur-micro) var(--ease-out),
			box-shadow 360ms var(--ease-out);
	}

	.showcase-sheen {
		position: absolute;
		inset: 0;
		z-index: 2;
		pointer-events: none;
		opacity: 0;
		background: radial-gradient(
			260px circle at var(--mx, 50%) var(--my, 50%),
			rgba(96, 165, 250, 0.22),
			transparent 70%
		);
		transition: opacity 280ms var(--ease-out);
	}

	.showcase-frame:hover .showcase-sheen {
		opacity: 1;
	}

	/* Order visually so Featured KontribusiQ sits center, flanked by MUSA & KOMPAK */
	.showcase-frame:nth-child(1) {
		order: 2;
	}
	.showcase-frame:nth-child(2) {
		order: 1;
	}
	.showcase-frame:nth-child(3) {
		order: 3;
	}

	.showcase-frame.is-center {
		padding: 10px;
		border-radius: 20px;
		background: var(--color-surface);
		border-color: var(--color-border-strong);
	}

	/* Physical deck focus: hovered card lifts into spotlight while siblings gently calm */
	@media (hover: hover) {
		.hero-showcase:has(.showcase-frame:hover) .showcase-frame:not(:hover) {
			opacity: 0.78;
			transform: scale(0.985);
		}
	}

	.showcase-frame:hover {
		transform: translateY(-6px) scale(1.015);
		border-color: var(--color-accent);
		box-shadow: 0 22px 42px -22px rgba(29, 78, 216, 0.34);
	}

	.showcase-frame:active {
		transform: translateY(-2px) scale(0.99);
	}

	.showcase-pill {
		position: absolute;
		left: 18px;
		bottom: 18px;
		z-index: 3;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.36rem 0.72rem;
		border-radius: var(--radius-pill);
		background: rgba(11, 18, 33, 0.88);
		border: 1px solid rgba(220, 231, 255, 0.24);
		color: #F7F9FC;
		font: 500 0.7rem/1 var(--font-mono);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		opacity: 0;
		transform: translateY(8px);
		pointer-events: none;
		transition:
			opacity 240ms var(--ease-out),
			transform 300ms cubic-bezier(0.34, 1.4, 0.64, 1);
	}

	.showcase-pill-sep {
		opacity: 0.5;
	}

	.showcase-frame:hover .showcase-pill,
	.showcase-frame:focus-visible .showcase-pill {
		opacity: 1;
		transform: translateY(0);
	}

	.showcase-media {
		display: block;
		overflow: hidden;
		border-radius: 12px;
		aspect-ratio: 16 / 9;
		background: var(--color-surface-subtle);
	}

	.showcase-media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform var(--dur-ui) var(--ease-out);
	}

	.showcase-frame:hover .showcase-media img {
		transform: scale(1.03);
	}

	.hero-bottom {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1.25rem;
		margin-top: 0.25rem;
	}

	.hero-lead {
		max-width: 50ch;
		font-size: clamp(0.96rem, 1.15vw, 1.05rem);
		line-height: 1.58;
		color: var(--color-text-muted);
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}

	.hero-secondary {
		color: var(--color-text);
	}

	.hero-secondary:hover {
		color: var(--color-accent);
	}

	@media (max-width: 820px) {
		.hero {
			min-height: auto;
			padding-top: 6rem;
			padding-bottom: 3.5rem;
		}

		.hero-showcase {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 0.75rem;
		}

		.showcase-frame:nth-child(1) {
			order: 1;
			grid-column: 1 / -1;
		}

		.showcase-frame:nth-child(2) {
			order: 2;
		}

		.showcase-frame:nth-child(3) {
			order: 3;
		}
	}

	@media (max-width: 480px) {
		.status-time {
			display: none;
		}

		.hero-title {
			font-size: clamp(2.35rem, 10.5vw, 3.1rem);
		}

		.hero-actions {
			width: 100%;
			flex-direction: column;
			gap: 0.75rem;
		}

		.hero-actions .pill-cta {
			width: 100%;
		}

		.hero-actions .pill-cta-label {
			flex: 1;
		}
	}
</style>

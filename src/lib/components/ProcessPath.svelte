<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight, Code2, Compass, PenTool, Rocket, ShieldCheck } from '@lucide/svelte';
	import { processSteps } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	const stepIcons = [Compass, PenTool, Code2, ShieldCheck, Rocket] as const;

	// Exact coordinates on the 1200x1320 sinuous cubic Bezier canvas
	const nodes = [
		{ x: 760, y: 235 },
		{ x: 220, y: 485 },
		{ x: 780, y: 735 },
		{ x: 220, y: 985 },
		{ x: 640, y: 1205 }
	] as const;

	const desktopPathD =
		'M 600 0 ' +
		'C 600 130, 760 115, 760 235 ' +
		'C 760 365, 220 345, 220 485 ' +
		'C 220 620, 780 600, 780 735 ' +
		'C 780 870, 220 850, 220 985 ' +
		'C 220 1120, 640 1090, 640 1205 ' +
		'C 640 1275, 640 1300, 640 1320';

	let sectionEl = $state<HTMLElement | null>(null);
	let desktopStageEl = $state<HTMLDivElement | null>(null);
	let desktopPathEl = $state<SVGPathElement | null>(null);
	let mobileListEl = $state<HTMLOListElement | null>(null);

	let pathLength = $state(2800);
	let progress = $state(0);
	let mobileProgress = $state(0);
	let tip = $state({ x: 600, y: 0 });
	let thresholds = $state<number[]>([0.12, 0.34, 0.56, 0.78, 0.94]);
	let reducedMotion = $state(false);

	const desktopActive = $derived(
		nodes.map((_, i) => reducedMotion || progress >= (thresholds[i] ?? 0) - 0.015)
	);

	const mobileThresholds = [0.06, 0.27, 0.49, 0.71, 0.9];
	const mobileActive = $derived(
		nodes.map((_, i) => reducedMotion || mobileProgress >= mobileThresholds[i])
	);

	function computeThresholds(path: SVGPathElement, total: number): number[] {
		const samples = 360;
		const pts: { frac: number; x: number; y: number }[] = [];
		for (let s = 0; s <= samples; s++) {
			const frac = s / samples;
			const p = path.getPointAtLength(frac * total);
			pts.push({ frac, x: p.x, y: p.y });
		}
		return nodes.map((node) => {
			let bestFrac = 0;
			let bestDist = Infinity;
			for (const pt of pts) {
				const d = (pt.x - node.x) ** 2 + (pt.y - node.y) ** 2;
				if (d < bestDist) {
					bestDist = d;
					bestFrac = pt.frac;
				}
			}
			return bestFrac;
		});
	}

	onMount(() => {
		const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
		reducedMotion = mq.matches;

		if (desktopPathEl) {
			const len = desktopPathEl.getTotalLength();
			pathLength = len;
			thresholds = computeThresholds(desktopPathEl, len);
		}

		if (reducedMotion) {
			progress = 1;
			mobileProgress = 1;
			if (desktopPathEl) {
				const endPt = desktopPathEl.getPointAtLength(pathLength);
				tip = { x: endPt.x, y: endPt.y };
			}
			return;
		}

		let rafId = 0;

		const update = () => {
			rafId = 0;
			const vh = window.innerHeight;

			if (desktopStageEl && desktopPathEl) {
				const rect = desktopStageEl.getBoundingClientRect();
				// Start drawing as the stage enters ~68% viewport, finish near 78% viewport at bottom
				const startY = vh * 0.68;
				const totalTravel = Math.max(1, rect.height - vh * 0.14);
				const raw = (startY - rect.top) / totalTravel;
				const clamped = Math.max(0, Math.min(1, raw));
				progress = clamped;
				const pt = desktopPathEl.getPointAtLength(clamped * pathLength);
				tip = { x: pt.x, y: pt.y };
			}

			if (mobileListEl) {
				const mRect = mobileListEl.getBoundingClientRect();
				const startY = vh * 0.72;
				const totalTravel = Math.max(1, mRect.height - vh * 0.1);
				const raw = (startY - mRect.top) / totalTravel;
				mobileProgress = Math.max(0, Math.min(1, raw));
			}
		};

		const schedule = () => {
			if (!rafId) rafId = requestAnimationFrame(update);
		};

		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });

		return () => {
			if (rafId) cancelAnimationFrame(rafId);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	});
</script>

<section
	class="process-band"
	id="process"
	bind:this={sectionEl}
	aria-labelledby="process-title"
>
	<div class="wrap process-wrap">
		<!-- Intro block (top-left on desktop, top on mobile) -->
		<div class="process-intro">
			<p class="eyebrow-sky">
				<span class="eyebrow-mark-sky" aria-hidden="true"></span>
				<span>{t('Process', 'Proses')}</span>
			</p>
			<h2 class="process-title" id="process-title">
				{t('From brief to release, step by step.', 'Dari konsep ke rilis, tahap demi tahap.')}
			</h2>
			<p class="process-lead">
				{t(
					'One clear sequence from understanding the real user blocker to delivering tested, maintainable software.',
					'Satu alur kerja yang jelas, mulai dari memahami kendala pengguna sampai merilis software yang teruji dan mudah dirawat.'
				)}
			</p>
			<a class="process-link" href="#contact">
				<span>{t('Start a conversation', 'Mulai diskusi')}</span>
				<ArrowRight size={16} aria-hidden="true" />
			</a>
		</div>

		<!-- DESKTOP: Sinuous scroll-drawn SVG curve + 5 alternating stations -->
		<div class="process-stage" bind:this={desktopStageEl}>
			<svg
				class="process-svg"
				viewBox="0 0 1200 1320"
				fill="none"
				preserveAspectRatio="none"
				aria-hidden="true"
			>
				<defs>
					<filter id="sky-glow" x="-30%" y="-30%" width="160%" height="160%">
						<feGaussianBlur stdDeviation="5" result="blur" />
						<feMerge>
							<feMergeNode in="blur" />
							<feMergeNode in="SourceGraphic" />
						</feMerge>
					</filter>
				</defs>

				<!-- Subtle blueprint guide rail underneath -->
				<path
					d={desktopPathD}
					stroke="rgba(220, 231, 255, 0.12)"
					stroke-width="6"
					stroke-linecap="round"
				/>

				<!-- Live scroll-drawn Coastal Sky curve -->
				<path
					bind:this={desktopPathEl}
					d={desktopPathD}
					stroke="#60A5FA"
					stroke-width="7"
					stroke-linecap="round"
					stroke-dasharray={pathLength}
					stroke-dashoffset={pathLength * (1 - progress)}
				/>

				<!-- Luminous leading spark dot riding the drawn tip -->
				{#if progress > 0.005 && progress < 0.998}
					<circle
						cx={tip.x}
						cy={tip.y}
						r="11"
						fill="rgba(147, 197, 253, 0.28)"
					/>
					<circle
						cx={tip.x}
						cy={tip.y}
						r="6"
						fill="#DCE7FF"
						filter="url(#sky-glow)"
					/>
				{/if}
			</svg>

			<ol class="stage-steps">
				{#each processSteps as step, idx}
					{@const pair = ui.lang === 'id' ? step.id : step.en}
					{@const Icon = stepIcons[idx]}
					{@const pos = nodes[idx]}
					{@const active = desktopActive[idx]}
					<li
						class="stage-step"
						class:is-active={active}
						style={`--x: ${(pos.x / 1200) * 100}%; --y: ${(pos.y / 1320) * 100}%;`}
					>
						<span class="step-badge" aria-hidden="true">
							<Icon size={24} strokeWidth={1.9} />
						</span>
						<div class="step-copy">
							<span class="step-num">{String(idx + 1).padStart(2, '0')}</span>
							<h3>{pair[0]}</h3>
							<p>{pair[1]}</p>
						</div>
					</li>
				{/each}
			</ol>
		</div>

		<!-- MOBILE / TABLET: Scroll-drawn vertical sky rail + 5 progressive cards -->
		<ol class="mobile-steps" bind:this={mobileListEl}>
			<div class="mobile-rail-track" aria-hidden="true">
				<span
					class="mobile-rail-fill"
					style={`transform: scaleY(${mobileProgress});`}
				></span>
				{#if mobileProgress > 0.01 && mobileProgress < 0.995}
					<span
						class="mobile-rail-spark"
						style={`top: ${mobileProgress * 100}%;`}
					></span>
				{/if}
			</div>

			{#each processSteps as step, idx}
				{@const pair = ui.lang === 'id' ? step.id : step.en}
				{@const Icon = stepIcons[idx]}
				{@const active = mobileActive[idx]}
				<li class="mobile-step" class:is-active={active}>
					<span class="mobile-badge" aria-hidden="true">
						<Icon size={18} strokeWidth={2} />
					</span>
					<div class="mobile-card">
						<span class="step-num">{String(idx + 1).padStart(2, '0')}</span>
						<h3>{pair[0]}</h3>
						<p>{pair[1]}</p>
					</div>
				</li>
			{/each}
		</ol>
	</div>
</section>

<style>
	.process-band {
		position: relative;
		overflow: clip;
		background-color: var(--color-navy-band);
		background-image:
			linear-gradient(to right, rgba(220, 231, 255, 0.065) 1px, transparent 1px),
			linear-gradient(to bottom, rgba(220, 231, 255, 0.065) 1px, transparent 1px);
		background-size: 72px 72px;
		color: #F7F9FC;
		padding-bottom: clamp(4rem, 7vw, 6.5rem);
	}

	.process-wrap {
		position: relative;
	}

	/* Top-left anchored intro on desktop */
	.process-intro {
		position: absolute;
		top: clamp(4.5rem, 7.5vw, 6.5rem);
		left: 0;
		z-index: 3;
		max-width: 28rem;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.05rem;
	}

	.eyebrow-sky {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font: 500 0.74rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-sky-hover);
	}

	.eyebrow-mark-sky {
		width: 8px;
		height: 8px;
		border-radius: 2px;
		background: var(--color-sky);
		flex-shrink: 0;
	}

	.process-title {
		font: 500 clamp(2.15rem, 3.8vw, 3.35rem)/1.03 var(--font-display);
		letter-spacing: -0.035em;
		color: #F7F9FC;
	}

	.process-lead {
		max-width: 36ch;
		font-size: 0.98rem;
		line-height: 1.62;
		color: rgba(247, 249, 252, 0.8);
	}

	.process-link {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font: 500 0.94rem/1 var(--font-body);
		color: var(--color-sky-hover);
		margin-top: 0.25rem;
	}

	.process-link :global(svg) {
		transition: transform var(--dur-micro) var(--ease-out);
	}

	.process-link:hover :global(svg) {
		transform: translateX(4px);
	}

	/* DESKTOP SINUOUS STAGE (starts flush from exact top edge of section) */
	.process-stage {
		position: relative;
		width: 100%;
		height: 1320px;
	}

	.process-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		overflow: visible;
	}

	.stage-steps {
		position: absolute;
		inset: 0;
		z-index: 2;
	}

	.stage-step {
		position: absolute;
		left: var(--x);
		top: var(--y);
		transform: translate(-28px, -50%) translateY(18px) scale(0.96);
		display: flex;
		align-items: flex-start;
		gap: 1.1rem;
		width: min(360px, 34vw);
		opacity: 0.14;
		transition:
			opacity 520ms var(--ease-out),
			transform 560ms var(--ease-out);
	}

	.stage-step.is-active {
		opacity: 1;
		transform: translate(-28px, -50%) translateY(0) scale(1);
	}

	.step-badge {
		width: 56px;
		height: 56px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 16px;
		background: var(--color-navy);
		border: 2px solid rgba(220, 231, 255, 0.24);
		color: rgba(220, 231, 255, 0.55);
		box-shadow: 0 12px 28px -12px rgba(4, 9, 20, 0.7);
		transition:
			background-color 420ms var(--ease-out),
			border-color 420ms var(--ease-out),
			color 420ms var(--ease-out),
			box-shadow 420ms var(--ease-out),
			transform 420ms var(--ease-out);
	}

	.stage-step.is-active .step-badge {
		background: #FFFFFF;
		border-color: var(--color-sky);
		color: #0F2352;
		box-shadow:
			0 0 0 6px rgba(96, 165, 250, 0.22),
			0 16px 32px -12px rgba(4, 9, 20, 0.72);
		transform: scale(1.04);
		animation: badgePop 420ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.stage-step.is-active:hover .step-badge {
		transform: scale(1.1) rotate(-4deg);
	}

	@keyframes badgePop {
		0% {
			transform: scale(0.82);
		}
		65% {
			transform: scale(1.1);
		}
		100% {
			transform: scale(1.04);
		}
	}

	.step-copy {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding: 0.85rem 1.05rem;
		border-radius: 16px;
		background: rgba(11, 18, 33, 0.58);
		border: 1px solid rgba(220, 231, 255, 0.12);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		transition:
			border-color 320ms var(--ease-out),
			background-color 320ms var(--ease-out),
			transform 300ms var(--ease-out);
	}

	.stage-step.is-active .step-copy {
		background: rgba(11, 18, 33, 0.76);
		border-color: rgba(147, 197, 253, 0.36);
	}

	.stage-step.is-active:hover .step-copy {
		transform: translateY(-2px);
		border-color: rgba(147, 197, 253, 0.68);
		background: rgba(11, 18, 33, 0.88);
	}

	.step-num {
		font: 500 0.74rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		color: var(--color-sky-hover);
	}

	.step-copy h3,
	.mobile-card h3 {
		font: 500 clamp(1.3rem, 1.9vw, 1.65rem)/1.12 var(--font-display);
		letter-spacing: -0.025em;
		color: #F7F9FC;
	}

	.step-copy p,
	.mobile-card p {
		font-size: 0.92rem;
		line-height: 1.56;
		color: rgba(247, 249, 252, 0.82);
	}

	/* MOBILE / TABLET VERTICAL DRAW RAIL */
	.mobile-steps {
		display: none;
	}

	@media (max-width: 980px) {
		.process-intro {
			position: relative;
			top: auto;
			max-width: 38rem;
			padding-top: clamp(4rem, 8vw, 5.5rem);
			padding-bottom: 2.5rem;
		}

		.process-stage {
			display: none;
		}

		.mobile-steps {
			position: relative;
			display: flex;
			flex-direction: column;
			gap: 1.15rem;
			padding-left: 2.75rem;
		}

		.mobile-rail-track {
			position: absolute;
			left: 19px;
			top: 12px;
			bottom: 12px;
			width: 4px;
			border-radius: 999px;
			background: rgba(220, 231, 255, 0.14);
		}

		.mobile-rail-fill {
			position: absolute;
			inset: 0;
			border-radius: 999px;
			background: #60A5FA;
			transform-origin: top center;
		}

		.mobile-rail-spark {
			position: absolute;
			left: 50%;
			width: 12px;
			height: 12px;
			border-radius: 50%;
			background: #DCE7FF;
			box-shadow: 0 0 0 5px rgba(96, 165, 250, 0.34);
			transform: translate(-50%, -50%);
		}

		.mobile-step {
			position: relative;
			opacity: 0.2;
			transform: translateY(14px);
			transition:
				opacity 480ms var(--ease-out),
				transform 520ms var(--ease-out);
		}

		.mobile-step.is-active {
			opacity: 1;
			transform: translateY(0);
		}

		.mobile-badge {
			position: absolute;
			left: -2.75rem;
			top: 1.15rem;
			width: 40px;
			height: 40px;
			display: grid;
			place-items: center;
			border-radius: 12px;
			background: var(--color-navy);
			border: 2px solid rgba(220, 231, 255, 0.24);
			color: rgba(220, 231, 255, 0.6);
			transition:
				background-color 360ms var(--ease-out),
				border-color 360ms var(--ease-out),
				color 360ms var(--ease-out),
				box-shadow 360ms var(--ease-out);
		}

		.mobile-step.is-active .mobile-badge {
			background: #FFFFFF;
			border-color: var(--color-sky);
			color: #0F2352;
			box-shadow: 0 0 0 5px rgba(96, 165, 250, 0.22);
		}

		.mobile-card {
			display: flex;
			flex-direction: column;
			gap: 0.35rem;
			padding: 1.15rem 1.25rem;
			border-radius: var(--radius-md);
			background: rgba(11, 18, 33, 0.62);
			border: 1px solid rgba(220, 231, 255, 0.14);
			transition: border-color 360ms var(--ease-out);
		}

		.mobile-step.is-active .mobile-card {
			border-color: rgba(147, 197, 253, 0.38);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stage-step,
		.mobile-step {
			opacity: 1 !important;
			transform: translate(-28px, -50%) !important;
		}

		.mobile-step {
			transform: none !important;
		}
	}
</style>

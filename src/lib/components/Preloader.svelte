<script lang="ts">
	import { onMount } from 'svelte';
	import { pauseSmoothScroll, resumeSmoothScroll } from '#lib/scroll';
	import { t } from '#lib/ui.svelte';
	import {
		isAudioRunning,
		subscribeAudioState,
		unlockAudio,
		playUnlockPing,
		playDrawWhisper,
		playPaperFold,
		playFlightChord,
		playCurtainLift
	} from '#lib/sound';

	let { onDone = () => {} }: { onDone?: () => void } = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let done = $state(false);
	let audioRunning = $state(false);
	let showSoundHint = $state(false);

	// Origami Crane precision SVG geometry (viewBox 0 0 280 180, centered at 140,88)
	// Fold 0 tiles a crisp flat geometric diamond/square (Logic) with zero gaps.
	const SHAPES = {
		backWing: {
			f0: 'M 140 40 L 140 88 L 92 88 Z',
			f1: 'M 140 44 L 140 94 L 106 86 Z',
			f2: 'M 132 88 L 100 44 L 144 74 Z',
			f3: 'M 118 92 L 94 34 L 154 78 Z',
			flap: 'M 118 92 L 98 62 L 154 84 Z',
			glide: 'M 118 92 L 90 36 L 154 76 Z'
		},
		body: {
			f0: 'M 92 88 L 140 88 L 140 136 Z',
			f1: 'M 104 86 L 140 88 L 140 128 Z',
			f2: 'M 76 74 L 136 86 L 152 106 L 116 112 Z',
			f3: 'M 62 60 L 118 92 L 164 92 L 132 112 L 104 98 Z'
		},
		neck: {
			f0: 'M 140 88 L 188 88 L 140 136 Z',
			f1: 'M 140 88 L 176 86 L 140 128 Z',
			f2: 'M 142 90 L 184 56 L 194 64 L 166 102 Z',
			f3: 'M 146 92 L 194 48 L 218 56 L 197 61 L 164 96 Z'
		},
		frontWing: {
			f0: 'M 140 40 L 188 88 L 140 88 Z',
			f1: 'M 140 44 L 174 86 L 140 94 Z',
			f2: 'M 122 88 L 146 34 L 164 86 Z',
			f3: 'M 114 94 L 136 22 L 162 92 Z',
			flap: 'M 114 94 L 142 54 L 162 92 Z',
			glide: 'M 114 94 L 134 24 L 162 91 Z'
		}
	} as const;

	onMount(() => {
		const html = document.documentElement;
		const shouldRun = html.classList.contains('has-preloader');

		if (!shouldRun) {
			done = true;
			onDone();
			return;
		}

		let alive = true;
		let gsapCtx: { revert: () => void } | undefined;
		let splitName: { lines: Element[]; revert: () => void } | undefined;
		let splitTag: { lines: Element[]; revert: () => void } | undefined;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		pauseSmoothScroll();

		// Subscribe to AudioContext state & attempt immediate autoplay unlock
		const unsubAudio = subscribeAudioState((running) => {
			if (!alive) return;
			audioRunning = running;
			if (running) showSoundHint = false;
		});

		void unlockAudio();

		// Show whisper-quiet sound cue ONLY if browser autoplay suspended AudioContext
		const hintTimer = setTimeout(() => {
			if (alive && !isAudioRunning()) {
				showSoundHint = true;
			}
		}, 180);

		const handleGestureUnlock = () => {
			if (isAudioRunning()) return;
			void unlockAudio().then((nowRunning) => {
				if (alive && nowRunning) {
					playUnlockPing();
				}
			});
		};

		window.addEventListener('pointerdown', handleGestureUnlock, { passive: true });
		window.addEventListener('click', handleGestureUnlock, { passive: true });
		window.addEventListener('touchend', handleGestureUnlock, { passive: true });
		window.addEventListener('keydown', handleGestureUnlock, { passive: true });

		let notified = false;
		const notifyHero = () => {
			if (!alive || notified) return;
			notified = true;
			requestAnimationFrame(() => {
				if (alive) onDone();
			});
		};

		const finish = () => {
			if (!alive || done) return;
			try {
				sessionStorage.setItem('sabil_intro_seen', '1');
			} catch {}
			html.classList.remove('has-preloader');
			document.body.style.overflow = prevOverflow;
			resumeSmoothScroll();
			done = true;
			notifyHero();
		};

		const safetyTimer = setTimeout(finish, 6400);

		(async () => {
			const [
				{ gsap },
				{ DrawSVGPlugin },
				{ MorphSVGPlugin },
				{ MotionPathPlugin },
				{ SplitText },
				{ CustomEase }
			] = await Promise.all([
				import('gsap'),
				import('gsap/DrawSVGPlugin'),
				import('gsap/MorphSVGPlugin'),
				import('gsap/MotionPathPlugin'),
				import('gsap/SplitText'),
				import('gsap/CustomEase'),
				Promise.race([
					document.fonts?.ready ?? Promise.resolve(),
					new Promise((r) => setTimeout(r, 320))
				])
			]);

			// Let 2 clean frames settle after hydration so frame 1 starts locked at 60/120fps
			await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

			if (!alive || !rootEl) {
				finish();
				return;
			}

			gsap.registerPlugin(DrawSVGPlugin, MorphSVGPlugin, MotionPathPlugin, SplitText, CustomEase);

			const foldEase = CustomEase.create('origamiFold', 'M0,0 C0.19,1 0.28,1 1,1');
			const curtainEase = CustomEase.create('horizonCurtain', 'M0,0 C0.76,0 0.24,1 1,1');

			gsapCtx = gsap.context(() => {
				const nameEl = rootEl!.querySelector<HTMLElement>('.intro-name');
				const tagEl = rootEl!.querySelector<HTMLElement>('.intro-tagline');

				if (nameEl) {
					splitName = SplitText.create(nameEl, { type: 'lines', mask: 'lines' });
				}
				if (tagEl) {
					splitTag = SplitText.create(tagEl, { type: 'lines', mask: 'lines' });
				}

				const nameLines = splitName?.lines ?? [];
				const tagLines = splitTag?.lines ?? [];

				// Initial clean compositor states (never scale(0))
				gsap.set('.wire-frame, .wire-crease, .wire-tick', { drawSVG: '0%' });
				gsap.set('.wire-group', { opacity: 1 });
				gsap.set('.wing-ridge', { drawSVG: '0%', opacity: 0 });
				gsap.set('.horizon-line', { drawSVG: '50% 50%', opacity: 0 });
				gsap.set('.crane-facets', { opacity: 0, scale: 0.96, transformOrigin: '140px 88px' });
				gsap.set('.crane-actor', { transformOrigin: '140px 88px' });
				gsap.set('.crane-glint', { opacity: 0, scale: 0.7, transformOrigin: '146px 86px' });
				gsap.set('.intro-aura', { opacity: 0.28, scale: 0.92 });
				gsap.set('.phase-label-1, .phase-label-2', { opacity: 0, y: 6 });
				if (nameLines.length) gsap.set(nameLines, { yPercent: 115 });
				else if (nameEl) gsap.set(nameEl, { opacity: 0, y: 12 });
				if (tagLines.length) gsap.set(tagLines, { yPercent: 115 });
				else if (tagEl) gsap.set(tagEl, { opacity: 0, y: 10 });
				gsap.set('.intro-signature', { opacity: 1 });

				const tl = gsap.timeline({ onComplete: finish });

				// ==========================================================
				// ACT 1 (0.00 - 0.92s): Logic — Crisp Flat Square & Crease Guides
				// ==========================================================
				tl.call(() => playDrawWhisper(), undefined, 0.08);
				tl.to('.wire-frame', { drawSVG: '100%', duration: 0.56, ease: foldEase }, 0.06);
				tl.to(
					'.wire-crease',
					{ drawSVG: '100%', duration: 0.42, stagger: 0.06, ease: foldEase },
					0.22
				);
				tl.to('.wire-tick', { drawSVG: '100%', duration: 0.28, stagger: 0.03, ease: foldEase }, 0.3);
				tl.to('.crane-facets', { opacity: 1, scale: 1, duration: 0.44, ease: foldEase }, 0.4);
				tl.to('.phase-label-1', { opacity: 0.72, y: 0, duration: 0.36, ease: foldEase }, 0.34);

				// ==========================================================
				// ACT 2 (0.92 - 2.34s): Three Precision Origami Folds (MorphSVG)
				// ==========================================================

				// Fold 1: Flat square creases into symmetrical Kite Base
				tl.call(() => playPaperFold(1), undefined, 0.92);
				tl.to('.wire-group', { opacity: 0, duration: 0.28, ease: 'power2.out' }, 0.88);
				tl.to('.crane-actor', { scaleY: 0.92, duration: 0.14, ease: 'power2.in' }, 0.9);
				tl.to('.crane-actor', { scaleY: 1, duration: 0.28, ease: foldEase }, 1.04);
				tl.to('.facet-back-wing', { morphSVG: SHAPES.backWing.f1, duration: 0.42, ease: foldEase }, 0.92);
				tl.to('.facet-body', { morphSVG: SHAPES.body.f1, duration: 0.42, ease: foldEase }, 0.92);
				tl.to('.facet-neck', { morphSVG: SHAPES.neck.f1, duration: 0.42, ease: foldEase }, 0.92);
				tl.to('.facet-front-wing', { morphSVG: SHAPES.frontWing.f1, duration: 0.42, ease: foldEase }, 0.92);
				tl.to('.intro-aura', { opacity: 0.45, scale: 0.98, duration: 0.45, ease: 'sine.out' }, 0.92);

				// Fold 2: Kite Base folds upward into Rising Bird Base ("Care")
				tl.call(() => playPaperFold(2), undefined, 1.4);
				tl.to('.phase-label-1', { opacity: 0, y: -5, duration: 0.22, ease: 'power2.out' }, 1.32);
				tl.to('.phase-label-2', { opacity: 0.78, y: 0, duration: 0.34, ease: foldEase }, 1.44);
				tl.to('.crane-actor', { rotation: -2.5, scaleX: 0.95, duration: 0.14, ease: 'power2.in' }, 1.38);
				tl.to('.crane-actor', { rotation: 0, scaleX: 1, duration: 0.3, ease: foldEase }, 1.52);
				tl.to('.facet-back-wing', { morphSVG: SHAPES.backWing.f2, duration: 0.44, ease: foldEase }, 1.4);
				tl.to('.facet-body', { morphSVG: SHAPES.body.f2, duration: 0.44, ease: foldEase }, 1.4);
				tl.to('.facet-neck', { morphSVG: SHAPES.neck.f2, duration: 0.44, ease: foldEase }, 1.4);
				tl.to('.facet-front-wing', { morphSVG: SHAPES.frontWing.f2, duration: 0.44, ease: foldEase }, 1.4);

				// Fold 3: Bird Base locks into the Living Origami Crane
				tl.call(() => playPaperFold(3), undefined, 1.9);
				tl.to('.facet-back-wing', { morphSVG: SHAPES.backWing.f3, duration: 0.46, ease: foldEase }, 1.9);
				tl.to('.facet-body', { morphSVG: SHAPES.body.f3, duration: 0.46, ease: foldEase }, 1.9);
				tl.to('.facet-neck', { morphSVG: SHAPES.neck.f3, duration: 0.46, ease: foldEase }, 1.9);
				tl.to('.facet-front-wing', { morphSVG: SHAPES.frontWing.f3, duration: 0.46, ease: foldEase }, 1.9);
				tl.to('.wing-ridge', { opacity: 1, drawSVG: '100%', duration: 0.38, ease: foldEase }, 2.02);
				tl.to('.crane-glint', { opacity: 0.9, scale: 1, duration: 0.34, ease: foldEase }, 2.06);
				tl.to('.intro-aura', { opacity: 0.72, scale: 1.06, duration: 0.5, ease: 'sine.out' }, 1.92);
				tl.to('.phase-label-2', { opacity: 0, y: -6, duration: 0.26, ease: 'power2.out' }, 2.2);

				// ==========================================================
				// ACT 3 (2.36 - 3.54s): Wingbeat, Coastal Horizon & SplitText Signature
				// ==========================================================
				tl.call(() => playFlightChord(), undefined, 2.38);

				// One graceful wingbeat down-press then soaring open wing
				tl.to('.facet-front-wing', { morphSVG: SHAPES.frontWing.flap, duration: 0.22, ease: 'sine.inOut' }, 2.36);
				tl.to('.facet-back-wing', { morphSVG: SHAPES.backWing.flap, duration: 0.22, ease: 'sine.inOut' }, 2.36);
				tl.to('.wing-ridge', { opacity: 0.15, duration: 0.18, ease: 'sine.out' }, 2.36);

				tl.to('.facet-front-wing', { morphSVG: SHAPES.frontWing.glide, duration: 0.34, ease: foldEase }, 2.58);
				tl.to('.facet-back-wing', { morphSVG: SHAPES.backWing.glide, duration: 0.34, ease: foldEase }, 2.58);
				tl.to('.wing-ridge', { opacity: 0.85, duration: 0.28, ease: foldEase }, 2.62);

				// Smooth ascending MotionPath arc as the crane lifts cleanly above the wordmark
				tl.to(
					'.crane-stage',
					{
						motionPath: {
							path: [
								{ x: -4, y: 4 },
								{ x: 2, y: -16 },
								{ x: 0, y: -32 }
							],
							curviness: 1.4
						},
						scale: 0.88,
						duration: 0.76,
						ease: foldEase
					},
					2.38
				);

				// Coastal horizon hairline sweeps outward from center
				tl.to('.horizon-line', { opacity: 1, drawSVG: '0% 100%', duration: 0.64, ease: foldEase }, 2.48);

				// Editorial SplitText masked reveal: Sabil Ahmad / Software made for real life.
				if (nameLines.length) {
					tl.to(nameLines, { yPercent: 0, duration: 0.58, ease: foldEase }, 2.58);
				} else if (nameEl) {
					tl.to(nameEl, { opacity: 1, y: 0, duration: 0.56, ease: foldEase }, 2.58);
				}

				if (tagLines.length) {
					tl.to(tagLines, { yPercent: 0, duration: 0.58, ease: foldEase }, 2.7);
				} else if (tagEl) {
					tl.to(tagEl, { opacity: 1, y: 0, duration: 0.56, ease: foldEase }, 2.7);
				}

				// ==========================================================
				// ACT 4 (3.54 - 4.28s): Horizon Curtain Lift -> Seamless Hero Handoff
				// ==========================================================
				tl.call(() => playCurtainLift(), undefined, 3.54);

				// Crane banks effortlessly off toward the upper-right horizon
				tl.to(
					'.crane-stage',
					{
						x: 96,
						y: -86,
						rotation: -11,
						opacity: 0,
						duration: 0.58,
						ease: 'power2.inOut'
					},
					3.52
				);
				tl.to(
					['.intro-signature', '.horizon-svg', '.sound-hint'],
					{
						y: -14,
						opacity: 0,
						duration: 0.38,
						ease: 'power2.inOut'
					},
					3.56
				);

				tl.call(() => notifyHero(), undefined, 3.72);

				// Compositor-only upward curtain wipe unveiling the live Hero beneath
				tl.to(
					rootEl,
					{
						clipPath: 'inset(0% 0% 100% 0%)',
						duration: 0.66,
						ease: curtainEase
					},
					3.62
				);
			}, rootEl);
		})();

		return () => {
			alive = false;
			clearTimeout(safetyTimer);
			clearTimeout(hintTimer);
			unsubAudio();
			window.removeEventListener('pointerdown', handleGestureUnlock);
			window.removeEventListener('click', handleGestureUnlock);
			window.removeEventListener('touchend', handleGestureUnlock);
			window.removeEventListener('keydown', handleGestureUnlock);
			splitName?.revert();
			splitTag?.revert();
			gsapCtx?.revert();
			if (!done) {
				html.classList.remove('has-preloader');
				document.body.style.overflow = prevOverflow;
				resumeSmoothScroll();
			}
		};
	});
</script>

{#if !done}
	<div class="preloader" bind:this={rootEl} aria-hidden="true">
		<div class="intro-aura"></div>

		<div class="intro-center">
			<!-- Vector Origami Crane Mascot -->
			<div class="crane-stage">
				<svg
					class="crane-svg"
					viewBox="0 0 280 180"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
					focusable="false"
				>
					<defs>
						<linearGradient id="origami-indigo" x1="88" y1="30" x2="156" y2="96" gradientUnits="userSpaceOnUse">
							<stop offset="0%" stop-color="#3B82F6" />
							<stop offset="100%" stop-color="#1D4ED8" />
						</linearGradient>
						<linearGradient id="origami-washi" x1="66" y1="54" x2="164" y2="122" gradientUnits="userSpaceOnUse">
							<stop offset="0%" stop-color="#FFFFFF" />
							<stop offset="100%" stop-color="#DCE7FF" />
						</linearGradient>
						<linearGradient id="origami-mist" x1="138" y1="46" x2="218" y2="112" gradientUnits="userSpaceOnUse">
							<stop offset="0%" stop-color="#EFF6FF" />
							<stop offset="100%" stop-color="#93C5FD" />
						</linearGradient>
						<linearGradient id="origami-front" x1="114" y1="22" x2="164" y2="96" gradientUnits="userSpaceOnUse">
							<stop offset="0%" stop-color="#FFFFFF" />
							<stop offset="68%" stop-color="#EDF3FF" />
							<stop offset="100%" stop-color="#BFDBFE" />
						</linearGradient>
					</defs>

					<g class="crane-actor">
						<!-- Act 1 Architectural Wireframe & Origami Crease Guides -->
						<g class="wire-group">
							<path
								class="wire-frame"
								d="M 140 40 L 188 88 L 140 136 L 92 88 Z"
								stroke="rgba(147, 197, 253, 0.72)"
								stroke-width="1.25"
								stroke-linejoin="miter"
							/>
							<path
								class="wire-crease"
								d="M 140 40 L 140 136"
								stroke="rgba(96, 165, 250, 0.34)"
								stroke-width="0.9"
								stroke-dasharray="3 3"
							/>
							<path
								class="wire-crease"
								d="M 92 88 L 188 88"
								stroke="rgba(96, 165, 250, 0.34)"
								stroke-width="0.9"
								stroke-dasharray="3 3"
							/>
							<!-- Precision registration ticks -->
							<path class="wire-tick" d="M 140 28 L 140 34" stroke="rgba(147, 197, 253, 0.55)" stroke-width="1" />
							<path class="wire-tick" d="M 140 142 L 140 148" stroke="rgba(147, 197, 253, 0.55)" stroke-width="1" />
							<path class="wire-tick" d="M 80 88 L 86 88" stroke="rgba(147, 197, 253, 0.55)" stroke-width="1" />
							<path class="wire-tick" d="M 194 88 L 200 88" stroke="rgba(147, 197, 253, 0.55)" stroke-width="1" />
						</g>

						<!-- 4 Layered Origami Paper Facets -->
						<g class="crane-facets">
							<path
								class="facet-back-wing"
								d={SHAPES.backWing.f0}
								fill="url(#origami-indigo)"
								stroke="rgba(255, 255, 255, 0.16)"
								stroke-width="0.75"
								stroke-linejoin="round"
							/>
							<path
								class="facet-body"
								d={SHAPES.body.f0}
								fill="url(#origami-washi)"
								stroke="rgba(15, 23, 42, 0.14)"
								stroke-width="0.75"
								stroke-linejoin="round"
							/>
							<path
								class="facet-neck"
								d={SHAPES.neck.f0}
								fill="url(#origami-mist)"
								stroke="rgba(29, 78, 216, 0.22)"
								stroke-width="0.75"
								stroke-linejoin="round"
							/>
							<path
								class="facet-front-wing"
								d={SHAPES.frontWing.f0}
								fill="url(#origami-front)"
								stroke="rgba(255, 255, 255, 0.45)"
								stroke-width="0.85"
								stroke-linejoin="round"
							/>
							<!-- Crisp inner wing fold ridge -->
							<path
								class="wing-ridge"
								d="M 136 24 L 139 92"
								stroke="rgba(29, 78, 216, 0.28)"
								stroke-width="1"
								stroke-linecap="round"
							/>
							<!-- Subtle Coastal Indigo fold glint -->
							<circle class="crane-glint" cx="152" cy="92" r="1.8" fill="#60A5FA" />
						</g>
					</g>
				</svg>

				<!-- Quiet philosophical chapter labels during folding -->
				<div class="phase-labels">
					<span class="phase-label phase-label-1">01 · LOGIC</span>
					<span class="phase-label phase-label-2">02 · FOLDED WITH CARE</span>
				</div>
			</div>

			<!-- Coastal Horizon Hairline -->
			<svg class="horizon-svg" viewBox="0 0 360 2" preserveAspectRatio="none" focusable="false">
				<defs>
					<linearGradient id="horizon-stroke" x1="0" y1="0" x2="360" y2="0" gradientUnits="userSpaceOnUse">
						<stop offset="0%" stop-color="rgba(96, 165, 250, 0)" />
						<stop offset="22%" stop-color="rgba(96, 165, 250, 0.55)" />
						<stop offset="50%" stop-color="rgba(220, 231, 255, 0.85)" />
						<stop offset="78%" stop-color="rgba(96, 165, 250, 0.55)" />
						<stop offset="100%" stop-color="rgba(96, 165, 250, 0)" />
					</linearGradient>
				</defs>
				<path class="horizon-line" d="M 0 1 L 360 1" stroke="url(#horizon-stroke)" stroke-width="1.25" />
			</svg>

			<!-- Editorial Signature revealed by SplitText -->
			<div class="intro-signature">
				<p class="intro-name">Sabil Ahmad</p>
				<p class="intro-tagline">Software made for real life.</p>
			</div>
		</div>

		<!-- Whisper-quiet sound prompt ONLY visible when browser autoplay suspends AudioContext -->
		{#if showSoundHint && !audioRunning}
			<div class="sound-hint">
				<span class="sound-bars" aria-hidden="true">
					<i></i><i></i><i></i>
				</span>
				<span>{t('Tap anywhere for sound', 'Ketuk layar untuk suara')}</span>
			</div>
		{/if}
	</div>
{/if}

<style>
	.preloader {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: none;
		place-items: center;
		overflow: hidden;
		background: #0B1221;
		clip-path: inset(0% 0% 0% 0%);
		user-select: none;
		will-change: clip-path;
		transform: translateZ(0);
	}

	:global(html.has-preloader) .preloader {
		display: grid;
	}

	.intro-aura {
		position: absolute;
		width: min(76vw, 640px);
		height: min(76vw, 640px);
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgba(96, 165, 250, 0.18) 0%,
			rgba(29, 78, 216, 0.12) 38%,
			rgba(11, 18, 33, 0) 72%
		);
		pointer-events: none;
		will-change: transform, opacity;
		transform: translateZ(0);
	}

	.intro-center {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: min(92vw, 440px);
	}

	.crane-stage {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		will-change: transform, opacity;
		transform: translateZ(0);
	}

	.crane-svg {
		width: clamp(210px, 44vw, 276px);
		height: auto;
		overflow: visible;
	}

	.wire-group,
	.crane-facets,
	.wing-ridge,
	.crane-glint,
	.horizon-line {
		opacity: 0;
	}

	.phase-labels {
		position: relative;
		height: 1.25rem;
		width: 100%;
		margin-top: -0.35rem;
		display: grid;
		place-items: center;
	}

	.phase-label {
		grid-area: 1 / 1;
		opacity: 0;
		font: 500 0.66rem/1 var(--font-mono);
		letter-spacing: 0.16em;
		color: rgba(147, 197, 253, 0.85);
		white-space: nowrap;
		will-change: transform, opacity;
	}

	.horizon-svg {
		width: min(80vw, 340px);
		height: 2px;
		margin-top: -1.1rem;
		overflow: visible;
		will-change: transform, opacity;
	}

	.intro-signature {
		margin-top: 1.15rem;
		opacity: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.32rem;
		text-align: center;
		will-change: transform, opacity;
	}

	.intro-name {
		font: 600 clamp(1.35rem, 3.2vw, 1.72rem)/1.12 var(--font-display);
		letter-spacing: -0.04em;
		color: #F7F9FC;
	}

	.intro-tagline {
		font: 400 italic clamp(0.98rem, 2.2vw, 1.14rem)/1.35 var(--font-editorial);
		letter-spacing: -0.01em;
		color: #93C5FD;
	}

	/* Whisper-quiet autoplay unlock cue */
	.sound-hint {
		position: absolute;
		bottom: clamp(1.5rem, 4.5vh, 2.5rem);
		left: 50%;
		transform: translateX(-50%);
		z-index: 2;
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.42rem 0.85rem;
		border-radius: 999px;
		border: 1px solid rgba(147, 197, 253, 0.22);
		background: rgba(15, 23, 42, 0.65);
		color: rgba(220, 231, 255, 0.82);
		font: 500 0.66rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		white-space: nowrap;
		cursor: pointer;
		animation: hintFadeIn 0.45s cubic-bezier(0.23, 1, 0.32, 1) both;
	}

	.sound-bars {
		display: inline-flex;
		align-items: flex-end;
		gap: 2px;
		height: 10px;
	}

	.sound-bars i {
		display: block;
		width: 2px;
		border-radius: 2px;
		background: #60A5FA;
		animation: barPulse 1.1s ease-in-out infinite;
	}

	.sound-bars i:nth-child(1) {
		height: 5px;
		animation-delay: 0s;
	}

	.sound-bars i:nth-child(2) {
		height: 10px;
		animation-delay: 0.18s;
	}

	.sound-bars i:nth-child(3) {
		height: 6px;
		animation-delay: 0.36s;
	}

	@keyframes hintFadeIn {
		from {
			opacity: 0;
			transform: translate(-50%, 6px);
		}
		to {
			opacity: 1;
			transform: translate(-50%, 0);
		}
	}

	@keyframes barPulse {
		0%,
		100% {
			transform: scaleY(0.45);
			opacity: 0.55;
		}
		50% {
			transform: scaleY(1);
			opacity: 1;
		}
	}
</style>

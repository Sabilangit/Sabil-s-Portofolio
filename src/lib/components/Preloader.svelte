<script lang="ts">
	import { onMount } from 'svelte';
	import { pauseSmoothScroll, resumeSmoothScroll } from '#lib/scroll';
	import { unlockAudio, playSnapSound, playVoiceChime } from '#lib/sound';

	let { onDone = () => {} }: { onDone?: () => void } = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let done = $state(false);

	onMount(() => {
		const html = document.documentElement;
		const shouldRun = html.classList.contains('has-preloader');

		if (!shouldRun) {
			done = true;
			onDone();
			return;
		}

		let alive = true;
		let ctx: { revert: () => void } | undefined;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		pauseSmoothScroll();

		// Attempt silent audio unlock (works when browser media engagement permits, or on tap)
		unlockAudio();
		const onInteract = () => unlockAudio();
		window.addEventListener('pointerdown', onInteract, { once: true, passive: true });
		window.addEventListener('keydown', onInteract, { once: true, passive: true });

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

		// Hard safety fallback so the preloader can never stall
		const safetyTimer = setTimeout(finish, 2600);

		(async () => {
			const [{ gsap }] = await Promise.all([
				import('gsap'),
				Promise.race([
					document.fonts?.ready ?? Promise.resolve(),
					new Promise((r) => setTimeout(r, 260))
				])
			]);

			if (!alive || !rootEl) {
				finish();
				return;
			}

			ctx = gsap.context(() => {
				const tl = gsap.timeline({ onComplete: finish });

				// Initial unsorted / misaligned state (Chaos / Noise)
				gsap.set('.buddy-left', { x: -16, y: -4, rotation: -14, opacity: 0, transformOrigin: '52px 48px' });
				gsap.set('.buddy-right', { x: 16, y: 5, rotation: 14, opacity: 0, transformOrigin: '128px 48px' });
				gsap.set('.eye-dot-l', { y: -9, opacity: 0, transformOrigin: '78px 48px' });
				gsap.set('.eye-dot-r', { y: 9, opacity: 0, transformOrigin: '102px 48px' });
				gsap.set('.buddy-dots', { transformOrigin: '90px 48px' });
				gsap.set('.buddy-smile', { opacity: 0, scale: 0.82, transformOrigin: '90px 48px' });
				gsap.set('.buddy-group', { transformOrigin: '90px 58px' });
				gsap.set('.buddy-wave', { opacity: 0, x: -5, scale: 0.85, transformOrigin: '148px 48px' });
				gsap.set('.preloader-bloom', { scale: 0.45, opacity: 0.32 });

				// Beat 1 (0.00 - 0.30s): Unsorted parts appear
				tl.to(['.buddy-left', '.buddy-right', '.eye-dot-l', '.eye-dot-r'], {
					opacity: 1,
					duration: 0.24,
					stagger: 0.03,
					ease: 'power2.out'
				});

				// Beat 2 (0.30 - 0.66s): Elastic snap into clean Logic alignment + quick blink
				tl.call(() => playSnapSound(), undefined, 0.32);
				tl.to(
					['.buddy-left', '.buddy-right', '.eye-dot-l', '.eye-dot-r'],
					{
						x: 0,
						y: 0,
						rotation: 0,
						duration: 0.34,
						ease: 'back.out(1.75)'
					},
					0.3
				);
				tl.to('.buddy-dots', { scaleY: 0.12, duration: 0.065, ease: 'power2.in' }, 0.6);
				tl.to('.buddy-dots', { scaleY: 1, duration: 0.075, ease: 'power2.out' }, 0.665);

				// Beat 3 (0.74 - 1.12s): Care & Voice — joyful hop, dots -> ^ ^ smile, voice waves ))
				tl.call(() => playVoiceChime(), undefined, 0.76);
				tl.to('.buddy-group', { scaleX: 1.07, scaleY: 0.92, duration: 0.08, ease: 'power2.in' }, 0.72);
				tl.to('.buddy-group', { y: -9, scaleX: 0.96, scaleY: 1.06, duration: 0.16, ease: 'power2.out' }, 0.8);
				tl.to('.buddy-group', { y: 0, scaleX: 1, scaleY: 1, duration: 0.18, ease: 'power2.inOut' }, 0.96);

				tl.to('.buddy-dots', { opacity: 0, duration: 0.1 }, 0.78);
				tl.to('.buddy-smile', { opacity: 1, scale: 1, duration: 0.18, ease: 'back.out(2)' }, 0.8);

				tl.to(
					'.buddy-wave',
					{
						opacity: 1,
						x: 3,
						scale: 1,
						duration: 0.2,
						stagger: 0.07,
						ease: 'power2.out'
					},
					0.84
				);
				tl.to(
					'.buddy-wave',
					{
						opacity: 0.15,
						x: 8,
						duration: 0.24,
						stagger: 0.06,
						ease: 'power1.out'
					},
					1.04
				);

				// Beat 4 (1.12 - 1.54s): 1B Coastal Dissolve — indigo horizon light blooms & dissolves into Hero
				tl.to(
					'.preloader-bloom',
					{
						scale: 3.6,
						opacity: 0.94,
						duration: 0.44,
						ease: 'power2.inOut'
					},
					1.1
				);
				tl.to(
					'.buddy-svg',
					{
						y: -12,
						scale: 0.95,
						opacity: 0,
						duration: 0.28,
						ease: 'power2.in'
					},
					1.14
				);
				tl.call(() => notifyHero(), undefined, 1.24);
				tl.to(
					rootEl,
					{
						opacity: 0,
						duration: 0.36,
						ease: 'power2.inOut'
					},
					1.22
				);
			}, rootEl);
		})();

		return () => {
			alive = false;
			clearTimeout(safetyTimer);
			window.removeEventListener('pointerdown', onInteract);
			window.removeEventListener('keydown', onInteract);
			ctx?.revert();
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
		<div class="preloader-bloom"></div>

		<svg
			class="buddy-svg"
			viewBox="0 0 180 96"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			focusable="false"
		>
			<g class="buddy-group">
				<!-- Left bracket: Logic -->
				<g class="buddy-left">
					<path
						d="M 64 26 L 40 48 L 64 70"
						stroke="#F7F9FC"
						stroke-width="6.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</g>

				<!-- Right bracket: Logic -->
				<g class="buddy-right">
					<path
						d="M 116 26 L 140 48 L 116 70"
						stroke="#F7F9FC"
						stroke-width="6.5"
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				</g>

				<!-- Neutral dot eyes -->
				<g class="buddy-dots">
					<circle class="eye-dot-l" cx="78" cy="48" r="4.6" fill="#93C5FD" />
					<circle class="eye-dot-r" cx="102" cy="48" r="4.6" fill="#93C5FD" />
				</g>

				<!-- Happy smiling eyes (^ ^): Care -->
				<g class="buddy-smile">
					<path
						d="M 71 50 Q 78 41 85 50"
						stroke="#DCE7FF"
						stroke-width="4.4"
						stroke-linecap="round"
					/>
					<path
						d="M 95 50 Q 102 41 109 50"
						stroke="#DCE7FF"
						stroke-width="4.4"
						stroke-linecap="round"
					/>
				</g>

				<!-- Voice / sound waves: Clarity & Voice -->
				<path
					class="buddy-wave"
					d="M 150 37 Q 158 48 150 59"
					stroke="#60A5FA"
					stroke-width="3.6"
					stroke-linecap="round"
				/>
				<path
					class="buddy-wave"
					d="M 160 29 Q 172 48 160 67"
					stroke="#93C5FD"
					stroke-width="3.1"
					stroke-linecap="round"
				/>
			</g>
		</svg>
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
		user-select: none;
	}

	:global(html.has-preloader) .preloader {
		display: grid;
	}

	.preloader-bloom {
		position: absolute;
		width: min(560px, 90vw);
		height: min(560px, 90vw);
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgba(96, 165, 250, 0.56) 0%,
			rgba(29, 78, 216, 0.44) 40%,
			rgba(19, 47, 112, 0.22) 68%,
			transparent 100%
		);
		pointer-events: none;
	}

	.buddy-svg {
		position: relative;
		z-index: 1;
		width: clamp(144px, 34vw, 184px);
		height: auto;
		overflow: visible;
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';
	import { pauseSmoothScroll, resumeSmoothScroll } from '#lib/scroll';
	import { unlockAudio, playSnapSound, playVoiceChime } from '#lib/sound';

	let { onDone = () => {} }: { onDone?: () => void } = $props();

	let rootEl = $state<HTMLDivElement | null>(null);
	let canvasEl = $state<HTMLCanvasElement | null>(null);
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
		let rafId = 0;
		let gsapCtx: { revert: () => void } | undefined;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		pauseSmoothScroll();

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
			cancelAnimationFrame(rafId);
			try {
				sessionStorage.setItem('sabil_intro_seen', '1');
			} catch {}
			html.classList.remove('has-preloader');
			document.body.style.overflow = prevOverflow;
			resumeSmoothScroll();
			done = true;
			notifyHero();
		};

		const safetyTimer = setTimeout(finish, 6800);

		// Fluid 60/120fps Canvas state driven smoothly by GSAP
		const wave = {
			turbulence: 1.0,
			waveAlpha: 0.0,
			calmPulse: 0.0,
			waveLift: 0.0,
			bloom: 0.0,
			particleScatter: 1.0,
			particleAlpha: 0.0,
			r1: 0.0,
			r1Alpha: 0.0,
			r2: 0.0,
			r2Alpha: 0.0,
			r3: 0.0,
			r3Alpha: 0.0
		};

		// Ambient coastal dust/signal particles that gather into calm clarity
		const particles = Array.from({ length: 18 }, (_, i) => {
			const angle = (i / 18) * Math.PI * 2 + (i % 3) * 0.25;
			const dist = 95 + (i % 5) * 42;
			return {
				angle,
				dist,
				radius: 1.3 + (i % 3) * 0.75,
				speed: 0.35 + (i % 4) * 0.18,
				phase: i * 0.9
			};
		});

		let width = 0;
		let height = 0;
		let dpr = 1;
		let c2d: CanvasRenderingContext2D | null = null;

		const resizeCanvas = () => {
			if (!canvasEl) return;
			dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = window.innerWidth;
			height = window.innerHeight;
			canvasEl.width = Math.round(width * dpr);
			canvasEl.height = Math.round(height * dpr);
			c2d = canvasEl.getContext('2d');
			if (c2d) c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
		};

		resizeCanvas();
		window.addEventListener('resize', resizeCanvas, { passive: true });

		const startTime = performance.now();

		const renderCanvas = (now: number) => {
			if (!alive) return;
			rafId = requestAnimationFrame(renderCanvas);
			if (!c2d || !width || !height) return;

			const t = (now - startTime) * 0.001;
			const cx = width * 0.5;
			const cy = height * 0.5;

			// Base Abyssal Navy canvas
			c2d.fillStyle = '#0B1221';
			c2d.fillRect(0, 0, width, height);

			// Ambient coastal horizon bloom that swells into the Hero sky in Act 4
			const maxDim = Math.max(width, height);
			const bloomRadius = maxDim * (0.28 + wave.bloom * 0.92);
			const bloomY = cy + (1 - wave.waveLift) * 44;
			const bgGrad = c2d.createRadialGradient(cx, bloomY, 0, cx, bloomY, bloomRadius);
			bgGrad.addColorStop(0, `rgba(96, 165, 250, ${0.14 + wave.bloom * 0.42})`);
			bgGrad.addColorStop(0.38, `rgba(29, 78, 216, ${0.12 + wave.bloom * 0.46})`);
			bgGrad.addColorStop(0.72, `rgba(19, 47, 112, ${0.06 + wave.bloom * 0.34})`);
			bgGrad.addColorStop(1, 'rgba(11, 18, 33, 0)');
			c2d.fillStyle = bgGrad;
			c2d.fillRect(0, 0, width, height);

			// Gathering ambient signal particles (Chaos -> Clarity)
			if (wave.particleAlpha > 0.005) {
				for (const p of particles) {
					const r = p.dist * wave.particleScatter;
					const a = p.angle + t * p.speed * (0.25 + wave.turbulence * 0.75);
					const jitter = Math.sin(t * 2.4 + p.phase) * 8 * wave.turbulence;
					const px = cx + Math.cos(a) * (r + jitter);
					const py = cy + Math.sin(a) * (r * 0.62 + jitter);
					c2d.beginPath();
					c2d.arc(px, py, p.radius, 0, Math.PI * 2);
					c2d.fillStyle = `rgba(147, 197, 253, ${wave.particleAlpha * 0.55})`;
					c2d.fill();
				}
			}

			// 3 layered fluid coastal wave ribbons beneath the character
			if (wave.waveAlpha > 0.005) {
				const baseHorizonY = cy + 68 - wave.waveLift * (height * 0.42);
				const layers = [
					{ amp: 1, freq: 0.0068, speed: 1.55, color: 'rgba(29, 78, 216, 0.36)', width: 2.2, yOff: 10 },
					{ amp: 0.72, freq: 0.0092, speed: 2.05, color: 'rgba(96, 165, 250, 0.52)', width: 1.6, yOff: 3 },
					{ amp: 0.48, freq: 0.0115, speed: 2.45, color: 'rgba(220, 231, 255, 0.68)', width: 1.15, yOff: 0 }
				];

				const step = width > 900 ? 8 : 6;
				for (const layer of layers) {
					c2d.beginPath();
					for (let x = 0; x <= width; x += step) {
						const normX = (x - cx) / (width * 0.5);
						const envelope = Math.exp(-normX * normX * (1.85 - wave.waveLift * 1.1));

						// Chaotic harmonic sum during Act 1 -> silky smooth swell during Act 2-4
						const chaos =
							Math.sin(x * layer.freq * 2.3 + t * layer.speed * 1.9) * 14 +
							Math.cos(x * layer.freq * 3.7 - t * layer.speed * 2.4) * 9 +
							Math.sin(x * layer.freq * 1.1 + t * 1.3) * 7;
						const calm =
							Math.sin(x * layer.freq + t * layer.speed * 0.85) * (6 + wave.calmPulse * 7);

						const disp = (chaos * wave.turbulence + calm * (1 - wave.turbulence * 0.4)) * layer.amp * envelope;
						const y = baseHorizonY + layer.yOff + disp;
						if (x === 0) c2d.moveTo(x, y);
						else c2d.lineTo(x, y);
					}
					c2d.strokeStyle = layer.color;
					c2d.globalAlpha = wave.waveAlpha;
					c2d.lineWidth = layer.width;
					c2d.stroke();
				}
				c2d.globalAlpha = 1;
			}

			// Concentric coastal acoustic/water ripples emitted in Act 3 (Care & Voice)
			const ripples = [
				{ r: wave.r1, a: wave.r1Alpha, w: 1.8 },
				{ r: wave.r2, a: wave.r2Alpha, w: 1.4 },
				{ r: wave.r3, a: wave.r3Alpha, w: 1.1 }
			];
			for (const rip of ripples) {
				if (rip.a <= 0.005 || rip.r <= 2) continue;
				c2d.beginPath();
				c2d.ellipse(cx, cy - 2, rip.r, rip.r * 0.62, 0, 0, Math.PI * 2);
				c2d.strokeStyle = `rgba(147, 197, 253, ${rip.a * 0.52})`;
				c2d.lineWidth = rip.w;
				c2d.stroke();
			}
		};

		rafId = requestAnimationFrame(renderCanvas);

		(async () => {
			const [{ gsap }] = await Promise.all([
				import('gsap'),
				Promise.race([
					document.fonts?.ready ?? Promise.resolve(),
					new Promise((r) => setTimeout(r, 300))
				])
			]);

			// Let 2 clean frames settle after hydration so Act 1 starts at locked 60/120fps
			await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

			if (!alive || !rootEl) {
				finish();
				return;
			}

			gsapCtx = gsap.context(() => {
				const tl = gsap.timeline({ onComplete: finish });

				// Initial state: unsorted, misaligned, curious
				gsap.set('.buddy-left', { x: -24, y: -5, rotation: -15, opacity: 0, transformOrigin: '52px 48px' });
				gsap.set('.buddy-right', { x: 24, y: 6, rotation: 15, opacity: 0, transformOrigin: '128px 48px' });
				gsap.set('.eye-dot-l', { y: -7, opacity: 0, transformOrigin: '78px 48px' });
				gsap.set('.eye-dot-r', { y: 7, opacity: 0, transformOrigin: '102px 48px' });
				gsap.set('.buddy-dots', { x: 0, transformOrigin: '90px 48px' });
				gsap.set('.buddy-smile', { opacity: 0, scale: 0.84, transformOrigin: '90px 48px' });
				gsap.set('.buddy-group', { transformOrigin: '90px 58px' });
				gsap.set('.buddy-wave', { opacity: 0, x: -4, scale: 0.86, transformOrigin: '148px 48px' });

				// ==========================================================
				// ACT 1 (0.00 - 1.35s): Lost in Noise — turbulent wave + eyes glance left & right
				// ==========================================================
				tl.to(wave, { waveAlpha: 1, particleAlpha: 0.85, duration: 0.65, ease: 'power2.out' }, 0.05);
				tl.to(
					['.buddy-left', '.buddy-right', '.eye-dot-l', '.eye-dot-r'],
					{ opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power3.out' },
					0.15
				);
				// Curious glance left, then right — searching for clarity
				tl.to('.buddy-dots', { x: -5, duration: 0.28, ease: 'sine.inOut' }, 0.62);
				tl.to('.buddy-dots', { x: 5, duration: 0.34, ease: 'sine.inOut' }, 0.96);

				// ==========================================================
				// ACT 2 (1.35 - 2.55s): Finding Ground & Logic — waves calm + brackets align + 2 blinks
				// ==========================================================
				tl.to(
					wave,
					{
						turbulence: 0.08,
						particleScatter: 0.12,
						particleAlpha: 0,
						duration: 0.95,
						ease: 'power3.inOut'
					},
					1.32
				);
				tl.call(() => playSnapSound(), undefined, 1.46);
				tl.to('.buddy-dots', { x: 0, duration: 0.32, ease: 'power2.out' }, 1.36);
				tl.to(
					['.buddy-left', '.buddy-right', '.eye-dot-l', '.eye-dot-r'],
					{
						x: 0,
						y: 0,
						rotation: 0,
						duration: 0.72,
						ease: 'elastic.out(1, 0.76)'
					},
					1.42
				);

				// Two natural cartoon blinks
				tl.to('.buddy-dots', { scaleY: 0.1, duration: 0.085, ease: 'sine.inOut' }, 2.04);
				tl.to('.buddy-dots', { scaleY: 1, duration: 0.1, ease: 'sine.out' }, 2.125);
				tl.to('.buddy-dots', { scaleY: 0.1, duration: 0.085, ease: 'sine.inOut' }, 2.28);
				tl.to('.buddy-dots', { scaleY: 1, duration: 0.1, ease: 'sine.out' }, 2.365);

				// ==========================================================
				// ACT 3 (2.55 - 3.70s): Care & Voice — gentle hop, < ^ ^ > smile, voice waves & canvas ripples
				// ==========================================================
				tl.call(() => playVoiceChime(), undefined, 2.66);
				tl.to('.buddy-group', { scaleX: 1.06, scaleY: 0.93, duration: 0.14, ease: 'sine.inOut' }, 2.54);
				tl.to('.buddy-group', { y: -11, scaleX: 0.96, scaleY: 1.05, duration: 0.3, ease: 'power2.out' }, 2.68);
				tl.to('.buddy-group', { y: 0, scaleX: 1, scaleY: 1, duration: 0.38, ease: 'sine.inOut' }, 2.98);

				tl.to('.buddy-dots', { opacity: 0, duration: 0.18, ease: 'power1.out' }, 2.64);
				tl.to('.buddy-smile', { opacity: 1, scale: 1, duration: 0.32, ease: 'power3.out' }, 2.68);

				// SVG voice waves )) beside right bracket
				tl.to(
					'.buddy-wave',
					{ opacity: 0.95, x: 4, scale: 1, duration: 0.38, stagger: 0.12, ease: 'power2.out' },
					2.72
				);
				tl.to(
					'.buddy-wave',
					{ opacity: 0, x: 11, duration: 0.42, stagger: 0.1, ease: 'sine.out' },
					3.16
				);

				// 3 concentric fluid acoustic ripples on Canvas + gentle harmonic pulse in horizon wave
				const rippleMax = Math.min(Math.max(width, height) * 0.44, 460);
				tl.to(wave, { calmPulse: 1, duration: 0.38, ease: 'sine.out' }, 2.68);
				tl.to(wave, { calmPulse: 0.25, duration: 0.65, ease: 'sine.inOut' }, 3.06);

				tl.fromTo(
					wave,
					{ r1: 42, r1Alpha: 0.85 },
					{ r1: rippleMax, r1Alpha: 0, duration: 0.95, ease: 'power2.out', immediateRender: false },
					2.7
				);
				tl.fromTo(
					wave,
					{ r2: 42, r2Alpha: 0.72 },
					{ r2: rippleMax * 0.88, r2Alpha: 0, duration: 0.92, ease: 'power2.out', immediateRender: false },
					2.86
				);
				tl.fromTo(
					wave,
					{ r3: 42, r3Alpha: 0.56 },
					{ r3: rippleMax * 0.74, r3Alpha: 0, duration: 0.88, ease: 'power2.out', immediateRender: false },
					3.02
				);

				// ==========================================================
				// ACT 4 (3.70 - 4.55s): Coastal Horizon Bloom -> Dissolve into Hero
				// ==========================================================
				tl.to(
					wave,
					{
						waveLift: 1,
						bloom: 1,
						waveAlpha: 0.25,
						duration: 0.82,
						ease: 'power2.inOut'
					},
					3.66
				);
				tl.to(
					'.buddy-svg',
					{
						y: -18,
						scale: 0.95,
						opacity: 0,
						duration: 0.52,
						ease: 'power2.inOut'
					},
					3.72
				);
				tl.call(() => notifyHero(), undefined, 3.96);
				tl.to(
					rootEl,
					{
						opacity: 0,
						duration: 0.68,
						ease: 'power2.inOut'
					},
					3.88
				);
			}, rootEl);
		})();

		return () => {
			alive = false;
			clearTimeout(safetyTimer);
			cancelAnimationFrame(rafId);
			window.removeEventListener('resize', resizeCanvas);
			window.removeEventListener('pointerdown', onInteract);
			window.removeEventListener('keydown', onInteract);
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
		<canvas class="preloader-canvas" bind:this={canvasEl}></canvas>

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

				<!-- Expressive glancing & blinking eyes -->
				<g class="buddy-dots">
					<circle class="eye-dot-l" cx="78" cy="48" r="4.6" fill="#93C5FD" />
					<circle class="eye-dot-r" cx="102" cy="48" r="4.6" fill="#93C5FD" />
				</g>

				<!-- Warm smiling eyes (^ ^): Care -->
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
		will-change: opacity;
		transform: translateZ(0);
	}

	:global(html.has-preloader) .preloader {
		display: grid;
	}

	.preloader-canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		display: block;
		pointer-events: none;
	}

	.buddy-svg {
		position: relative;
		z-index: 1;
		width: clamp(152px, 34vw, 194px);
		height: auto;
		margin-bottom: 2.25rem;
		overflow: visible;
		will-change: transform, opacity;
		transform: translateZ(0);
	}
</style>

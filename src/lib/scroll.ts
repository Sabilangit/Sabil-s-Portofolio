import type Lenis from 'lenis';

let activeLenis: Lenis | null = null;
let lockCount = 0;

export function pauseSmoothScroll() {
	lockCount += 1;
	activeLenis?.stop();
}

export function resumeSmoothScroll() {
	lockCount = Math.max(0, lockCount - 1);
	if (lockCount === 0) {
		activeLenis?.start();
	}
}

export type SmoothScrollOptions = {
	onScroll?: () => void;
	registerTicker?: (tick: (timeSec: number) => void) => () => void;
};

/**
 * Initializes Lenis smooth scrolling on desktop (fine-pointer) devices only,
 * while respecting prefers-reduced-motion and keeping mobile touch scroll native.
 */
export async function initSmoothScroll(options: SmoothScrollOptions = {}): Promise<() => void> {
	if (typeof window === 'undefined') return () => {};

	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const coarse = window.matchMedia('(pointer: coarse)').matches;
	if (reduced || coarse) return () => {};

	const { default: LenisCtor } = await import('lenis');

	const lenis = new LenisCtor({
		duration: 1.05,
		easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
		smoothWheel: true,
		wheelMultiplier: 0.95,
		touchMultiplier: 1.5
	});

	activeLenis = lenis;
	if (lockCount > 0) lenis.stop();

	if (options.onScroll) {
		lenis.on('scroll', options.onScroll);
	}

	let stopTicker: () => void;
	if (options.registerTicker) {
		stopTicker = options.registerTicker((timeSec) => {
			lenis.raf(timeSec * 1000);
		});
	} else {
		let rafId = 0;
		const frame = (time: number) => {
			lenis.raf(time);
			rafId = requestAnimationFrame(frame);
		};
		rafId = requestAnimationFrame(frame);
		stopTicker = () => cancelAnimationFrame(rafId);
	}

	const onAnchorClick = (event: MouseEvent) => {
		if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		const target = event.target as HTMLElement | null;
		const link = target?.closest<HTMLAnchorElement>('a[href^="#"]');
		if (!link) return;
		const hash = link.getAttribute('href');
		if (!hash || hash === '#') return;

		if (hash === '#top') {
			event.preventDefault();
			lenis.scrollTo(0, { duration: 1.05 });
			history.replaceState(null, '', '#top');
			return;
		}

		const dest = document.querySelector<HTMLElement>(hash);
		if (!dest) return;
		event.preventDefault();
		const scrollMargin = parseFloat(getComputedStyle(dest).scrollMarginTop);
		const offset = Number.isFinite(scrollMargin) && scrollMargin > 0 ? -scrollMargin : -20;
		lenis.scrollTo(dest, { offset, duration: 1.05 });
		history.replaceState(null, '', hash);
	};

	document.addEventListener('click', onAnchorClick);

	return () => {
		document.removeEventListener('click', onAnchorClick);
		stopTicker();
		lenis.destroy();
		if (activeLenis === lenis) {
			activeLenis = null;
		}
	};
}

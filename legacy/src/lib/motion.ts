/**
 * Motion tokens and capability gating.
 *
 * Every animation added to this project asks this module first:
 * - `tier()` says how much motion the device can carry.
 * - the easing/duration constants keep timing consistent across components.
 *
 * One rule: never start a JS animation loop outside the shared GSAP ticker.
 */
import { gsap } from 'gsap';

export type Tier = 'full' | 'lite' | 'min';

export const ease = {
	expoOut: 'expo.out',
	powerOut: 'power3.out',
	powerInOut: 'power2.inOut',
	springSoft: 'elastic.out(1, 0.55)',
	springSnap: 'back.out(2.2)'
} as const;

export const time = {
	instant: 0.12,
	quick: 0.18,
	base: 0.32,
	slow: 0.6,
	scene: 0.9,
	story: 1.4
} as const;

const reduced = () =>
	typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let cached: Tier | undefined;

function compute(): Tier {
	if (typeof window === 'undefined') return 'min';
	if (reduced()) return 'min';
	const coarse = window.matchMedia('(pointer: coarse)').matches;
	const cores = navigator.hardwareConcurrency ?? 8;
	const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
	// Safari has neither deviceMemory nor (update: slow): fall back to cores only.
	if (coarse && (cores <= 4 || (memory !== undefined && memory <= 4))) return 'min';
	if (cores <= 4 || (memory !== undefined && memory <= 2)) return 'lite';
	return 'full';
}

/** Device tier, cached for the session. Re-reads after a reduced-motion change. */
export function tier(): Tier {
	if (cached === undefined) {
		cached = compute();
		if (typeof window !== 'undefined') {
			window
				.matchMedia('(prefers-reduced-motion: reduce)')
				.addEventListener('change', () => (cached = compute()), { once: false });
		}
	}
	return cached;
}

export const atLeast = (level: Tier, needed: Tier) => {
	const order: Tier[] = ['min', 'lite', 'full'];
	return order.indexOf(level) >= order.indexOf(needed);
};

export const finePointer = () =>
	typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

export const reducedMotion = reduced;

/** Kill a tween/context when a component unmounts. */
export const kill = (target: gsap.TweenTarget | undefined) => {
	if (target) gsap.killTweensOf(target);
};

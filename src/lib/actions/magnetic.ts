/**
 * `use:magnetic` - the element leans toward the pointer, then springs back.
 *
 * Fine pointers only, and skipped entirely when motion is reduced.
 */
import { gsap } from 'gsap';
import { atLeast, finePointer, tier } from '#lib/motion';

type Options = { strength?: number };

export function magnetic(node: HTMLElement, options: Options = {}) {
	const strength = options.strength ?? 8;
	let active = false;

	const set = (x: number, y: number, duration: number, ease: string) =>
		gsap.to(node, { x, y, duration, ease, overwrite: 'auto' });

	const move = (event: PointerEvent) => {
		if (!active) return;
		const rect = node.getBoundingClientRect();
		const x = ((event.clientX - rect.left) / rect.width - 0.5) * strength * 2;
		const y = ((event.clientY - rect.top) / rect.height - 0.5) * strength;
		set(x, y, 0.45, 'power2.out');
	};
	const leave = () => {
		if (active) set(0, 0, 0.8, 'elastic.out(1, 0.4)');
	};

	function enable() {
		active = finePointer() && atLeast(tier(), 'lite');
		node.classList.toggle('can-magnet', active);
	}
	const media = window.matchMedia('(pointer: fine)');
	enable();
	media.addEventListener('change', enable);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerleave', leave);

	return {
		destroy() {
			media.removeEventListener('change', enable);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerleave', leave);
			gsap.killTweensOf(node);
			gsap.set(node, { x: 0, y: 0 });
			node.classList.remove('can-magnet');
		}
	};
}

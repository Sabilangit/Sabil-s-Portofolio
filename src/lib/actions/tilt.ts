/**
 * `use:tilt` - a subtle 3D tilt with a moving glare that follows the pointer.
 *
 * Only runs on fine pointers and when the device tier allows motion.
 * The element's own CSS transform is left alone: the tilt writes to
 * `--tilt-x` / `--tilt-y` custom properties and the CSS composes them.
 */
import { gsap } from 'gsap';
import { atLeast, finePointer, tier } from '#lib/motion';

type Options = { max?: number; glint?: boolean };

export function tilt(node: HTMLElement, options: Options = {}) {
	const max = options.max ?? 6;
	let active = false;

	const set = (x: number, y: number, duration: number, ease: string) => {
		gsap.to(node, {
			'--tilt-x': x.toFixed(2) + 'deg',
			'--tilt-y': y.toFixed(2) + 'deg',
			'--glint-x': (50 + x * 30).toFixed(1) + '%',
			'--glint-y': (50 + y * 30).toFixed(1) + '%',
			duration,
			ease,
			overwrite: 'auto'
		});
	};

	const move = (event: PointerEvent) => {
		if (!active) return;
		const rect = node.getBoundingClientRect();
		const px = (event.clientX - rect.left) / rect.width - 0.5;
		const py = (event.clientY - rect.top) / rect.height - 0.5;
		set(-py * max, px * max, 0.4, 'power2.out');
	};
	const enter = () => {
		if (!active) return;
		node.dataset.tilting = 'true';
	};
	const leave = () => {
		if (!active) return;
		delete node.dataset.tilting;
		set(0, 0, 0.7, 'elastic.out(1, 0.5)');
	};

	function enable() {
		active = finePointer() && atLeast(tier(), 'lite');
		node.classList.toggle('can-tilt', active);
	}

	const media = window.matchMedia('(pointer: fine)');
	enable();
	media.addEventListener('change', enable);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerenter', enter);
	node.addEventListener('pointerleave', leave);

	return {
		destroy() {
			media.removeEventListener('change', enable);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerenter', enter);
			node.removeEventListener('pointerleave', leave);
			gsap.killTweensOf(node);
			delete node.dataset.tilting;
			node.classList.remove('can-tilt');
		}
	};
}

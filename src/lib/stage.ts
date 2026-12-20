import { gsap } from 'gsap';
import { projectForHash } from './showcase';
import type { Lang } from './ui.svelte';
import type { createSculpture } from './webgl/sculpture';

const colors = ['#0b0e18', '#1635ce', '#ffb4ce', '#161a25'];
const aliases: Record<string, string> = {
	projects: 'musa',
	works: 'musa',
	work: 'musa',
	hero: 'top',
	philosophy: 'about'
};
const clamp = (v: number) => Math.max(0, Math.min(v, 1));
const format = (time: number) => '0:' + String(Math.floor(time)).padStart(2, '0');
export type Stage = ReturnType<typeof createStage>;

export function createStage(stopAudio: () => void) {
	const root = document.documentElement;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const mobile = matchMedia('(max-width:800px),(max-aspect-ratio:9/10)');
	const story = document.getElementById('story')!;
	const live = document.getElementById('live')!;
	const frame = story.querySelector<HTMLElement>('.frame')!;
	const scenes = Array.from(story.querySelectorAll('article'));
	const art = Array.from(document.querySelectorAll<HTMLElement>('.art'));
	const links = story.querySelectorAll('.rail nav a');
	const trace = document.querySelector<SVGPathElement>('.trace path')!;
	const scrub = story.querySelector<HTMLElement>('.scrub i')!;
	const time = document.getElementById('time')!;
	const total = document.getElementById('total')!;
	const chapter = story.querySelector('.chapter')!;
	const header = document.querySelector('header')!;
	const motion = { p: 0, beat: 0, score: 0, card: 0, entry: 0 };
	let sculpture: ReturnType<typeof createSculpture> | undefined;
	let audio: HTMLAudioElement | null = null;
	let bill = 0,
		selected = -1,
		active = -1,
		previous = -1;
	let language: Lang = 'id';
	let wide = false,
		disposed = false,
		loading = false;
	let raf = 0,
		settle: number | undefined;
	let host: HTMLElement | undefined;
	let x = 0,
		y = 0,
		mx = 0,
		my = 0;
	let focusTarget: HTMLElement | null = null;

	function paint() {
		if (!disposed && !raf) raf = requestAnimationFrame(render);
	}
	function bounce(key: 'entry' | 'score' | 'card', duration: number) {
		if (!sculpture || reduced.matches) return;
		gsap.fromTo(
			motion,
			{ [key]: 1 },
			{ [key]: 0, duration, ease: 'power2.out', overwrite: 'auto', onUpdate: paint }
		);
	}
	function render() {
		raf = 0;
		const ratio = audio?.duration ? audio.currentTime / audio.duration : 0;
		const elapsed = format(audio?.currentTime || 0);
		const duration = format(audio?.duration || 3);
		if (time.textContent !== elapsed) time.textContent = elapsed;
		if (total.textContent !== duration) total.textContent = duration;
		scrub.style.transform = 'scaleX(' + ratio + ')';
		if (audio && !audio.paused && !reduced.matches) paint();
		if (wide) {
			const i = Math.min(2, Math.floor(motion.p));
			const factor = clamp((motion.p - i - 0.28) / 0.44);
			frame.style.backgroundColor = gsap.utils.interpolate(colors[i], colors[i + 1], factor);
		}
		if (!sculpture) return;
		// A single canvas stays pinned on desktop. In the stacked layout it follows
		// the nearest visible illustration, leaving a poster behind.
		let target: HTMLElement | undefined;
		let idx = active;
		if (wide && story.getBoundingClientRect().bottom > 0) target = live;
		else {
			let nearest = Infinity;
			for (const [i, node] of art.entries()) {
				if (wide && i < 4) continue;
				const r = node.getBoundingClientRect();
				const distance = Math.abs(r.top + r.height / 2 - innerHeight / 2);
				if (distance < nearest && r.top < innerHeight && r.bottom > 0) {
					nearest = distance;
					idx = i;
					target = node;
				}
			}
		}
		if (!target) return;
		if (host !== target) {
			host?.classList.remove('ready');
			host = target;
			sculpture.attach(host);
			root.classList.toggle('rendering', host === live);
			host.classList.add('ready');
			if (host !== live) bounce('entry', 0.8);
		}
		x += (mx - x) * 0.16;
		y += (my - y) * 0.16;
		if (Math.abs(mx - x) + Math.abs(my - y) > 0.003) paint();
		const value = host === live ? motion.p : idx === 4 ? 4 - motion.entry : idx;
		sculpture.draw({
			value,
			idx,
			mobile: mobile.matches,
			entry: host === live ? 0 : motion.entry,
			x,
			y,
			beat: motion.beat,
			score: motion.score,
			card: motion.card,
			bill,
			selected,
			progress: audio ? ratio : -1,
			language
		});
	}

	function activate(index: number) {
		if (active === index) return;
		active = index;
		if (index !== 1) stopAudio();
		scenes.forEach((scene, i) => {
			scene.inert = i !== index;
		});
		links.forEach((a, i) => a.setAttribute('aria-current', String(index === i)));
		chapter.textContent = '0' + (index + 1);
		const parts = scenes[index].querySelectorAll('.txt,.demo,.credits,.actions');
		gsap.fromTo(
			parts,
			{ y: 20, opacity: 0.25 },
			{ y: 0, opacity: 1, stagger: 0.035, duration: 0.35, ease: 'power3.out', overwrite: true }
		);
		if (focusTarget === scenes[index]) {
			focusTarget.focus({ preventScroll: true });
			focusTarget = null;
		}
	}
	function sync() {
		const rect = trace.getBoundingClientRect();
		trace.style.strokeDashoffset = String(
			reduced.matches ? 0 : 1 - clamp((innerHeight - rect.top) / (innerHeight * 0.58))
		);
		if (wide) {
			const pos = Math.min(3, Math.max(0, scrollY / (story.offsetHeight / 4)));
			if (previous !== pos) {
				const idx = Math.round(pos);
				activate(idx);
				clearTimeout(settle);
				gsap.killTweensOf(motion, 'p');
				if (previous < 0 || Math.abs(pos - previous) > 1.2) motion.p = pos;
				else gsap.to(motion, { p: pos, duration: 0.21, ease: 'power2.out', onUpdate: paint });
				// Finish the shape if scrolling pauses between scenes. Never move the scrollbar.
				if (Math.abs(idx - pos) > 0.12)
					settle = window.setTimeout(() => {
						gsap.to(motion, {
							p: idx,
							duration: 0.32,
							overwrite: 'auto',
							onUpdate: paint,
							ease: 'power2.out'
						});
					}, 140);
				previous = pos;
			}
		}
		paint();
	}
	function fallback() {
		root.classList.remove('rendering');
		host?.classList.remove('ready');
		host = undefined;
		sculpture?.dispose();
		sculpture = undefined;
	}
	async function enhance() {
		if (loading || sculpture || reduced.matches) return;
		loading = true;
		try {
			// Test the actual context before requesting Three. Reuse it for the renderer.
			const canvas = document.createElement('canvas');
			const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
			if (!context) return;
			const { createSculpture } = await import('./webgl/sculpture');
			if (!disposed && !reduced.matches) {
				sculpture = createSculpture(canvas, context, paint, fallback);
				paint();
			}
		} catch {
			// Keep the accessible HTML controls and still images on unsupported devices.
			fallback();
		} finally {
			loading = false;
		}
	}
	function layout() {
		const next = !mobile.matches && innerHeight >= 690 && !reduced.matches;
		if (wide !== next) {
			wide = next;
			root.classList.toggle('wide', wide);
			clearTimeout(settle);
			gsap.killTweensOf(motion);
			active = -1;
			previous = -1;
			if (!wide) {
				scenes.forEach((s) => (s.inert = false));
				const parts = story.querySelectorAll('.txt,.demo,.credits,.actions');
				gsap.killTweensOf(parts);
				gsap.set(parts, { clearProps: 'transform,opacity' });
				frame.style.removeProperty('background-color');
			}
		}
		sync();
	}
	function preferences() {
		layout();
		if (reduced.matches) fallback();
		else void enhance();
	}
	function move(e: PointerEvent) {
		if (
			!sculpture ||
			e.pointerType === 'touch' ||
			(host === live && active === 2) ||
			host === art[2] ||
			document.querySelector('dialog[open]')
		)
			return;
		mx = e.clientX / innerWidth - 0.5;
		my = e.clientY / innerHeight - 0.5;
		paint();
	}
	function reset() {
		mx = my = 0;
		paint();
	}
	function navigate(hash: string, animate: boolean) {
		const key = hash.slice(1) || 'top';
		const id = projectForHash(hash)?.showcase.scene ?? aliases[key] ?? key;
		const el = document.getElementById(id);
		if (!el) return;
		const i = scenes.indexOf(el);
		const top =
			wide && i >= 0
				? (i * story.offsetHeight) / 4
				: el.getBoundingClientRect().top + scrollY - header.offsetHeight;
		const smooth = animate && !reduced.matches && Math.abs(top - scrollY) < innerHeight * 1.6;
		focusTarget = null;
		if (animate || (document.activeElement && document.activeElement !== document.body)) {
			if (el.inert) focusTarget = el;
			else el.focus({ preventScroll: true });
		}
		window.scrollTo({ top, behavior: smooth ? 'smooth' : 'instant' });
		if (!smooth) sync();
	}

	trace.style.strokeDasharray = '1';
	preferences();
	const events = new AbortController();
	const { signal } = events;
	window.addEventListener('scroll', sync, { passive: true, signal });
	window.addEventListener('resize', layout, { signal });
	window.addEventListener('pointermove', move, { passive: true, signal });
	root.addEventListener('pointerleave', reset, { signal });
	reduced.addEventListener('change', preferences, { signal });
	return {
		navigate,
		language(next: Lang) {
			language = next;
			paint();
		},
		pulse() {
			if (sculpture)
				gsap.fromTo(
					motion,
					{ beat: 0 },
					{ beat: 1, duration: 1.05, ease: 'power1.inOut', overwrite: 'auto', onUpdate: paint }
				);
		},
		changeScore() {
			bounce('score', 0.65);
		},
		selectCard(i: number) {
			selected = i;
			bounce('card', 0.46);
			paint();
		},
		playback(i: number, clip: HTMLAudioElement | null) {
			bill = i;
			audio = clip;
			if (clip) {
				clip.onplaying = paint;
				clip.ontimeupdate = paint;
			}
			paint();
		},
		destroy() {
			disposed = true;
			events.abort();
			clearTimeout(settle);
			cancelAnimationFrame(raf);
			gsap.killTweensOf(motion);
			gsap.killTweensOf(story.querySelectorAll('.txt,.demo,.credits,.actions'));
			fallback();
			root.classList.remove('wide');
		}
	};
}

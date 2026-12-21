import { gsap } from 'gsap';
import { projectForHash } from './showcase';
import type { Choices } from './signature';
import { projects } from './data';
import type { Lang } from './ui.svelte';
import type { createSculpture } from './webgl/sculpture';

const colors = ['#0b0e18', '#1635ce', '#ffb4ce', '#161a25'];
const accents = ['#92aeff', '#92aeff', '#ffa8c6', '#7fd8e0'];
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

export function createStage(stopAudio: () => void, choices: Choices) {
	const root = document.documentElement;
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	const story = document.getElementById('story')!;
	const live = document.getElementById('live')!;
	const frame = story.querySelector<HTMLElement>('.frame')!;
	const scenes = Array.from(story.querySelectorAll('article'));
	const art = Array.from(document.querySelectorAll<HTMLElement>('.art'));
	const ring = art[4].querySelector<HTMLElement>('.ring')!;
	const links = story.querySelectorAll('.rail nav a');
	const trace = document.querySelector<SVGSVGElement>('.trace')!;
	const signaturePaths = trace.querySelectorAll('path');
	const scrub = story.querySelector<HTMLElement>('.scrub i')!;
	const time = document.getElementById('time')!;
	const total = document.getElementById('total')!;
	const chapter = story.querySelector('.chapter')!;
	const header = document.querySelector('header')!;
	const motion = { intro: 1, beat: 0, score: 0, card: 0, flash: 0 };
	let introPlayed = false;
	// An oversized chapter consumes its overflow distance before the next morph.
	const stops = scenes.map(() => ({ start: 0, overflow: 0, top: 0, height: 0 }));
	let step = 0;
	let position = 0;
	let lastScroll = 0;
	let pinned = false;
	let sculpture: ReturnType<typeof createSculpture> | undefined;
	let audio: HTMLAudioElement | null = null;
	let active = -1;
	let language: Lang = 'id';
	let disposed = false,
		loading = false;
	let raf = 0;
	let host: HTMLElement | undefined;
	let x = 0,
		y = 0,
		mx = 0,
		my = 0;
	let focusTarget: HTMLElement | null = null;
	let velocity = 0;
	let lastHeading: HTMLElement | null = null;
	let idle = 0;

/**
 * Frame tint and accent for the current theme. Only the story frame and small
 * accents are graded; the page background and text colours stay with the theme,
 * so contrast and the theme toggle keep working.
 */
function palette() {
	const dark = document.documentElement.dataset.theme === 'dark';
	const pick = (i: number) => {
		const p = projects[i - 1]?.showcase.palette;
		return {
			frame: p ? p[dark ? 'dark' : 'light'].frame : colors[i],
			accent: p ? p[dark ? 'dark' : 'light'].accent : accents[i]
		};
	};
	return pick;
}

	function paint() {
		if (!disposed && !raf) raf = requestAnimationFrame(render);
	}
	function assemble(replay = false) {
		if (!sculpture || reduced.matches) return;
		gsap.killTweensOf(motion, 'intro');
		// Rewind through the recording on replay. Scrolling always takes precedence.
		if (replay) {
			gsap.to(motion, {
				intro: 0,
				duration: 0.64,
				ease: 'power2.inOut',
				onUpdate: paint,
				onComplete: () => assemble()
			});
		} else {
			gsap.fromTo(motion, { intro: 0 }, { intro: 1, duration: 1.38, ease: 'none', onUpdate: paint });
		}
	}
	function bounce(key: 'score' | 'card', duration: number) {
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
		if (!pinned) return;
		const i = Math.min(2, Math.floor(position));
		const fraction = position - i;
		const mix = clamp((fraction - 0.28) / 0.44);
		const tone = palette();
		const tintA = tone(i),
			tintB = tone(i + 1);
		frame.style.backgroundColor = gsap.utils.interpolate(tintA.frame, tintB.frame, mix);
		frame.style.setProperty('--accent', gsap.utils.interpolate(tintA.accent, tintB.accent, mix));
		// Title skew follows scroll velocity, then settles back to upright.
		const skew = Math.max(-4, Math.min(4, velocity * 0.06));
		velocity *= 0.82;
		const heading = scenes[Math.round(position)]?.querySelector('h2');
		if (heading !== lastHeading) {
			if (lastHeading) lastHeading.style.transform = '';
			lastHeading = heading;
		}
		if (heading) heading.style.transform = Math.abs(skew) > 0.05 ? `skewY(${skew.toFixed(2)}deg)` : '';

		if (!sculpture) return;
		const frameBox = frame.getBoundingClientRect();
		const contactBox = ring.getBoundingClientRect();
		const headerBottom = header.getBoundingClientRect().bottom;
		const inStory = frameBox.bottom > headerBottom;
		if (!inStory && contactBox.top >= innerHeight) return;
		const target = inStory ? live : ring;
		if (host !== target) {
			host?.classList.remove('ready');
			host = target;
			sculpture.attach(host);
			root.classList.toggle('rendering', host === live);
			host.classList.add('ready');
		}
		// The canvas stays the same size. Only its camera viewport follows the
		// space between the heading and controls as each chapter takes over.
		const progress = mix * mix * (3 - 2 * mix);
		const lerp = (a: number, b: number) => a + (b - a) * progress;
		const from = stops[i],
			to = stops[i + 1];
		const viewTop = lerp(from.top - pan(i), to.top - pan(i + 1));
		const viewHeight = lerp(from.height, to.height);
		const exit = clamp((headerBottom - frameBox.top) / (frameBox.height * 0.44));
		const arrival = clamp((innerHeight - contactBox.top) / Math.max(1, contactBox.height * 0.85));
		if (!inStory) ring.style.setProperty('--arrival', String(clamp((arrival - 0.63) / 0.37)));
		x += (mx - x) * 0.16;
		y += (my - y) * 0.16;
		if (Math.abs(mx - x) + Math.abs(my - y) > 0.003) paint();
		sculpture.draw({
			value: inStory ? position : 4,
			idx: inStory ? active : 4,
			viewTop: inStory ? viewTop : 0,
			viewHeight: inStory ? viewHeight : contactBox.height,
			fold: inStory ? exit : 1 - arrival,
			x,
			y,
			intro: motion.intro + (1 - motion.intro) * clamp(position / 0.13),
			flash: motion.flash,
			beat: motion.beat,
			score: motion.score,
			card: motion.card,
			bill: choices.bill,
			selected: choices.card,
			person: choices.person,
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
		if (focusTarget === scenes[index]) {
			focusTarget.focus({ preventScroll: true });
			focusTarget = null;
		}
	}
	function pan(i: number) {
		const stop = stops[i];
		return Math.min(stop.overflow, Math.max(0, scrollY - stop.start));
	}

	function sync() {
		const rect = trace.getBoundingClientRect();
		const progress = reduced.matches
			? 1
			: clamp((innerHeight - rect.top) / Math.min(innerHeight * 0.36, rect.height * 0.88));
		signaturePaths[0].style.strokeDashoffset = String(1 - clamp(progress / 0.78));
		signaturePaths[1].style.strokeDashoffset = String(1 - clamp((progress - 0.74) / 0.26));
		if (pinned) {
			// Use one reversible timeline for the content, palette and geometry.
			// A pause in the middle of a transition must keep the very same pose.
			velocity = scrollY - lastScroll;
			lastScroll = scrollY;
			if (lastScroll >= step * 0.13 && motion.intro < 1) {
				gsap.killTweensOf(motion, 'intro');
				motion.intro = 1;
			}
			position = 0;
			for (let i = 0; i < stops.length - 1; i++) {
				const stop = stops[i];
				position += clamp((lastScroll - stop.start - stop.overflow) / step);
			}
			const index = Math.round(position);
			activate(index);
			const distance = position - index;
			const reveal = clamp((Math.abs(distance) - 0.34) / 0.16);
			scenes[index].style.transform = `translateY(${-pan(index)}px)`;
			scenes[index].style.setProperty('--shift', `${-Math.sign(distance) * reveal * 18}px`);
			scenes[index].style.setProperty('--reveal', String(reveal));
			scenes[index].classList.toggle('revealing', reveal > 0.001);
			scenes[index].style.opacity = String(1 - reveal * 0.72);
			// Mask and skew are motion cues: once scrolling settles, drop them so
			// a reader who stops mid-transition still gets crisp, upright text.
			clearTimeout(idle);
			idle = window.setTimeout(() => {
				for (const scene of scenes) scene.classList.remove('revealing');
				if (lastHeading) lastHeading.style.transform = '';
				velocity = 0;
				lastHeading = null;
			}, 140);
		}
		paint();
	}
	function measure() {
		if (!pinned) return;
		// Preserve the chapter on rotation, even if the new viewport is much shorter.
		const previousStep = step;
		const last = stops[stops.length - 1];
		const inStory = active >= 0 && lastScroll <= last.start + last.overflow;
		const index = Math.floor(position);
		const previous = stops[index];
		const read = clamp((lastScroll - previous.start) / Math.max(1, previous.overflow));
		let extra = 0;
		for (const [i, scene] of scenes.entries()) {
			const stop = stops[i];
			stop.overflow = Math.max(0, scene.offsetHeight - frame.clientHeight);
			stop.top = art[i].offsetTop;
			stop.height = art[i].clientHeight - parseFloat(getComputedStyle(art[i]).paddingBottom);
			extra += stop.overflow;
		}
		story.style.setProperty('--overflow', extra + 'px');
		step = (story.offsetHeight - extra) / stops.length;
		let start = 0;
		for (const stop of stops) {
			stop.start = start;
			start += stop.overflow + step;
		}
		if (inStory && previousStep !== step) {
			const stop = stops[index];
			const top = stop.start + read * stop.overflow + (position - index) * step;
			window.scrollTo({ top, behavior: 'instant' });
		}
		sync();
	}
	function revealFocus(event: FocusEvent) {
		const target = event.target;
		if (
			!pinned ||
			!(target instanceof HTMLElement) ||
			!target.matches(':focus-visible') ||
			!stops[active]?.overflow
		)
			return;
		const bounds = frame.getBoundingClientRect();
		const control = target.getBoundingClientRect();
		const offset =
			Math.max(0, control.bottom - bounds.bottom + 6) + Math.min(0, control.top - bounds.top - 6);
		if (offset) window.scrollBy({ top: offset, behavior: 'instant' });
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
				if (!introPlayed && scrollY === 0 && !location.hash) assemble();
				introPlayed = true;
				paint();
			}
		} catch {
			// Keep the accessible HTML controls and still images on unsupported devices.
			fallback();
		} finally {
			loading = false;
		}
	}
	function preferences() {
		pinned = !reduced.matches;
		root.classList.toggle('pinned', pinned);
		if (pinned) {
			measure();
			void enhance();
		} else {
			gsap.killTweensOf(motion);
			motion.intro = 1;
			motion.flash = motion.card = motion.beat = motion.score = 0;
			for (const scene of scenes) {
				scene.inert = false;
				scene.style.removeProperty('transform');
				scene.style.removeProperty('--shift');
				scene.style.removeProperty('--reveal');
				scene.classList.remove('revealing');
				scene.style.removeProperty('opacity');
			}
			active = -1;
			frame.style.removeProperty('background-color');
			story.style.removeProperty('--overflow');
			fallback();
			sync();
		}
	}
	function move(e: PointerEvent) {
		if (
			!sculpture ||
			e.pointerType === 'touch' ||
			(host === live && active === 2) ||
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
			pinned && i >= 0
				? stops[i].start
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

	preferences();
	const events = new AbortController();
	const { signal } = events;
	window.addEventListener('scroll', sync, { passive: true, signal });
	frame.addEventListener('focusin', revealFocus, { signal });
	const sizes = new ResizeObserver(measure);
	for (const node of [frame, ...scenes, ...art]) sizes.observe(node);
	window.addEventListener('resize', measure, { signal });
	window.addEventListener('pointermove', move, { passive: true, signal });
	root.addEventListener('pointerleave', reset, { signal });
	reduced.addEventListener('change', preferences, { signal });
	// The palette is read per frame, so a theme switch only needs a repaint.
	new MutationObserver(() => paint()).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ['data-theme']
	});
	return {
		navigate,
		language(next: Lang) {
			language = next;
			paint();
		},
		pulse() {
			if (position === 0) {
				assemble(true);
				return;
			}
			if (sculpture)
				gsap.fromTo(
					motion,
					{ beat: 0 },
					{ beat: 1, duration: 1.05, ease: 'power1.inOut', overwrite: 'auto', onUpdate: paint }
				);
		},
		copied() {
			if (reduced.matches) return;
			if (!sculpture) {
				ring
					.querySelectorAll('rect')
					.forEach((slice, i) =>
						slice.animate([{ fill: '#fff' }, { fill: slice.getAttribute('fill')! }], {
							delay: i * 12,
							duration: 230
						})
					);
				return;
			}

			gsap.fromTo(
				motion,
				{ flash: 0 },
				{ flash: 1, duration: 0.96, ease: 'power1.inOut', overwrite: 'auto', onUpdate: paint }
			);
		},
		changeScore(i: number) {
			choices.person = i;
			bounce('score', 0.65);
		},
		selectCard(i: number) {
			choices.card = i;
			bounce('card', 0.46);
			paint();
		},
		playback(i: number, clip: HTMLAudioElement | null) {
			choices.bill = i;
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
			sizes.disconnect();
			cancelAnimationFrame(raf);
			gsap.killTweensOf(motion);

			fallback();
			root.classList.remove('pinned');
		}
	};
}

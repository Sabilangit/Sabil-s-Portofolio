/**
 * Lightweight, zero-CLS typewriter word cycler with full prefers-reduced-motion support.
 * Starts immediately on the first full word so SSR and initial paint never flash empty.
 */
export function createWordCycler(getWords: () => readonly string[]) {
	let text = $state<string | null>(null);
	let wordIndex = 0;

	$effect(() => {
		const words = getWords();
		if (!words.length) {
			text = '';
			return;
		}

		wordIndex = 0;
		text = words[0];

		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		let charIndex = words[0].length;
		let deleting = true;
		let timer: ReturnType<typeof setTimeout> | undefined;

		const step = () => {
			const current = words[wordIndex];

			if (deleting) {
				if (charIndex > 0) {
					charIndex -= 1;
					text = current.slice(0, charIndex);
					timer = setTimeout(step, 44);
				} else {
					deleting = false;
					wordIndex = (wordIndex + 1) % words.length;
					timer = setTimeout(step, 240);
				}
			} else {
				const target = words[wordIndex];
				if (charIndex < target.length) {
					charIndex += 1;
					text = target.slice(0, charIndex);
					timer = setTimeout(step, 74);
				} else {
					deleting = true;
					timer = setTimeout(step, 2300);
				}
			}
		};

		timer = setTimeout(step, 2100);

		return () => {
			if (timer !== undefined) clearTimeout(timer);
		};
	});

	return {
		get text() {
			return text ?? getWords()[0] ?? '';
		}
	};
}

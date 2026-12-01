let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctor =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctor) return null;
		try {
			audioCtx = new Ctor();
		} catch {
			return null;
		}
	}
	return audioCtx;
}

/**
 * Quietly attempts to unlock the AudioContext (safe against browser autoplay policies).
 */
export function unlockAudio(): boolean {
	const ctx = getContext();
	if (!ctx) return false;
	if (ctx.state === 'suspended') {
		ctx.resume().catch(() => {});
	}
	return ctx.state === 'running';
}

/**
 * Act 2: Soft tactile marimba-like click when < > aligns into structure.
 */
export function playSnapSound() {
	const ctx = getContext();
	if (!ctx || ctx.state !== 'running') return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = 'sine';
	osc.frequency.setValueAtTime(360, now);
	osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.07); // C5

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.055, now + 0.014);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.14);
}

/**
 * Act 3: Warm glassy 3-note coastal chord when < ^ ^ > smiles and emits ripples.
 */
export function playVoiceChime() {
	const ctx = getContext();
	if (!ctx || ctx.state !== 'running') return;

	const now = ctx.currentTime;
	const notes = [
		{ freq: 523.25, delay: 0.0, peak: 0.042, dur: 0.42 }, // C5
		{ freq: 783.99, delay: 0.085, peak: 0.048, dur: 0.52 }, // G5
		{ freq: 987.77, delay: 0.17, peak: 0.04, dur: 0.65 } // B5 (open major-7th shimmer)
	];

	for (const n of notes) {
		const start = now + n.delay;
		const osc = ctx.createOscillator();
		const overtone = ctx.createOscillator();
		const gain = ctx.createGain();
		const overGain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(n.freq, start);

		overtone.type = 'triangle';
		overtone.frequency.setValueAtTime(n.freq * 2, start);

		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(n.peak, start + 0.022);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

		overGain.gain.setValueAtTime(0.0001, start);
		overGain.gain.exponentialRampToValueAtTime(n.peak * 0.18, start + 0.018);
		overGain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.6);

		osc.connect(gain);
		overtone.connect(overGain);
		overGain.connect(gain);
		gain.connect(ctx.destination);

		osc.start(start);
		overtone.start(start);
		osc.stop(start + n.dur + 0.03);
		overtone.stop(start + n.dur + 0.03);
	}
}

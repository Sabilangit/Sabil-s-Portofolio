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
 * Beat 2: Soft tactile snap when < > brackets align into clarity.
 */
export function playSnapSound() {
	const ctx = getContext();
	if (!ctx || ctx.state !== 'running') return;

	const now = ctx.currentTime;
	const osc = ctx.createOscillator();
	const gain = ctx.createGain();

	osc.type = 'sine';
	osc.frequency.setValueAtTime(340, now);
	osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.065); // soft lift to C5

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.065, now + 0.012);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.095);

	osc.connect(gain);
	gain.connect(ctx.destination);
	osc.start(now);
	osc.stop(now + 0.11);
}

/**
 * Beat 3: Warm two-note coastal bell chime when < ^ ^ > smiles and emits voice waves.
 */
export function playVoiceChime() {
	const ctx = getContext();
	if (!ctx || ctx.state !== 'running') return;

	const now = ctx.currentTime;
	const notes = [
		{ freq: 659.25, delay: 0, peak: 0.055, dur: 0.28 }, // E5
		{ freq: 987.77, delay: 0.075, peak: 0.05, dur: 0.36 } // B5 (open fifth — calm & airy)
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
		gain.gain.exponentialRampToValueAtTime(n.peak, start + 0.016);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

		overGain.gain.setValueAtTime(0.0001, start);
		overGain.gain.exponentialRampToValueAtTime(n.peak * 0.2, start + 0.012);
		overGain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.65);

		osc.connect(gain);
		overtone.connect(overGain);
		overGain.connect(gain);
		gain.connect(ctx.destination);

		osc.start(start);
		overtone.start(start);
		osc.stop(start + n.dur + 0.02);
		overtone.stop(start + n.dur + 0.02);
	}
}

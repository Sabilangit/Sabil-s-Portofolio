let audioCtx: AudioContext | null = null;
let masterOut: AudioNode | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;
const stateListeners = new Set<(running: boolean) => void>();

function notifyState() {
	const running = audioCtx?.state === 'running';
	for (const fn of stateListeners) {
		try {
			fn(running);
		} catch {}
	}
}

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') return null;
	if (!audioCtx) {
		const Ctor =
			window.AudioContext ||
			(window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
		if (!Ctor) return null;
		try {
			audioCtx = new Ctor();
			audioCtx.onstatechange = () => notifyState();

			// Warm master chain with gentle limiter so cues stay clearly audible and never clip
			const masterGain = audioCtx.createGain();
			masterGain.gain.value = 0.88;

			const compressor = audioCtx.createDynamicsCompressor();
			compressor.threshold.setValueAtTime(-12, audioCtx.currentTime);
			compressor.knee.setValueAtTime(18, audioCtx.currentTime);
			compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
			compressor.attack.setValueAtTime(0.004, audioCtx.currentTime);
			compressor.release.setValueAtTime(0.16, audioCtx.currentTime);

			masterGain.connect(compressor);
			compressor.connect(audioCtx.destination);
			masterOut = masterGain;
		} catch {
			return null;
		}
	}
	return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
	if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
		return cachedNoiseBuffer;
	}
	const length = Math.floor(ctx.sampleRate * 1.2);
	const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
	const data = buffer.getChannelData(0);
	let last = 0;
	for (let i = 0; i < length; i++) {
		const white = Math.random() * 2 - 1;
		// Subtle warm smoothing for organic paper/air texture
		last = last * 0.28 + white * 0.72;
		data[i] = last;
	}
	cachedNoiseBuffer = buffer;
	return buffer;
}

export function isAudioRunning(): boolean {
	return audioCtx?.state === 'running';
}

export function subscribeAudioState(fn: (running: boolean) => void): () => void {
	stateListeners.add(fn);
	fn(isAudioRunning());
	return () => {
		stateListeners.delete(fn);
	};
}

/**
 * Attempts to initialize and resume the AudioContext.
 * Must be called inside a user gesture if browser autoplay policy suspends audio.
 */
export async function unlockAudio(): Promise<boolean> {
	const ctx = getContext();
	if (!ctx) return false;
	if (ctx.state === 'suspended') {
		try {
			await ctx.resume();
		} catch {
			return false;
		}
	}
	notifyState();
	return ctx.state === 'running';
}

function getReadyAudio(): { ctx: AudioContext; out: AudioNode } | null {
	const ctx = getContext();
	if (!ctx || !masterOut) return null;
	if (ctx.state !== 'running') {
		// Opportunistically try resuming in case permission was granted
		ctx.resume().then(notifyState).catch(() => {});
		return null;
	}
	return { ctx, out: masterOut };
}

/**
 * Subtle tactile confirmation chime when user taps mid-intro to unlock sound.
 */
export function playUnlockPing() {
	const ready = getReadyAudio();
	if (!ready) return;
	const { ctx, out } = ready;
	const now = ctx.currentTime;

	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(880, now); // A5
	osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.08); // D6

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.15, now + 0.012);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);

	osc.connect(gain);
	gain.connect(out);
	osc.start(now);
	osc.stop(now + 0.24);
}

/**
 * Act 1: Soft architectural pen/paper brush + quiet D4 resonance as the geometric square draws.
 */
export function playDrawWhisper() {
	const ready = getReadyAudio();
	if (!ready) return;
	const { ctx, out } = ready;
	const now = ctx.currentTime;

	// Airy sketch brush
	const noise = ctx.createBufferSource();
	noise.buffer = getNoiseBuffer(ctx);

	const filter = ctx.createBiquadFilter();
	filter.type = 'bandpass';
	filter.frequency.setValueAtTime(1600, now);
	filter.frequency.exponentialRampToValueAtTime(2700, now + 0.45);
	filter.Q.value = 1.8;

	const nGain = ctx.createGain();
	nGain.gain.setValueAtTime(0.0001, now);
	nGain.gain.exponentialRampToValueAtTime(0.085, now + 0.08);
	nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

	noise.connect(filter);
	filter.connect(nGain);
	nGain.connect(out);
	noise.start(now);
	noise.stop(now + 0.56);

	// Warm grounding D4 harmonic
	const osc = ctx.createOscillator();
	const oGain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(293.66, now); // D4

	oGain.gain.setValueAtTime(0.0001, now);
	oGain.gain.exponentialRampToValueAtTime(0.11, now + 0.06);
	oGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

	osc.connect(oGain);
	oGain.connect(out);
	osc.start(now);
	osc.stop(now + 0.58);
}

/**
 * Act 2: Crisp origami washi-paper crease foley layered with an ascending D-major harmonic tap.
 */
export function playPaperFold(step: 1 | 2 | 3) {
	const ready = getReadyAudio();
	if (!ready) return;
	const { ctx, out } = ready;
	const now = ctx.currentTime;

	const toneFreq = step === 1 ? 587.33 : step === 2 ? 739.99 : 880.0; // D5 -> F#5 -> A5
	const creaseFreq = step === 1 ? 2350 : step === 2 ? 2900 : 3450;

	// 1. Crisp paper-fold foley burst
	const noise = ctx.createBufferSource();
	noise.buffer = getNoiseBuffer(ctx);

	const hp = ctx.createBiquadFilter();
	hp.type = 'highpass';
	hp.frequency.setValueAtTime(1100, now);

	const bp = ctx.createBiquadFilter();
	bp.type = 'bandpass';
	bp.frequency.setValueAtTime(creaseFreq, now);
	bp.frequency.exponentialRampToValueAtTime(creaseFreq * 0.72, now + 0.075);
	bp.Q.value = 1.6;

	const nGain = ctx.createGain();
	nGain.gain.setValueAtTime(0.0001, now);
	nGain.gain.exponentialRampToValueAtTime(0.22, now + 0.009);
	nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.088);

	noise.connect(hp);
	hp.connect(bp);
	bp.connect(nGain);
	nGain.connect(out);
	noise.start(now);
	noise.stop(now + 0.1);

	// 2. Warm tactile kalimba-like harmonic tone
	const osc = ctx.createOscillator();
	const over = ctx.createOscillator();
	const gain = ctx.createGain();
	const overGain = ctx.createGain();

	osc.type = 'sine';
	osc.frequency.setValueAtTime(toneFreq * 0.985, now);
	osc.frequency.exponentialRampToValueAtTime(toneFreq, now + 0.025);

	over.type = 'triangle';
	over.frequency.setValueAtTime(toneFreq * 2, now);

	const dur = step === 3 ? 0.48 : 0.3;
	const peak = step === 3 ? 0.24 : 0.2;

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

	overGain.gain.setValueAtTime(0.0001, now);
	overGain.gain.exponentialRampToValueAtTime(peak * 0.24, now + 0.01);
	overGain.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.52);

	osc.connect(gain);
	over.connect(overGain);
	overGain.connect(gain);
	gain.connect(out);

	osc.start(now);
	over.start(now);
	osc.stop(now + dur + 0.03);
	over.stop(now + dur + 0.03);
}

/**
 * Act 3: Soft airy wingbeat breeze + luminous D-major-9 coastal glass chord as the crane glides.
 */
export function playFlightChord() {
	const ready = getReadyAudio();
	if (!ready) return;
	const { ctx, out } = ready;
	const now = ctx.currentTime;

	// Gentle wingbeat breeze
	const noise = ctx.createBufferSource();
	noise.buffer = getNoiseBuffer(ctx);

	const bp = ctx.createBiquadFilter();
	bp.type = 'bandpass';
	bp.frequency.setValueAtTime(480, now);
	bp.frequency.exponentialRampToValueAtTime(1180, now + 0.16);
	bp.frequency.exponentialRampToValueAtTime(420, now + 0.44);
	bp.Q.value = 1.15;

	const nGain = ctx.createGain();
	nGain.gain.setValueAtTime(0.0001, now);
	nGain.gain.exponentialRampToValueAtTime(0.14, now + 0.12);
	nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

	noise.connect(bp);
	bp.connect(nGain);
	nGain.connect(out);
	noise.start(now);
	noise.stop(now + 0.52);

	// Luminous D major 9 chord (D5, A5, C#6, E6)
	const notes = [
		{ freq: 587.33, delay: 0.0, peak: 0.17, dur: 0.95 }, // D5
		{ freq: 880.0, delay: 0.06, peak: 0.16, dur: 1.05 }, // A5
		{ freq: 1108.73, delay: 0.125, peak: 0.13, dur: 1.15 }, // C#6
		{ freq: 1318.51, delay: 0.19, peak: 0.11, dur: 1.25 } // E6
	];

	for (const n of notes) {
		const start = now + n.delay;
		const osc = ctx.createOscillator();
		const shimmer = ctx.createOscillator();
		const gain = ctx.createGain();
		const sGain = ctx.createGain();

		osc.type = 'sine';
		osc.frequency.setValueAtTime(n.freq, start);

		shimmer.type = 'triangle';
		shimmer.frequency.setValueAtTime(n.freq * 2, start);

		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(n.peak, start + 0.024);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur);

		sGain.gain.setValueAtTime(0.0001, start);
		sGain.gain.exponentialRampToValueAtTime(n.peak * 0.16, start + 0.02);
		sGain.gain.exponentialRampToValueAtTime(0.0001, start + n.dur * 0.55);

		osc.connect(gain);
		shimmer.connect(sGain);
		sGain.connect(gain);
		gain.connect(out);

		osc.start(start);
		shimmer.start(start);
		osc.stop(start + n.dur + 0.04);
		shimmer.stop(start + n.dur + 0.04);
	}
}

/**
 * Act 4: Soft rising horizon air-sweep + D6 harmonic resolve as the curtain lifts into the Hero.
 */
export function playCurtainLift() {
	const ready = getReadyAudio();
	if (!ready) return;
	const { ctx, out } = ready;
	const now = ctx.currentTime;

	const noise = ctx.createBufferSource();
	noise.buffer = getNoiseBuffer(ctx);

	const bp = ctx.createBiquadFilter();
	bp.type = 'bandpass';
	bp.frequency.setValueAtTime(420, now);
	bp.frequency.exponentialRampToValueAtTime(1750, now + 0.42);
	bp.Q.value = 1.0;

	const nGain = ctx.createGain();
	nGain.gain.setValueAtTime(0.0001, now);
	nGain.gain.exponentialRampToValueAtTime(0.11, now + 0.14);
	nGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

	noise.connect(bp);
	bp.connect(nGain);
	nGain.connect(out);
	noise.start(now);
	noise.stop(now + 0.54);

	const osc = ctx.createOscillator();
	const gain = ctx.createGain();
	osc.type = 'sine';
	osc.frequency.setValueAtTime(739.99, now); // F#5
	osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.36); // D6

	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.12, now + 0.08);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

	osc.connect(gain);
	gain.connect(out);
	osc.start(now);
	osc.stop(now + 0.58);
}

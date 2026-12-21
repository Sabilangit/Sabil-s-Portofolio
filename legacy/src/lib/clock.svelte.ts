/**
 * Shared live Banjarbaru (WITA / UTC+8) clock with visibility-aware ref-counted timer.
 */
export const clock = $state<{
	wita: string;
	hours: number | null;
	minutes: number | null;
	seconds: number | null;
}>({
	wita: '',
	hours: null,
	minutes: null,
	seconds: null
});

let subscribers = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let formatter: Intl.DateTimeFormat | undefined;

function pad2(n: number): string {
	return String(n).padStart(2, '0');
}

function update() {
	if (!formatter) {
		formatter = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Makassar',
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
			hour12: false
		});
	}

	const parts = formatter.formatToParts(new Date());
	let h = 0;
	let m = 0;
	let s = 0;
	for (const part of parts) {
		if (part.type === 'hour') h = Number(part.value) % 24;
		else if (part.type === 'minute') m = Number(part.value) % 60;
		else if (part.type === 'second') s = Number(part.value) % 60;
	}

	clock.hours = h;
	clock.minutes = m;
	clock.seconds = s;
	clock.wita = `${pad2(h)}:${pad2(m)}`;
}

function startTicker() {
	if (timer !== undefined) return;
	timer = setInterval(update, 1_000);
}

function stopTicker() {
	if (timer === undefined) return;
	clearInterval(timer);
	timer = undefined;
}

function handleVisibilityChange() {
	if (typeof document === 'undefined' || subscribers === 0) return;
	if (document.visibilityState === 'visible') {
		update();
		startTicker();
	} else {
		stopTicker();
	}
}

export function useWitaClock(): () => void {
	subscribers += 1;
	if (subscribers === 1) {
		update();
		if (typeof document === 'undefined' || document.visibilityState === 'visible') {
			startTicker();
		}
		if (typeof document !== 'undefined') {
			document.addEventListener('visibilitychange', handleVisibilityChange);
		}
	}

	return () => {
		subscribers = Math.max(0, subscribers - 1);
		if (subscribers === 0) {
			stopTicker();
			if (typeof document !== 'undefined') {
				document.removeEventListener('visibilitychange', handleVisibilityChange);
			}
		}
	};
}

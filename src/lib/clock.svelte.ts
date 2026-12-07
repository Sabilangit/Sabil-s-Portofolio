/**
 * Shared live Banjarbaru (WITA / UTC+8) clock with ref-counted timer.
 */
export const clock = $state({ wita: '' });

let subscribers = 0;
let timer: ReturnType<typeof setInterval> | undefined;
let formatter: Intl.DateTimeFormat | undefined;

function update() {
	if (!formatter) {
		formatter = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Makassar',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
	}
	clock.wita = formatter.format(new Date());
}

export function useWitaClock(): () => void {
	subscribers += 1;
	if (subscribers === 1) {
		update();
		timer = setInterval(update, 30_000);
	}
	return () => {
		subscribers = Math.max(0, subscribers - 1);
		if (subscribers === 0 && timer !== undefined) {
			clearInterval(timer);
			timer = undefined;
		}
	};
}

<script lang="ts">
	import { asset } from '$app/paths';
	import { onDestroy, onMount } from 'svelte';
	import { Volume2 } from '@lucide/svelte';
	import { bills, arrowNavigation } from '#lib/showcase';
	import { t } from '#lib/ui.svelte';
	let { playback }: { playback: (index: number, clip: HTMLAudioElement | null) => void } = $props();
	let bank: HTMLDivElement;
	let audio = $state.raw<HTMLAudioElement | null>(null);
	let bill = $state(-1);
	let failed = $state(false);
	export function stop() {
		if (!audio) return;
		audio.ontimeupdate = audio.onplaying = null;
		audio.onended = audio.onerror = null;
		audio.pause();
		audio = null;
		playback(bill, null);
	}
	async function speak(i: number) {
		const same = audio && i === bill;
		stop();
		if (same) return;
		bill = i;
		failed = false;
		const clip = new Audio(asset(`projects/${bills[i].amount}.mp3`));
		audio = clip;
		playback(bill, clip);
		function fail() {
			if (audio === clip) {
				stop();
				failed = true;
			}
		}
		clip.onended = stop;
		clip.onerror = fail;
		try {
			await clip.play();
		} catch {
			fail();
		}
	}
	onMount(() => {
		const observer = new IntersectionObserver(([e]) => {
			if (!e.isIntersecting) stop();
		});
		observer.observe(bank);
		return () => observer.disconnect();
	});
	onDestroy(stop);
</script>

<svelte:window
	onpagehide={stop}
	onkeydown={(e) => {
		if (e.key === 'Escape') stop();
	}}
/>
<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) stop();
	}}
/>
<div class="bank" bind:this={bank}>
	{#each bills as note, i (note.amount)}
		{@const nominal = 'Rp' + note.amount.toLocaleString('id-ID')}
		{@const playing = !!audio && bill === i}
		<button
			data-bill={i}
			aria-pressed={playing}
			aria-label={(playing ? t('Stop', 'Hentikan') : t('Play', 'Dengar')) + ' ' + nominal}
			onclick={() => speak(i)}
			onkeydown={arrowNavigation}
		>
			<img src={asset(`projects/${note.amount}.webp`)} loading="lazy" alt="" />
			<span><Volume2 />{nominal}</span>
		</button>
	{/each}
</div>
<div id="spoken" class="reply" class:listening={audio !== null} aria-live="polite">
	<i></i>
	<span>
		{bill < 0 ? t('Original MUSA audio', 'Audio asli MUSA') : bills[bill].spoken}{failed
			? t(' · Audio unavailable', ' · Audio tidak tersedia')
			: ''}
	</span>
</div>

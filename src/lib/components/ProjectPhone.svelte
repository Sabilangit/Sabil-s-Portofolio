<script lang="ts">
	import { onDestroy } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { asset } from '$app/paths';
	import {
		BatteryFull,
		ChevronLeft,
		ChevronRight,
		MessageCircleHeart,
		Signal,
		Volume2,
		Wifi
	} from '@lucide/svelte';
	import { t } from '#lib/ui.svelte';
	import { bills, needs } from '#lib/showcase';
	import Waveform from './Waveform.svelte';
	let {
		scene,
		active,
		billIndex = $bindable(),
		choice = $bindable()
	}: {
		scene: 'musa' | 'kompak';
		active: boolean;
		billIndex: number;
		choice: number;
	} = $props();
	let selected = $derived(needs[choice]);
	let phone: HTMLDivElement;
	let progress = $state(0);
	let frame: number;
	let bill = $derived(bills[billIndex]);
	let nominal = $derived('Rp' + bill.amount.toLocaleString('id-ID'));

	let audio = $state.raw<HTMLAudioElement | null>(null);
	let failed = $state(false);

	function stop() {
		if (!audio) return;
		audio.onended = null;
		audio.onerror = null;
		audio.pause();
		cancelAnimationFrame(frame);
		progress = 0;
		audio = null;
	}

	function changeBill(step: number) {
		stop();
		failed = false;
		billIndex = (billIndex + step + bills.length) % bills.length;
	}

	async function speak() {
		if (audio) return stop();
		failed = false;
		const clip = new Audio(asset(`projects/${bill.amount}.mp3`));
		audio = clip;
		clip.onended = stop;
		function fail() {
			if (audio === clip) {
				stop();
				failed = true;
			}
		}
		clip.onerror = fail;
		function animateWave() {
			if (audio !== clip || prefersReducedMotion.current) return;
			if (clip.duration) progress = clip.currentTime / clip.duration;
			frame = requestAnimationFrame(animateWave);
		}
		try {
			await clip.play();
			animateWave();
		} catch {
			fail();
		}
	}
	$effect(() => {
		if (!active || scene !== 'musa') stop();
	});
	$effect(() => {
		const observer = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) stop();
		});
		observer.observe(phone);
		return () => observer.disconnect();
	});
	onDestroy(stop);
</script>

<svelte:window
	onpagehide={stop}
	onkeydown={(event) => {
		if (event.key === 'Escape') stop();
	}}
/>
<svelte:document
	onvisibilitychange={() => {
		if (document.hidden) stop();
	}}
/>

{#if audio}
	<div class="ripple" aria-hidden="true"></div>
{/if}

<div bind:this={phone} class="phone" class:kompak={scene === 'kompak'} class:playing={audio !== null}>
	<div class="glass">
		<div class="screen">
			<div class="status" aria-hidden="true">
				09.41<span></span><Signal /><Wifi /><BatteryFull />
			</div>
			{#if scene === 'musa'}
				<div class="learn">
					<img
						src={asset('projects/musa-logo.webp')}
						width="340"
						height="170"
						alt="MUSA, Media Uang yang Bersuara"
					/>
					<h4>{t('Learn Money', 'Mengenal Uang')}</h4>
					<button class="banknote" onclick={speak} aria-label={t('Listen to ', 'Dengarkan ') + nominal}>
						{#key bill.amount}
							<img src={asset(`projects/${bill.amount}.webp`)} alt={nominal} />
						{/key}
					</button>
					<div class="value" aria-live="polite">
						<b>{nominal}</b>
						{#if failed}
							<small>{t('Audio unavailable', 'Audio tidak tersedia')}</small>
						{:else}
							<small lang="id">{bill.spoken}</small>
						{/if}
					</div>
					<div class="listen">
						<button
							data-bill="-1"
							onclick={() => changeBill(-1)}
							aria-label={t('Previous banknote', 'Pecahan sebelumnya')}
						>
							<ChevronLeft />
						</button>
						<button
							class="speak"
							aria-pressed={audio !== null}
							onclick={speak}
							aria-label={audio
								? t('Stop audio', 'Hentikan suara')
								: t('Play pronunciation', 'Putar suara nominal')}
						>
							<Volume2 />
						</button>
						<button
							data-bill="1"
							onclick={() => changeBill(1)}
							aria-label={t('Next banknote', 'Pecahan berikutnya')}
						>
							<ChevronRight />
						</button>
					</div>
					<div class="waveform" aria-hidden="true">
						<Waveform bill={billIndex} count={60} {progress} />
					</div>
					<div class="dots" aria-hidden="true">
						{#each bills as note (note.amount)}
							<i class:on={note === bill}></i>
						{/each}
					</div>
				</div>
			{:else}
				<div class="needs">
					<div class="greeting"><MessageCircleHeart /> KOMPAK</div>
					<h4>{t('Hi, Ica!', 'Halo, Ica!')}</h4>
					<p>{t('What do you want?', 'Apa yang kamu mau?')}</p>
					<div class="cards">
						{#each needs as need, i (need.id)}
							<button data-need={i} onclick={() => (choice = i)} aria-pressed={choice === i}>
								<need.icon aria-hidden="true" />
								{t(need.en, need.id)}
							</button>
						{/each}
					</div>
					<output aria-live="polite">
						{#key choice}
							<span>
								{selected
									? t(selected.phrase, `Aku mau ${selected.id.toLowerCase()}!`)
									: t('I want…', 'Aku mau…')}
							</span>
						{/key}
					</output>
				</div>
			{/if}
			<div class="home" aria-hidden="true"></div>
		</div>
	</div>
</div>

<style>
	.phone {
		width: 100%;
		height: 203cqw;
		position: relative;
		border-radius: 15.8cqw;
		padding: 1.35cqw;
		background: linear-gradient(
			128deg,
			#7697b9 1%,
			#e4f6ff 9%,
			#8ab0c7 14%,
			#fafcff 19%,
			#a2c5ed 43%,
			#608dc0 69%,
			#fafdff 88%,
			#83a5ce 94%,
			#365781
		);
		box-shadow:
			inset 0 0 0.6cqw 0.3cqw #f2f8ff,
			-0.5cqw 0.2cqw 0 #6489ac,
			-1.1cqw 0.4cqw 0 #a0c1df,
			-1.65cqw 0.65cqw 0 #45688d,
			-2cqw 0.8cqw 0 #c5d7e7,
			-2.3cqw 1cqw 0 #335173,
			-3cqw 5cqw 7cqw -3cqw #082d6457,
			-9cqw 15cqw 16cqw -6cqw #031f6044;
		transform: perspective(350cqw) rotateY(calc(-11deg + var(--angle-y, 0deg)))
			rotateX(calc(3deg + var(--angle-x, 0deg))) rotateZ(8deg);
		transition: transform 0.55s var(--ease-out);
	}
	.phone:before,
	.phone:after {
		content: '';
		position: absolute;
		right: -0.65cqw;
		top: 30%;
		width: 1.2cqw;
		height: 14%;
		border-radius: 0 1cqw 1cqw 0;
		background: linear-gradient(#e7f2ff, #7895b0 12%, #b3cfe6 92%, #4a628b);
		box-shadow: 0 0.5cqw 1cqw #273e75;
	}
	.phone:after {
		top: 46%;
		height: 8%;
	}
	.phone.kompak {
		box-shadow:
			inset 0 0 0.5cqw 0.25cqw white,
			0.4cqw 0 0 #9b6e65,
			1.3cqw 0.6cqw 0 #f3d0bc,
			2cqw 1cqw 0 #986e6c,
			3cqw 5cqw 7cqw -4cqw #5f102650,
			8cqw 14cqw 20cqw -8cqw #6d0d2d6b;
		background: linear-gradient(
			140deg,
			#fffdfc,
			#c79192 14%,
			#fff 21%,
			#dbafb0 48%,
			#ffdfd9 82%,
			#916a6d
		);
		transform: perspective(340cqw) rotateY(calc(9deg + var(--angle-y, 0deg)))
			rotateX(calc(3deg + var(--angle-x, 0deg))) rotateZ(-7deg);
	}
	.glass {
		background: #0a0b10;
		padding: 2.34cqw;
		height: 100%;
		border-radius: 14.6cqw;
		box-shadow: inset 0 0 0 0.6cqw #151925;
	}
	.screen {
		height: 100%;
		position: relative;
		overflow: hidden;
		border-radius: 12.3cqw;
		color: #153e60;
		background: linear-gradient(168deg, #f4fbff, #d9efff);
		font-family: 'Fredoka', geist, sans-serif;
		text-align: center;
	}
	.status {
		display: flex;
		gap: 0.95cqw;
		justify-content: center;
		align-items: center;
		font:
			680 4.15cqw/1 geist,
			sans-serif;
		padding: 3.7cqw 6.6cqw 0;
	}
	.status span {
		flex: 1;
	}
	.status:after {
		content: '';
		width: 4.65cqw;
		aspect-ratio: 1;
		background: radial-gradient(circle, #16274a 8%, #0d0e1b 40%, #080913 70%);
		position: absolute;
		border-radius: 50%;
		left: 50%;
		transform: translateX(-50%);
	}
	.status :global(svg) {
		width: 5cqw;
		height: 5cqw;
		stroke-width: 3.1;
	}
	.status :global(svg:last-child) {
		width: 6cqw;
		height: 6cqw;
		stroke-width: 2.5;
	}
	.home {
		width: 28%;
		height: 1.25cqw;
		position: absolute;
		bottom: 2.3cqw;
		left: 36%;
		border-radius: 12px;
		background: #0c2341;
	}
	.learn,
	.needs {
		padding: 0 6cqw;
	}
	.learn > img {
		width: 50cqw;
		height: auto;
		margin: 5cqw auto 1.5cqw;
	}
	.screen h4 {
		font-size: 8.2cqw;
		line-height: 1.1;
		font-weight: 560;
		letter-spacing: -0.022em;
		font-family: inherit;
	}
	.banknote {
		margin: 7cqw auto 5cqw;
		padding: 3.5cqw;
		width: 100%;
		background: white;
		border-radius: 6cqw;
		box-shadow:
			0 1.4cqw 4cqw #17609c1c,
			0 0 0 0.45cqw #bee3fe;
	}
	.banknote img {
		border-radius: 1cqw;
		aspect-ratio: 2.25;
		object-fit: contain;
		animation: pop 0.3s var(--ease-out);
	}
	.value {
		line-height: 1.12;
	}
	.value b {
		display: block;
		font-size: 12cqw;
		font-weight: 530;
		letter-spacing: -0.04em;
	}
	.value small {
		display: block;
		font-size: 5.9cqw;
		color: #416484;
		margin-top: 3cqw;
	}
	.listen,
	.dots,
	.greeting {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.listen {
		justify-content: space-between;
		margin-top: 7cqw;
	}
	.listen button {
		border-radius: 50%;
		height: max(44px, 18cqw);
		width: max(44px, 18cqw);
		color: #1461a0;
		background: white;
		border: 1px solid #d2e6f8;
	}
	.listen :global(svg) {
		width: 9cqw;
		height: 9cqw;
		stroke-width: 2.3;
	}
	.listen .speak {
		background: linear-gradient(#2487f8, #0759ce);
		width: 25cqw;
		height: 25cqw;
		color: white;
		border: 1.7cqw solid white;
		box-shadow: 0 2cqw 6cqw #447baf4d;
	}
	.speak :global(svg) {
		width: 11cqw;
		height: 11cqw;
	}
	.dots {
		gap: 2.5cqw;
		margin-top: 3cqw;
	}
	.dots i {
		border-radius: 5cqw;
		height: 2.4cqw;
		width: 2.4cqw;
		background: #b4cde3;
	}
	.dots .on {
		width: 7cqw;
		background: #2177d9;
	}
	.playing .speak {
		animation: pulse 1s ease-out infinite;
	}
	.playing .banknote {
		box-shadow:
			0 0 0 1cqw #70c1ff,
			0 1cqw 8cqw #1a8fff42;
	}
	@keyframes pulse {
		0% {
			box-shadow: 0 0 0 0 #187cfa67;
		}
		100% {
			box-shadow: 0 0 0 7cqw transparent;
		}
	}
	.kompak .screen {
		background: #fff8f4;
		color: #69243b;
	}
	.greeting {
		font-weight: 610;
		font-size: 7.6cqw;
		gap: 2cqw;
		margin: 7cqw auto 6cqw;
		letter-spacing: 0.02em;
	}
	.greeting :global(svg) {
		color: #da4f73;
	}
	.needs h4 {
		font-size: 9cqw;
	}
	.needs p {
		font-size: 5.5cqw;
		margin: 1cqw 0 5cqw;
	}
	.cards {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 3.4cqw;
	}
	.cards button {
		flex-direction: column;
		gap: 1.7cqw;
		font-weight: 530;
		font-size: 5.3cqw;
		line-height: 1.1;
		padding: 4cqw 0;
		border-radius: 5cqw;
		background: var(--card, #ffdfb3);
		box-shadow: 0 1cqw 0 #761c3b16;
		color: var(--tone, #944a10);
	}
	.cards :global(svg) {
		width: 12cqw;
		height: 12cqw;
		stroke-width: 2.3;
	}
	.cards button:nth-child(2) {
		--card: #d2eeff;
		--tone: #1a619d;
	}
	.cards button:nth-child(3) {
		--card: #c2f2eb;
		--tone: #165f5a;
	}
	.cards button:nth-child(4) {
		--card: #faddff;
		--tone: #9643a1;
	}
	.cards button:nth-child(5) {
		--card: #f8e0e4;
		--tone: #993054;
	}
	.cards button:nth-child(6) {
		--card: #e1e2ff;
		--tone: #5044b3;
	}
	.cards button[aria-pressed='true'] {
		box-shadow: 0 0 0 1.15cqw currentColor;
	}
	output {
		display: block;
		font-size: 6.6cqw;
		background: white;
		border: 0.5cqw solid #edb7c1;
		padding: 3cqw 0;
		border-radius: 5cqw;
		margin-top: 7cqw;
		font-weight: 550;
	}
	.ripple {
		position: absolute;
		width: 100%;
		aspect-ratio: 1;
		border-radius: 50%;
		border: 2px solid #f4faff;
		pointer-events: none;
		left: 0;
		top: 24%;
	}
	.phone .greeting :global(svg) {
		width: 1.2em;
		height: 1.2em;
	}
	output span {
		display: block;
		animation: pop 0.35s var(--ease-out);
	}
	@keyframes pop {
		from {
			transform: scale(0.88);
			opacity: 0.5;
		}
	}
	@media (hover: hover) {
		.screen button:hover {
			transform: translateY(-1px) scale(1.04);
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.ripple {
			animation: wave 1.1s ease-out 3 both;
		}
	}
	@keyframes wave {
		from {
			transform: scale(0.65);
			opacity: 0.85;
		}
		to {
			transform: scale(1.65);
			opacity: 0;
		}
	}
	@media (max-width: 900px) {
		.phone {
			transform: none;
		}
		.phone.kompak {
			transform: none;
		}

		.cards button {
			padding: 4cqw 0;
		}
		.listen button {
			position: relative;
		}
		.listen button:after {
			content: '';
			position: absolute;
			inset: -3cqw;
		}
	}
</style>

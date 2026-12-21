<script lang="ts">
	import { asset } from '$app/paths';
	import { ArrowDown, ArrowUpRight, Plus, AudioLines } from '@lucide/svelte';
	import { ui, t } from '#lib/ui.svelte';
	import { onMount } from 'svelte';
	import NumberFlow, { NumberFlowGroup } from '@number-flow/svelte';
	import { contact, projects } from '#lib/data';
	import { arrowNavigation, metrics, needs } from '#lib/showcase';
	import { cardColors } from '#lib/signature';
	import type { Stage } from '#lib/stage';
	import { tilt } from '#lib/actions/tilt';
	import ContributionReport from './ContributionReport.svelte';
	import Banknotes from './Banknotes.svelte';
	let { stage, showCase }: {
		stage: Stage | undefined;
		showCase: (i: number, from?: HTMLElement) => void;
	} = $props();
	let bank = $state<Banknotes>();
	let chosen = $state(-1);
	let choice = $derived(needs[chosen]);
	let chapter = $state(1);
	let mounted = $state(false);

	onMount(() => {
		mounted = true;
		const source = document.querySelector('#story .rail .chapter');
		if (!source) return;
		const read = () => (chapter = Number(source.textContent) || 1);
		read();
		const observer = new MutationObserver(read);
		observer.observe(source, { childList: true, characterData: true, subtree: true });
		return () => observer.disconnect();
	});
	function openCase(i: number, event: MouseEvent) {
		const button = event.currentTarget as HTMLElement;
		showCase(i, button.closest<HTMLElement>('article.work') ?? undefined);
	}

	export function stop() {
		bank?.stop();
	}
	const description = [
		{
			id: 'Ketuk uang untuk mendengar nominalnya dalam bahasa Indonesia.',
			en: 'Tap a banknote to hear its value in Indonesian.'
		},
		{
			id: 'Kartu bergambar membantu anak menyampaikan kebutuhan. Ketuk satu kartu.',
			en: 'Picture cards help children express their needs. Choose a card.'
		},
		{
			id: 'Pilih anggota untuk melihat bagaimana tiga bobot membentuk skor akhir.',
			en: 'Pick a teammate to see how their score is calculated.'
		}
	];
</script>

<div id="story">
	<div class="stage">
		<div class="frame">
			<article id="top" class="scene hero" tabindex="-1">
				<div class="txt">
					<div class="micro place"><i></i>Banjarbaru, Indonesia</div>
					<h1><span>Sabil</span> <br /><span>Ahmad</span></h1>
					<p>
						{t(
							'Software developer building apps for web and Android.',
							'Software developer yang membangun aplikasi web dan Android.'
						)}
					</p>
				</div>
				<div class="art art0" use:tilt={{ max: 7 }}>
					<img class="poster" src={asset('resonance/0.webp')} fetchpriority="high" alt="" />
					<button class="pulse micro" onclick={() => stage?.pulse()}>
						<span class="legend">
							<AudioLines />{t('Tap S · Rp5,000 waveform', 'Ketuk S · Gelombang Rp5.000')}
						</span>
					</button>
				</div>
				<div class="actions">
					<a class="pill" href="#musa">{t('Explore work', 'Jelajahi karya')}<ArrowDown /></a>
					<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight /></a>
				</div>
			</article>
			{#each projects as p, i (p.name)}
				{@const id = p.showcase.scene}
				<article {id} class="scene work" tabindex="-1">
					<div class="txt">
						<div class="micro">
							0{i + 1} / 03 <span class="dash"></span>
							{p.status === 'Shipped'
								? t('Android · Shipped to client', 'Android · Selesai untuk klien')
								: t('Web · In progress', 'Web · Dalam pengembangan')}
						</div>
						<h2>{p.name}</h2>
						<p>{description[i][ui.lang]}</p>
					</div>
					<div class={'art art' + (i + 1)}>
						{#if id === 'kompak'}
							<div class="cards" role="group" aria-label={t('Choose a card', 'Pilih kartu')}>
								{#each needs as need, k (need.id)}
									<button
										data-card={k}
										aria-pressed={chosen === k}
										onkeydown={arrowNavigation}
										onclick={() => {
											chosen = k;
											stage?.selectCard(k);
										}}
									>
										<span><need.icon />{need[ui.lang]}</span>
									</button>
								{/each}
							</div>
						{:else}
							<img
								class="poster"
								src={asset(id === 'musa' ? 'resonance/1.webp' : 'resonance/3.webp')}
								alt=""
								loading="lazy"
							/>
							{#if id === 'musa'}
								<div class="scrub micro" aria-hidden="true">
									<span id="time">0:00</span>
									<div><i></i></div>
									<span id="total">0:03</span>
								</div>
							{:else}
								<div class="weights" aria-hidden="true">
									{#each metrics as m (m.id)}<span>{m.weight}%</span>{/each}
								</div>
							{/if}
						{/if}
					</div>
					<div class="demo" use:tilt={{ max: 4 }}>
						{#if id === 'musa'}
							<Banknotes bind:this={bank} playback={(i, audio) => stage?.playback(i, audio)} />
						{:else if id === 'kompak'}
							<div class="sentence" style:--selected={choice ? '#' + cardColors[chosen] : undefined}>
								<small>{t('Simulation · 6 of 8 cards', 'Simulasi · 6 dari 8 kartu')}</small>
								<div role="status" id="phrase">
									{#key chosen}<span>
											{choice
												? t(choice.phrase.replace('!', '.'), `Saya ingin ${choice.id.toLowerCase()}.`)
												: t('I want to …', 'Saya ingin …')}
										</span>{/key}
								</div>
							</div>
						{:else}
							<ContributionReport change={(i) => stage?.changeScore(i)} />
						{/if}
					</div>
					<div class="credits">{p.showcase.role[ui.lang]}</div>
					<div class="actions">
						<button
							class="pill caselink"
							data-case={i}
							onclick={(event) => openCase(i, event)}
						>
							{t('Case study', 'Studi kasus')}<Plus />
						</button>
						<a href={p.source} target="_blank" rel="noopener noreferrer">GitHub<ArrowUpRight /></a>
						{#if p.demo}<a href={p.demo} target="_blank" rel="noopener noreferrer">
								Demo<ArrowUpRight />
							</a>{/if}
					</div>
				</article>
			{/each}
			<div id="live" aria-hidden="true"></div>
		</div>
		<div class="rail">
			<span class="micro"><span class="chapter">{mounted ? '' : '01'}</span>{#if mounted}<NumberFlow value={chapter} format={{ minimumIntegerDigits: 2 }} />{/if}<span class="dash"></span>04</span>
			<nav aria-label={t('Projects', 'Proyek')}>
				<a href="#top">{t('Intro', 'Pembuka')}</a>
				{#each projects as p (p.name)}<a href={'#' + p.showcase.scene}>{p.name}</a>{/each}
			</nav>
			<a href="#about" class="micro">{t('About me', 'Tentang saya')}<ArrowDown /></a>
		</div>
	</div>
</div>

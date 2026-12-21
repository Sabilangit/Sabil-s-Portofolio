<script lang="ts">
	import { asset } from '$app/paths';
	import { ArrowRight, ArrowUpRight, X } from '@lucide/svelte';
	import { processSteps, projects } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';
	import { tick } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import { gsap } from 'gsap';
	import { Flip } from 'gsap/Flip';
	gsap.registerPlugin(Flip);
	let dialog: HTMLDialogElement;
	let article: HTMLElement;
	let index = $state(-1);
	let project = $derived(projects[index]);
	// The element we flew out of, restored with a reverse Flip on close.
	let origin: HTMLElement | null = null;

	function flipIn() {
		if (prefersReducedMotion.current || !article) return;
		const state = Flip.getState(article);
		// The dialog is already laid out; Flip animates from the card's rect.
		if (origin) {
			const from = origin.getBoundingClientRect();
			const to = article.getBoundingClientRect();
			if (to.width && from.width) {
				gsap.fromTo(
					article,
					{
						x: from.left - to.left,
						y: from.top - to.top,
						scaleX: from.width / to.width,
						scaleY: from.height / to.height,
						opacity: 0.35,
						transformOrigin: 'top left'
					},
					{ x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.5, ease: 'expo.out', clearProps: 'transform' }
				);
			}
		}
		return state;
	}

	export function dismiss() {
		if (!dialog?.open) return;
		dialog.close();
	}
	export async function show(i = -1, from?: HTMLElement) {
		index = i;
		origin = from ?? null;
		await tick();
		if (!dialog.open) dialog.showModal();
		dialog.scrollTop = 0;
		flipIn();
	}
</script>

<dialog
	bind:this={dialog}
	id={index < 0 ? 'steps' : 'case' + index}
	aria-labelledby="detail-title"
	closedby="any"
>
	<div class="bar">
		<span class="micro">
			{#if project}0{index + 1} / 03 <span class="dash"></span>{t(
					'Case study',
					'Studi kasus'
				)}{:else}Sabil Ahmad{/if}
		</span>
		<button class="close" aria-label={t('Close', 'Tutup')} onclick={dismiss}><X /></button>
	</div>
	<div class="inside" bind:this={article}>
		{#if project}
			{@const study = project.caseStudy}
			{@const next = projects[(index + 1) % projects.length]}
			<h2 id="detail-title">{project.name}</h2>
			<p>{project.kind[ui.lang]}</p>
			<h3>{t('My role', 'Peran saya')}</h3>
			<p>{project.role[ui.lang]}</p>
			<div class="links">
				<a href={project.source} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
				{#if project.demo}<a href={project.demo} target="_blank" rel="noopener noreferrer">
						Demo <ArrowUpRight />
					</a>{/if}
			</div>
			<img
				src={asset(project.image.src)}
				alt={project.image.alt[ui.lang]}
				width={project.image.width}
				height={project.image.height}
			/>
			<h3>{t('Problem', 'Masalah')}</h3>
			<p>{study.problem[ui.lang]}</p>
			<h3>{t('Approach', 'Pendekatan')}</h3>
			<p>{study.approach[ui.lang]}</p>
			<ul>
				{#each study.highlights as detail (detail.en)}<li>{detail[ui.lang]}</li>{/each}
			</ul>
			<h3>{t('Outcome', 'Hasil')}</h3>
			<p>{study.outcome[ui.lang]}</p>
			<h3>Toolkit</h3>
			<p>{project.tags.join(' · ')}</p>
			<a href={'#' + next.showcase.scene} class="pill">
				{t('Next', 'Berikutnya')} / {next.name}<ArrowRight />
			</a>
		{:else}
			<h2 id="detail-title">{t('Process', 'Cara kerja')}</h2>
			{#each processSteps as step, i (step.en[0])}
				<h3>0{i + 1} / {step[ui.lang][0]}</h3>
				<p>{step[ui.lang][1]}</p>
				<a href={'#' + step.project.toLowerCase()}>{step.project}<ArrowUpRight /></a>
			{/each}
		{/if}
	</div>
</dialog>

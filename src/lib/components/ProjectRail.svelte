<script lang="ts">
	import { tick, untrack } from 'svelte';
	import { asset } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import { ArrowLeft, ArrowRight, ArrowUpRight, X } from '@lucide/svelte';
	import { projects, toolkit } from '#lib/data';
	import { arrowNavigation, icons, type Scene } from '#lib/showcase';
	import { ui, t } from '#lib/ui.svelte';
	import ProjectPhone from './ProjectPhone.svelte';
	import ContributionReport from './ContributionReport.svelte';
	import HintArrow from './HintArrow.svelte';

	let {
		active,
		pick,
		bill = $bindable(),
		motion
	}: {
		active: Scene;
		pick: (scene: Scene) => void;
		bill: number;
		motion: typeof import('gsap').gsap | undefined;
	} = $props();
	const tools = toolkit.flatMap((g) => g.items);
	const commands = {
		musa: { en: 'Tap the note to hear its value', id: 'Ketuk uang untuk mendengar' },
		kompak: { en: 'Pick a card to form a sentence', id: 'Pilih kartu untuk menyusun kalimat' },
		kontribusiq: {
			en: 'Select a member to calculate a score',
			id: 'Pilih anggota untuk menghitung skor'
		}
	};
	let index = $derived(projects.findIndex((p) => p.showcase.scene === active));
	let project = $derived(projects[index]);
	let showcase = $derived(project.showcase);
	let study = $derived(project.caseStudy);
	let section: HTMLElement;
	let article: HTMLElement;
	let dialog: HTMLDialogElement;
	let opener: HTMLButtonElement;
	let caseOpen = $state(false);
	let choice = $state(-1);
	let person = $state(0);

	export function reveal(animate: boolean) {
		section.focus({ preventScroll: true });
		section.scrollIntoView({
			behavior: animate && !prefersReducedMotion.current ? 'smooth' : 'instant'
		});
	}
	export function dismiss() {
		if (dialog.open) dialog.close();
	}
	async function openCase() {
		caseOpen = true;
		await tick();
		if (!caseOpen) return;
		dialog.showModal();
		dialog.scrollTop = 0;
	}
	function closed() {
		caseOpen = false;
		opener.focus({ preventScroll: true });
	}
	function outside(event: MouseEvent) {
		if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dismiss();
	}

	// Only animate a change of project, never initial hydration or a late GSAP load.
	let previous: Scene | undefined;
	$effect(() => {
		const changed = previous !== undefined && previous !== active;
		previous = active;
		const gsap = untrack(() => motion);
		if (!changed || !gsap || prefersReducedMotion.current) return;
		const context = gsap.context(() => {
			const sequence = gsap.timeline({ defaults: { ease: 'power3.out' } });
			sequence
				.from('.device', { y: 26, rotation: 3, opacity: 0.45, duration: 0.48 }, 0)
				.from('.copy', { opacity: 0.5, x: -14, duration: 0.35 }, 0);
			if (article.querySelector('.hint'))
				sequence.from('.hint', { y: 8, opacity: 0, duration: 0.2 }, 0.18);
		}, article);
		return () => context.revert();
	});
</script>

{#snippet links()}
	<a href={project.source} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight /></a>
	{#if project.demo}<a href={project.demo} target="_blank" rel="noopener noreferrer">
			Demo <ArrowUpRight />
		</a>{/if}
{/snippet}

<section class="wrap" id="projects" aria-labelledby="projects-title" bind:this={section} tabindex="-1">
	<div id="switcher">
		<h2 id="projects-title">
			{t('Selected work', 'Proyek pilihan')}<sup>{String(projects.length).padStart(2, '0')}</sup>
		</h2>
		<div class="tabs" role="group" aria-label={t('Select project', 'Pilih proyek')}>
			{#each projects as item, i (item.name)}
				{@const scene = item.showcase.scene}
				{@const Icon = icons[scene]}
				<button
					id={scene}
					data-pick={i}
					aria-pressed={active === scene}
					onclick={() => pick(scene)}
					onkeydown={arrowNavigation}
				>
					<Icon />{item.name}
				</button>
			{/each}
		</div>
	</div>
	<div class="stage">
		<article
			bind:this={article}
			class={active}
			aria-labelledby="project-title"
			style:--art={`url("${asset(`projects/${active}.webp`)}")`}
		>
			<div class="copy">
				<div class="platform">
					{active === 'kontribusiq' ? 'Web' : 'Android'}　/　{showcase.category[ui.lang]}<span>
						{project.status === 'Shipped'
							? t('Shipped to client', 'Diserahkan ke klien')
							: t('In development', 'Aktif dikembangkan')}
					</span>
				</div>
				<h3 id="project-title" aria-live="polite">{project.name}</h3>
				<p>{showcase.description[ui.lang]}</p>
				<div class="role"><small>{t('My role', 'Peran saya')}</small>{showcase.role[ui.lang]}</div>
				<div class="actions">
					<button class="solid" id="study" bind:this={opener} onclick={openCase} aria-haspopup="dialog">
						{t('Case study', 'Studi kasus')}
						<ArrowRight />
					</button>{@render links()}
				</div>
			</div>
			<div class="demo" role="group" aria-label={t('Interactive simulation', 'Simulasi interaktif')}>
				<div class="command">{commands[active][ui.lang]}</div>
				{#if active === 'kontribusiq'}
					<ContributionReport bind:personIndex={person} />
				{:else}
					<div class="device">
						<ProjectPhone scene={active} active={!caseOpen} bind:billIndex={bill} bind:choice />
					</div>
				{/if}
			</div>
			{#if active !== 'kontribusiq'}
				<div class="hint" aria-hidden="true">
					{active === 'musa'
						? t('Tap the note', 'Ketuk uangnya')
						: t('Pick a card', 'Pilih kartu')}<HintArrow />
				</div>
			{/if}
		</article>
		<div class="under">
			<div class="tech">
				{#each showcase.technologies as name (name)}
					{@const tool = tools.find((x) => x.name === name)}
					<span>
						{#if tool}<img src={asset(tool.icon)} width="21" height="21" alt="" />{/if}{name}
					</span>
				{/each}
			</div>
			<div class="statusline">
				{t('Simulation', 'Simulasi')} · {active === 'musa'
					? t('Original audio', 'Audio asli')
					: active === 'kompak'
						? t('6 of 8 cards', '6 dari 8 kartu')
						: t('Sample data', 'Data contoh')}
			</div>
		</div>
	</div>
</section>

<dialog bind:this={dialog} aria-labelledby="title" onclose={closed} onclick={outside}>
	{#if caseOpen}
		<div class="bar">
			<span class="label">{t('Case study', 'Studi kasus')}　/　0{index + 1}</span>
			<button id="close" aria-label={t('Close', 'Tutup')} onclick={dismiss}><X /></button>
		</div>
		<div class="case">
			<div>{project.kind[ui.lang]}</div>
			<h2 id="title">{project.name}</h2>
			<p>{project.role[ui.lang]}</p>
			<img
				src={asset(project.image.src)}
				width={project.image.width}
				height={project.image.height}
				alt={project.image.alt[ui.lang]}
			/>
			<h3>{t('Problem', 'Masalah')}</h3>
			<p>{study.problem[ui.lang]}</p>
			<h3>{t('Approach', 'Pendekatan')}</h3>
			<p>{study.approach[ui.lang]}</p>
			<ul>
				{#each study.highlights as item (item.en)}<li>{item[ui.lang]}</li>{/each}
			</ul>
			<h3>{t('Outcome', 'Hasil')}</h3>
			<p>{study.outcome[ui.lang]}</p>
			<p class="spec">{project.tags.join('　/　')}</p>
			<div class="actions">
				{@render links()}<button onclick={dismiss}><ArrowLeft />{t('Back', 'Kembali')}</button>
			</div>
		</div>
	{/if}
</dialog>

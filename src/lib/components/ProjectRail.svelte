<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, ArrowRight } from '@lucide/svelte';
	import { projects } from '#lib/data';

	let rail: HTMLDivElement;
	let index = $state(0);
	let dragging = $state(false);
	let language = $state<'en' | 'id'>('en');
	let startX = 0;
	let startLeft = 0;

	function cardStep() {
		const first = rail?.querySelector<HTMLElement>('.project-card');
		if (!first) return 0;
		const gap = parseFloat(getComputedStyle(rail).gap || '0');
		return first.getBoundingClientRect().width + gap;
	}

	function updateIndex() {
		const step = cardStep();
		if (!step) return;
		index = Math.max(0, Math.min(projects.length - 1, Math.round(rail.scrollLeft / step)));
	}

	function move(direction: -1 | 1) {
		rail.scrollBy({ left: direction * cardStep(), behavior: 'smooth' });
	}

	function dragRail(node: HTMLDivElement) {
		function handlePointerDown(event: PointerEvent) {
			if (event.pointerType === 'touch') return;
			dragging = true;
			startX = event.clientX;
			startLeft = node.scrollLeft;
			node.setPointerCapture(event.pointerId);
		}
		function handlePointerMove(event: PointerEvent) {
			if (!dragging) return;
			node.scrollLeft = startLeft - (event.clientX - startX);
		}
		function stopDrag(event: PointerEvent) {
			if (!dragging) return;
			dragging = false;
			if (node.hasPointerCapture(event.pointerId)) node.releasePointerCapture(event.pointerId);
		}
		node.addEventListener('pointerdown', handlePointerDown);
		node.addEventListener('pointermove', handlePointerMove);
		node.addEventListener('pointerup', stopDrag);
		node.addEventListener('pointercancel', stopDrag);
		return {
			destroy() {
				node.removeEventListener('pointerdown', handlePointerDown);
				node.removeEventListener('pointermove', handlePointerMove);
				node.removeEventListener('pointerup', stopDrag);
				node.removeEventListener('pointercancel', stopDrag);
			}
		};
	}

	onMount(() => {
		language = localStorage.getItem('lang') === 'id' ? 'id' : 'en';
		function handleLang(event: Event) {
			language = (event as CustomEvent<'en' | 'id'>).detail;
		}
		window.addEventListener('langchange', handleLang);
		updateIndex();
		window.addEventListener('resize', updateIndex);
		return () => {
			window.removeEventListener('langchange', handleLang);
			window.removeEventListener('resize', updateIndex);
		};
	});
</script>

<section class="projects-section" id="projects" aria-labelledby="projects-title">
	<div class="wrap projects-heading">
		<div class="section-heading reveal">
			<p class="eyebrow">Selected work</p>
			<h2 class="section-title" id="projects-title">Built to solve, <em>not to show off.</em></h2>
		</div>
		<div class="project-controls" aria-label="Project navigation">
			<span class="project-count" aria-live="polite">{String(index + 1).padStart(2, '0')} / 03</span>
			<button class="project-button" type="button" aria-label="Previous project" disabled={index === 0} onclick={() => move(-1)}>
				<ArrowLeft size={18} aria-hidden="true" />
			</button>
			<button class="project-button" type="button" aria-label="Next project" disabled={index === projects.length - 1} onclick={() => move(1)}>
				<ArrowRight size={18} aria-hidden="true" />
			</button>
		</div>
	</div>

	<div
		class="project-rail"
		class:dragging
		bind:this={rail}
		role="region"
		aria-label="Selected projects"
		onscroll={updateIndex}
		use:dragRail
	>
		{#each projects as project}
			<article class="project-card">
				<div class="project-info">
					<div class="project-index-row">
						<span class="project-index">{project.index} / {project.name}</span>
						<span class="status">{project.status === 'Shipped' && language === 'id' ? 'Diserahkan' : project.status === 'In progress' && language === 'id' ? 'Dalam pengerjaan' : project.status}</span>
					</div>
					<h3>{project.name}</h3>
					<p class="project-copy">{project.description}</p>
					<p class="project-role"><strong>{language === 'id' ? 'Peran' : 'Role'}</strong> — {project.role}</p>
					<div class="tags">
						{#each project.tags as tag}<span class="tag">{tag}</span>{/each}
					</div>
					<div class="project-links">
						{#if project.demo}
							<a class="button button-primary" href={project.demo} target="_blank" rel="noopener noreferrer">{language === 'id' ? 'Buka demo live' : 'Open live demo'}</a>
						{/if}
						<a class="button button-primary" href={project.source} target="_blank" rel="noopener noreferrer">{language === 'id' ? 'Lihat kode' : 'View source'}</a>
					</div>
				</div>
				<figure class="project-preview" aria-label={`Schematic preview of ${project.name}`}>
					<div class="preview-shell" aria-hidden="true">
						<div class="preview-bar"><i></i><i></i><i></i></div>
						<div class="preview-ui">
							<div class="preview-side"><i></i><i></i><i></i></div>
							<div class="preview-main">
								<strong>{project.name}</strong><i></i>
								<div class={project.preview === 'musa' ? 'musa-grid' : project.preview === 'kompak' ? 'kompak-grid' : 'kanban'}>
									<i></i><i></i><i></i>
									{#if project.preview === 'kompak'}<i></i><i></i><i></i>{/if}
								</div>
							</div>
						</div>
					</div>
					<figcaption class="preview-label">{language === 'id' ? 'Geser atau gunakan panah' : 'Drag or use arrows'}</figcaption>
				</figure>
			</article>
		{/each}
	</div>
</section>

<style>
	.projects-section { overflow: hidden; padding-block: clamp(4.5rem, 10vw, 8.5rem); border-bottom: 1px solid var(--color-line); }
	.projects-heading { display: flex; align-items: end; justify-content: space-between; gap: 1.5rem; margin-bottom: 2.2rem; }
	.projects-heading .section-heading { margin: 0; flex: 1; }
	.section-heading { display: grid; grid-template-columns: 180px minmax(0, 1fr); align-items: start; gap: 2rem; margin-bottom: clamp(2.5rem, 5vw, 4.5rem); }
	.eyebrow { display: flex; align-items: center; gap: .6rem; padding-top: .55rem; font: 500 .72rem var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: var(--color-ocean-blue); }
	.eyebrow::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--color-ocean-blue); }
	.section-title { max-width: 13ch; font: 800 clamp(2.7rem, 6vw, 6.2rem)/.92 var(--font-display); letter-spacing: -.065em; }
	.section-title em { font-family: var(--font-editorial); font-weight: 500; color: var(--color-ocean-blue); }
	.project-controls { display: flex; align-items: center; gap: .5rem; padding-bottom: .2rem; }
	.project-count { min-width: 68px; font: 500 .72rem var(--font-mono); text-align: center; color: var(--color-muted); }
	.project-button { width: 48px; height: 48px; display: grid; place-items: center; border: 1px solid var(--color-deep-navy); border-radius: 50%; background: transparent; cursor: pointer; }
	.project-button:hover:not(:disabled) { background: var(--color-ocean-blue); border-color: var(--color-ocean-blue); color: #FAFAFA; }
	.project-button:disabled { opacity: .35; cursor: default; }
	.project-rail { width: 100%; max-width: 100%; display: flex; gap: 1.25rem; overflow-x: auto; padding: .25rem max(1.5rem, calc((100vw - var(--container))/2)) 1.6rem 0; scroll-snap-type: x mandatory; scrollbar-width: none; cursor: grab; overscroll-behavior-x: contain; contain: inline-size; }
	.project-rail::-webkit-scrollbar { display: none; }
	.project-rail.dragging { cursor: grabbing; scroll-snap-type: none; user-select: none; }
	.project-card { flex: 0 0 min(72vw, 860px); display: grid; grid-template-columns: minmax(260px,.72fr) minmax(360px,1.28fr); min-height: 590px; border: 1px solid var(--color-deep-navy); background: var(--color-soft-white); scroll-snap-align: start; }
	.project-info { display: flex; flex-direction: column; padding: 1.5rem; border-right: 1px solid var(--color-line); }
	.project-index-row { display: flex; justify-content: space-between; align-items: center; }
	.project-index { font: 500 .72rem var(--font-mono); color: var(--color-ocean-blue); }
	.status { border: 1px solid var(--color-line); border-radius: 999px; padding: .28rem .55rem; font: 500 .66rem var(--font-mono); text-transform: uppercase; }
	h3 { margin-top: 3.5rem; font: 800 clamp(2.4rem,5vw,5.2rem)/.88 var(--font-display); letter-spacing: -.07em; }
	.project-copy { max-width: 32rem; margin-top: 1.3rem; color: var(--color-muted); }
	.project-role { margin-top: 1.1rem; font-size: .86rem; }
	.tags { display: flex; flex-wrap: wrap; gap: .4rem; margin-top: 1.3rem; }
	.tag { border: 1px solid var(--color-line); border-radius: 999px; padding: .28rem .55rem; font: 500 .66rem var(--font-mono); }
	.project-links { display: flex; flex-wrap: wrap; gap: .5rem; margin-top: auto; padding-top: 1.5rem; }
	.button { min-height: 48px; display: inline-flex; align-items: center; justify-content: center; border: 1px solid var(--color-deep-navy); border-radius: 2px; padding: .75rem 1.15rem; font-size: .88rem; font-weight: 700; }
	.button-primary { background: var(--color-ocean-blue); border-color: var(--color-ocean-blue); color: #FAFAFA; }
	.project-preview { position: relative; display: grid; place-items: center; overflow: hidden; background: var(--color-ice-blue); }
	.preview-shell { width: 78%; aspect-ratio: 1.32/1; border: 1px solid var(--color-deep-navy); background: #FAFAFA; box-shadow: 18px 18px 0 var(--color-ocean-blue); }
	.preview-bar { height: 36px; display: flex; align-items: center; gap: 5px; padding-inline: 10px; border-bottom: 1px solid var(--color-line); }
	.preview-bar i { width: 7px; height: 7px; border-radius: 50%; background: var(--color-ocean-blue); }
	.preview-ui { height: calc(100% - 36px); display: grid; grid-template-columns: 24% 1fr; }
	.preview-side { border-right: 1px solid var(--color-line); padding: 12px 8px; }
	.preview-side i, .preview-main i { display: block; height: 7px; margin-bottom: 9px; border-radius: 999px; background: var(--color-line); }
	.preview-main { padding: 18px; color: var(--color-deep-navy); }
	.preview-main strong { display: block; margin-bottom: 14px; font: 800 clamp(1rem,2vw,1.5rem) var(--font-display); }
	.musa-grid, .kompak-grid, .kanban { display: grid; grid-template-columns: repeat(3,1fr); gap: 7px; }
	.musa-grid i, .kompak-grid i { height: 58px; margin: 0; border: 1px solid var(--color-line); background: var(--color-ice-blue); }
	.musa-grid i:nth-child(2) { background: var(--color-ocean-blue); }
	.kompak-grid i:nth-child(3n) { background: var(--color-deep-navy); }
	.kanban i { height: 82px; margin: 0; border: 1px solid var(--color-line); background: var(--color-ice-blue); }
	.kanban i:nth-child(2) { border-top: 8px solid var(--color-ocean-blue); }
	.kanban i:nth-child(3) { border-top: 8px solid var(--color-deep-navy); }
	.preview-label { position: absolute; right: 1rem; bottom: .9rem; padding: .25rem .45rem; border: 1px solid var(--color-line); background: #FAFAFA; color: var(--color-deep-navy); font: 500 .64rem var(--font-mono); }

	@media (max-width: 1024px) { .project-card { flex-basis: min(82vw,760px); } }
	@media (max-width: 860px) { .section-heading { grid-template-columns: 1fr; gap: 1.2rem; } .project-card { flex-basis: 84vw; grid-template-columns: 1fr 1.05fr; } }
	@media (max-width: 600px) {
		.projects-section { padding-block: 4rem; }
		.projects-heading { align-items: end; }
		.section-heading { margin-bottom: 2.5rem; }
		.section-title { font-size: clamp(2.7rem,14vw,4.5rem); }
		.project-count { display: none; }
		.project-card { flex-basis: 88vw; grid-template-columns: 1fr; min-height: 0; }
		.project-info { min-height: 380px; border-right: 0; border-bottom: 1px solid var(--color-line); }
		h3 { margin-top: 2.5rem; }
		.project-preview { min-height: 290px; }
	}
</style>

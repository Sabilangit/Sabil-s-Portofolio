<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowLeft, ArrowRight, ExternalLink, GitBranch } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import { projects } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	let rail: HTMLDivElement;
	let index = $state(0);
	let dragging = $state(false);
	let kqAlt = $state(false);
	let startX = 0;
	let startLeft = 0;

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function cardStep() {
		const first = rail?.querySelector<HTMLElement>('.project-card');
		if (!first) return 0;
		const gap = parseFloat(getComputedStyle(rail).gap || '0');
		return first.getBoundingClientRect().width + gap;
	}

	function updateIndex() {
		if (!rail) return;
		const step = cardStep();
		if (!step) return;
		const atEnd = rail.scrollWidth > rail.clientWidth && rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 2;
		index = atEnd
			? projects.length - 1
			: Math.max(0, Math.min(projects.length - 1, Math.round(rail.scrollLeft / step)));
	}

	function move(direction: -1 | 1) {
		const cards = [...rail.querySelectorAll<HTMLElement>('.project-card')];
		const nextIndex = Math.max(0, Math.min(cards.length - 1, index + direction));
		const card = cards[nextIndex];
		if (!card) return;
		rail.scrollTo({
			left: card.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft,
			behavior: 'smooth'
		});
		index = nextIndex;
	}

	function dragRail(node: HTMLDivElement) {
		function handlePointerDown(event: PointerEvent) {
			if (event.pointerType === 'touch') return;
			if ((event.target as HTMLElement)?.closest('a, button')) return;
			if (node.scrollWidth <= node.clientWidth + 2) return;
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
		updateIndex();
		window.addEventListener('resize', updateIndex);
		return () => window.removeEventListener('resize', updateIndex);
	});
</script>

<section class="projects-section" id="projects" aria-labelledby="projects-title">
	<div class="wrap projects-heading">
		<div class="section-heading reveal">
			<p class="eyebrow">{t('Selected work', 'Proyek pilihan')}</p>
			<h2 class="section-title" id="projects-title">
				{t('Built to solve,', 'Dibangun untuk solusi,')}
				<em>{t('not to show off.', 'bukan sekadar pamer.')}</em>
			</h2>
		</div>
		<div class="project-controls" aria-label={t('Project navigation', 'Navigasi proyek')}>
			<span class="project-count" aria-live="polite">{String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}</span>
			<button class="project-button" type="button" aria-label={t('Previous project', 'Proyek sebelumnya')} disabled={index === 0} onclick={() => move(-1)}>
				<ArrowLeft size={17} aria-hidden="true" />
			</button>
			<button class="project-button" type="button" aria-label={t('Next project', 'Proyek berikutnya')} disabled={index === projects.length - 1} onclick={() => move(1)}>
				<ArrowRight size={17} aria-hidden="true" />
			</button>
		</div>
	</div>

	<div
		class="project-rail reveal"
		class:dragging
		bind:this={rail}
		role="region"
		aria-label={t('Selected projects', 'Proyek pilihan')}
		onscroll={updateIndex}
		use:dragRail
	>
		{#each projects as project}
			{@const isKq = project.name === 'KontribusiQ'}
			{@const activeImg = isKq && kqAlt && project.detail ? project.detail : project.image}
			<article class="project-card">
				<figure class="project-preview" class:preview-kompak={project.name === 'KOMPAK'}>
					<div class="preview-frame" class:frame-cover={isKq}>
						<img
							src={asset(activeImg.src)}
							alt={loc(activeImg.alt)}
							width={activeImg.width}
							height={activeImg.height}
							loading="lazy"
							decoding="async"
						/>
					</div>
					{#if isKq && project.detail}
						<button
							type="button"
							class="preview-switch"
							aria-pressed={kqAlt}
							onclick={() => (kqAlt = !kqAlt)}
						>
							{kqAlt ? t('Live UI', 'Antarmuka') : t('Score card', 'Kartu skor')}
						</button>
					{/if}
				</figure>

				<div class="project-info">
					<div class="project-index-row">
						<span class="project-index">{project.index} / {project.name}</span>
						<span class="status" class:status-active={project.status === 'In progress'}>
							{project.status === 'Shipped'
								? t('Shipped', 'Dirilis')
								: t('In progress', 'Dikembangkan')}
						</span>
					</div>
					<h3>{project.name}</h3>
					<p class="project-copy">{loc(project.description)}</p>
					<p class="project-role">
						<strong>{t('Role', 'Peran')}</strong> — {loc(project.role)}
					</p>
					<div class="tags">
						{#each project.tags as tag}<span class="tag">{tag}</span>{/each}
					</div>
					<div class="project-links">
						{#if project.demo}
							<a class="button button-primary" href={project.demo} target="_blank" rel="noopener noreferrer">
								<span>{t('Open live demo', 'Buka demo live')}</span>
								<ExternalLink size={13} aria-hidden="true" />
							</a>
							<a class="button button-secondary" href={project.source} target="_blank" rel="noopener noreferrer">
								<span>{t('View source', 'Lihat kode')}</span>
								<GitBranch size={13} aria-hidden="true" />
							</a>
						{:else}
							<a class="button button-primary" href={project.source} target="_blank" rel="noopener noreferrer">
								<span>{t('View source', 'Lihat kode')}</span>
								<GitBranch size={13} aria-hidden="true" />
							</a>
						{/if}
					</div>
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	.projects-section {
		overflow: hidden;
		padding-block: clamp(5rem, 9vw, 7.5rem);
	}

	.projects-heading {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: clamp(2rem, 3.5vw, 2.75rem);
	}

	.projects-heading .section-heading {
		margin: 0;
		flex: 1;
	}

	.section-heading {
		display: flex;
		align-items: center;
		gap: 1.5rem;
	}

	.eyebrow {
		flex: 0 0 130px;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--color-muted);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.eyebrow::before {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-ocean-blue);
		content: "";
	}

	.section-title {
		max-width: 17ch;
		font: 600 clamp(2.35rem, 4.2vw, 3.85rem)/1.03 var(--font-display);
		letter-spacing: -0.065em;
		text-wrap: balance;
	}

	.section-title em {
		color: var(--color-ocean-blue);
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.03em;
	}

	.project-controls {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding-bottom: 0.25rem;
	}

	.project-count {
		min-width: 54px;
		color: var(--color-muted);
		font: 500 0.66rem var(--font-mono);
		text-align: center;
	}

	.project-button {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border: 1px solid var(--color-line);
		border-radius: 50%;
		background: var(--color-surface);
		color: var(--color-deep-navy);
		cursor: pointer;
		transition: background-color var(--duration), color var(--duration), border-color var(--duration);
	}

	.project-button:hover:not(:disabled) {
		border-color: var(--color-ocean-blue);
		background: var(--color-ocean-blue);
		color: #FFFFFF;
	}

	.project-button:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.project-rail {
		width: min(var(--container), calc(100% - 3rem));
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.15rem;
		overflow-x: auto;
		margin-inline: auto;
		padding: 0.15rem 0.1rem 1.25rem;
		scrollbar-width: none;
		overscroll-behavior-x: contain;
	}

	.project-rail::-webkit-scrollbar {
		display: none;
	}

	.project-rail.dragging {
		cursor: grabbing;
		user-select: none;
	}

	.project-card {
		min-width: 0;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border: 1px solid var(--color-line);
		border-radius: 18px;
		background: var(--color-surface);
		box-shadow: 0 18px 36px -30px rgba(18, 24, 35, 0.45);
		transition: transform var(--duration) var(--ease-out), border-color var(--duration), box-shadow var(--duration);
	}

	@media (hover: hover) {
		.project-card:hover {
			transform: translateY(-3px);
			border-color: rgba(36, 102, 215, 0.3);
			box-shadow: 0 24px 44px -30px rgba(18, 24, 35, 0.55);
		}
	}

	.project-preview {
		position: relative;
		display: grid;
		place-items: center;
		overflow: hidden;
		aspect-ratio: 16 / 10.5;
		padding: 1rem;
		background: linear-gradient(145deg, #F1F5FC, #DFE9F8);
		border-bottom: 1px solid var(--color-line);
	}

	:global([data-theme='dark']) .project-preview {
		background: linear-gradient(145deg, #16243A, #1E3252);
	}

	.preview-frame {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 0;
		min-width: 0;
		overflow: hidden;
		border: 1px solid rgba(18, 24, 35, 0.14);
		border-radius: 10px;
		background: #FFFFFF;
		box-shadow: 6px 7px 0 rgba(36, 102, 215, 0.85);
	}

	.preview-kompak .preview-frame {
		background: #FCF7EE;
	}

	.preview-frame.frame-cover {
		background: #0F172A;
	}

	.preview-frame img {
		position: absolute;
		inset: 0.45rem;
		width: calc(100% - 0.9rem);
		height: calc(100% - 0.9rem);
		object-fit: contain;
		transition: transform 420ms var(--ease-out);
	}

	.preview-frame.frame-cover img {
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: top center;
	}

	@media (hover: hover) {
		.project-card:hover .preview-frame img {
			transform: scale(1.03);
		}
	}

	.preview-switch {
		position: absolute;
		right: 0.65rem;
		bottom: 0.65rem;
		padding: 0.28rem 0.58rem;
		border: 1px solid rgba(18, 24, 35, 0.16);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.94);
		color: #121823;
		font: 500 0.58rem var(--font-mono);
		letter-spacing: 0.03em;
		cursor: pointer;
		transition: background-color var(--duration), color var(--duration), border-color var(--duration);
	}

	.preview-switch:hover,
	.preview-switch[aria-pressed='true'] {
		border-color: var(--color-ocean-blue);
		background: var(--color-ocean-blue);
		color: #FFFFFF;
	}

	.project-info {
		min-width: 0;
		display: flex;
		flex: 1;
		flex-direction: column;
		padding: 1.15rem 1.2rem 1.25rem;
	}

	.project-index-row {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.4rem;
	}

	.project-index {
		color: var(--color-muted);
		font: 500 0.62rem var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.status {
		border: 1px solid var(--color-line);
		border-radius: 999px;
		padding: 0.22rem 0.5rem;
		color: var(--color-muted);
		font: 500 0.58rem var(--font-mono);
		text-transform: uppercase;
	}

	.status-active {
		border-color: rgba(36, 102, 215, 0.36);
		background: rgba(36, 102, 215, 0.08);
		color: var(--color-ocean-blue);
	}

	h3 {
		margin-top: 0.85rem;
		font: 600 clamp(1.15rem, 1.5vw, 1.42rem)/1.16 var(--font-display);
		letter-spacing: -0.035em;
	}

	.project-copy {
		margin-top: 0.55rem;
		color: var(--color-muted);
		font-size: 0.86rem;
		line-height: 1.6;
	}

	.project-role {
		margin-top: 0.7rem;
		color: var(--color-muted);
		font-size: 0.78rem;
		line-height: 1.48;
	}

	.project-role strong {
		color: var(--color-deep-navy);
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		margin-top: 0.9rem;
	}

	.tag {
		border: 1px solid var(--color-line);
		border-radius: 999px;
		padding: 0.22rem 0.5rem;
		color: var(--color-muted);
		font: 500 0.6rem var(--font-mono);
	}

	.project-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: auto;
		padding-top: 1.15rem;
	}

	.button {
		min-height: 38px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.42rem;
		border: 1px solid var(--color-line);
		border-radius: 999px;
		padding: 0.52rem 0.88rem;
		background: transparent;
		color: var(--color-deep-navy);
		font-size: 0.76rem;
		font-weight: 600;
		transition: transform var(--duration) var(--ease-out), background-color var(--duration), color var(--duration), border-color var(--duration);
	}

	.button-primary {
		border-color: var(--color-ocean-blue);
		background: var(--color-ocean-blue);
		color: #FFFFFF;
	}

	.button-primary:hover {
		filter: brightness(1.06);
		transform: translateY(-1px);
	}

	.button-secondary {
		border-color: var(--color-line-strong);
		color: var(--color-deep-navy);
	}

	.button-secondary:hover {
		border-color: var(--color-ocean-blue);
		color: var(--color-ocean-blue);
		transform: translateY(-1px);
	}

	@media (min-width: 1025px) {
		.project-controls {
			display: none;
		}
	}

	@media (max-width: 1024px) {
		.projects-section {
			padding-block: 4.5rem;
		}

		.section-heading {
			gap: 1rem;
		}

		.eyebrow {
			flex-basis: 100px;
		}

		.project-rail {
			display: flex;
			width: calc(100% - 2rem);
			gap: 0.9rem;
			padding-inline: 0.1rem;
			scroll-snap-type: x mandatory;
		}

		.project-card {
			flex: 0 0 48%;
			scroll-snap-align: start;
		}
	}

	@media (max-width: 600px) {
		.projects-section {
			padding-block: 4rem;
		}

		.projects-heading {
			align-items: flex-start;
		}

		.section-heading {
			display: block;
		}

		.eyebrow {
			margin-bottom: 0.75rem;
		}

		.section-title {
			max-width: 15ch;
			font-size: clamp(2.15rem, 10vw, 3rem);
		}

		.project-count {
			display: none;
		}

		.project-rail {
			width: calc(100% - 2rem);
			gap: 0.75rem;
		}

		.project-card {
			flex-basis: 86%;
		}
	}
</style>

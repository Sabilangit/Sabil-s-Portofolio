<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, X } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { projects, type Project } from '#lib/data';
	import { pauseSmoothScroll, resumeSmoothScroll } from '#lib/scroll';
	import { ui, t } from '#lib/ui.svelte';

	let sectionEl = $state<HTMLElement | null>(null);
	let railEl = $state<HTMLDivElement | null>(null);
	let activeSlide = $state(0);
	let openIndex = $state<number | null>(null);

	const activeProject = $derived(openIndex !== null ? projects[openIndex] : null);

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function mediaCaption(project: Project) {
		if (project.name === 'KontribusiQ') return t('Web app showcase', 'Pratinjau aplikasi web');
		if (project.name === 'MUSA') return t('Android app showcase', 'Pratinjau aplikasi Android');
		return t('Offline AAC showcase', 'Pratinjau aplikasi offline');
	}

	function mediaMeta(project: Project) {
		if (project.name === 'KontribusiQ') return '40 / 20 / 40 · PDF & Excel';
		if (project.name === 'MUSA') return t('9 denominations · Audio', '9 nominal Rupiah · Audio');
		return t('8 categories · PIN Parent Area', '8 kategori · Area Orang Tua PIN');
	}

	function handleRailScroll() {
		if (!railEl) return;
		const cards = Array.from(railEl.querySelectorAll<HTMLElement>('.project-card'));
		if (!cards.length) return;
		const railRect = railEl.getBoundingClientRect();
		const railCenter = railRect.left + railRect.width / 2;
		let closest = 0;
		let minDist = Infinity;
		cards.forEach((card, idx) => {
			const rect = card.getBoundingClientRect();
			const cardCenter = rect.left + rect.width / 2;
			const dist = Math.abs(cardCenter - railCenter);
			if (dist < minDist) {
				minDist = dist;
				closest = idx;
			}
		});
		activeSlide = closest;
	}

	function scrollToSlide(index: number) {
		if (!railEl) return;
		const clamped = Math.max(0, Math.min(projects.length - 1, index));
		const cards = railEl.querySelectorAll<HTMLElement>('.project-card');
		const target = cards[clamped];
		if (!target) return;
		const targetLeft = target.offsetLeft - (railEl.clientWidth - target.clientWidth) / 2;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		railEl.scrollTo({
			left: Math.max(0, targetLeft),
			behavior: reduced ? 'auto' : 'smooth'
		});
		activeSlide = clamped;
	}

	/**
	 * When the horizontal carousel is active (mobile / narrow viewports),
	 * scroll the Projects section into view and center the requested project card.
	 * Returns true if carousel scrolling was handled, false for desktop grid mode.
	 */
	export function focusProject(projectIndex: string): boolean {
		const idx = projects.findIndex((p) => p.index === projectIndex);
		if (idx === -1 || !railEl) return false;
		const isHorizontalCarousel = railEl.scrollWidth > railEl.clientWidth + 4;
		if (!isHorizontalCarousel) return false;

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		sectionEl?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
		scrollToSlide(idx);
		return true;
	}

	onMount(() => {
		const syncFromHash = () => {
			const match = window.location.hash.match(/^#project-(\d+)$/);
			if (!match) return;
			const idx = projects.findIndex((p) => p.index === match[1]);
			if (idx !== -1 && railEl && railEl.scrollWidth > railEl.clientWidth + 4) {
				scrollToSlide(idx);
			}
		};

		syncFromHash();
		window.addEventListener('hashchange', syncFromHash);
		return () => window.removeEventListener('hashchange', syncFromHash);
	});

	function openCaseStudy(idx: number) {
		openIndex = idx;
	}

	function closeCaseStudy() {
		openIndex = null;
	}

	$effect(() => {
		if (openIndex === null) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		pauseSmoothScroll();

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				openIndex = null;
			} else if (e.key === 'ArrowRight' && openIndex !== null && openIndex < projects.length - 1) {
				openIndex += 1;
			} else if (e.key === 'ArrowLeft' && openIndex !== null && openIndex > 0) {
				openIndex -= 1;
			}
		};

		window.addEventListener('keydown', onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			resumeSmoothScroll();
			window.removeEventListener('keydown', onKeyDown);
		};
	});
</script>

<section class="projects-section" id="projects" bind:this={sectionEl} aria-labelledby="projects-title">
	<div class="wrap">
		<div class="projects-head reveal">
			<div class="section-heading">
				<p class="eyebrow">{t('Selected work', 'Proyek pilihan')}</p>
				<h2 class="section-title" id="projects-title">
					Built to solve,
					<em>not to show off.</em>
				</h2>
			</div>
			<p class="projects-lead">
				{t(
					'A full-stack web application with a live demo, alongside two shipped mobile apps built for children with special needs.',
					'Satu aplikasi web full-stack yang sudah bisa dicoba langsung, bersama dua aplikasi Android untuk anak berkebutuhan khusus yang telah selesai diserahkan ke klien.'
				)}
			</p>
		</div>

		<!-- Ordered 01 -> 02 -> 03: Desktop spotlight + pair, Mobile horizontal swipe carousel -->
		<div
			class="projects-rail reveal"
			bind:this={railEl}
			onscroll={handleRailScroll}
			role="region"
			aria-label={t('Project showcase list', 'Daftar proyek pilihan')}
		>
			{#each projects as project, idx}
				{@const isFeatured = idx === 0}
				<article
					class="project-card"
					class:is-featured={isFeatured}
					id={`project-${project.index}`}
				>
					<div class="card-media">
						<figure class="card-stage">
							<button
								type="button"
								class="card-viewport"
								onclick={() => openCaseStudy(idx)}
								aria-label={`${t('Read case study for', 'Baca detail proyek')} ${project.name}`}
							>
								<img
									class="card-img"
									src={asset(project.image.src)}
									alt={loc(project.image.alt)}
									width={project.image.width}
									height={project.image.height}
									loading="lazy"
									decoding="async"
								/>
							</button>
						</figure>

						<div class="media-bar">
							<span class="media-caption">{mediaCaption(project)}</span>
							<span class="media-meta">{mediaMeta(project)}</span>
						</div>
					</div>

					<div class="card-body">
						<div class="card-meta-row">
							<span class="card-index">
								{project.index} /
								{isFeatured
									? t('Featured web app', 'Aplikasi web utama')
									: t('Android app', 'Aplikasi Android')}
							</span>
							{#if project.status === 'In progress'}
								<span class="status status-live">
									<span class="status-dot" aria-hidden="true"></span>
									{t('In progress · Live demo', 'Aktif dikembangkan · Live demo')}
								</span>
							{:else}
								<span class="status">{t('Shipped to client', 'Selesai untuk klien')}</span>
							{/if}
						</div>

						<h3 class="card-title">{project.name}</h3>
						<p class="card-copy">{loc(project.description)}</p>

						{#if isFeatured}
							<dl class="card-specs">
								<div class="spec-item">
									<dt>{t('Role', 'Peran')}</dt>
									<dd>{loc(project.role)}</dd>
								</div>
								<div class="spec-item">
									<dt>{t('Platform', 'Platform')}</dt>
									<dd>{t('Full-stack web application', 'Aplikasi web full-stack')}</dd>
								</div>
							</dl>
						{:else}
							<p class="card-role">
								<strong>{t('Role', 'Peran')}</strong> — {loc(project.role)}
							</p>
						{/if}

						<div class="tags">
							{#each project.tags as tag}<span class="tag">{tag}</span>{/each}
						</div>

						<div class="card-actions">
							{#if project.demo}
								<a class="btn btn-primary" href={project.demo} target="_blank" rel="noopener noreferrer">
									<span>{t('Open live demo', 'Buka live demo')}</span>
									<ExternalLink size={14} aria-hidden="true" />
								</a>
							{/if}
							<button type="button" class="btn btn-detail" onclick={() => openCaseStudy(idx)}>
								<span>{t('Case study', 'Lihat detail')}</span>
								<ArrowUpRight size={14} aria-hidden="true" />
							</button>
							<a class="btn btn-secondary" href={project.source} target="_blank" rel="noopener noreferrer">
								<span>{t('Source', 'Kode')}</span>
								<BrandIcon name="github" size={14} />
							</a>
						</div>
					</div>
				</article>
			{/each}
		</div>

		<!-- Mobile swipe controls & 01 / 03 indicator -->
		<div class="rail-controls" aria-label={t('Project slider controls', 'Kontrol geser proyek')}>
			<span class="rail-counter">
				<strong>{String(activeSlide + 1).padStart(2, '0')}</strong>
				<span class="rail-slash">/</span>
				<span>{String(projects.length).padStart(2, '0')}</span>
				<span class="rail-hint">· {t('Swipe', 'Geser')}</span>
			</span>

			<div class="rail-dots" role="tablist" aria-label={t('Select project', 'Pilih proyek')}>
				{#each projects as project, idx}
					<button
						type="button"
						class="rail-dot"
						class:is-active={activeSlide === idx}
						aria-label={`${project.index} ${project.name}`}
						aria-current={activeSlide === idx ? 'true' : undefined}
						onclick={() => scrollToSlide(idx)}
					></button>
				{/each}
			</div>

			<div class="rail-nav">
				<button
					type="button"
					class="rail-arrow"
					aria-label={t('Previous project', 'Proyek sebelumnya')}
					disabled={activeSlide === 0}
					onclick={() => scrollToSlide(activeSlide - 1)}
				>
					<ChevronLeft size={16} aria-hidden="true" />
				</button>
				<button
					type="button"
					class="rail-arrow"
					aria-label={t('Next project', 'Proyek berikutnya')}
					disabled={activeSlide === projects.length - 1}
					onclick={() => scrollToSlide(activeSlide + 1)}
				>
					<ChevronRight size={16} aria-hidden="true" />
				</button>
			</div>
		</div>
	</div>
</section>

<!-- Accessible Case Study Modal / Mobile Sheet -->
{#if activeProject && openIndex !== null}
	<div
		class="case-backdrop"
		role="presentation"
		onclick={(e) => {
			if (e.target === e.currentTarget) closeCaseStudy();
		}}
	>
		<div
			class="case-dialog"
			role="dialog"
			aria-modal="true"
			aria-labelledby="case-study-title"
		>
			<div class="case-top">
				<div class="case-top-meta">
					<span class="card-index">{activeProject.index} / {loc(activeProject.kind)}</span>
				</div>
				<div class="case-top-actions">
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Previous project', 'Proyek sebelumnya')}
						disabled={openIndex === 0}
						onclick={() => (openIndex = Math.max(0, (openIndex ?? 0) - 1))}
					>
						<ChevronLeft size={16} aria-hidden="true" />
					</button>
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Next project', 'Proyek berikutnya')}
						disabled={openIndex === projects.length - 1}
						onclick={() => (openIndex = Math.min(projects.length - 1, (openIndex ?? 0) + 1))}
					>
						<ChevronRight size={16} aria-hidden="true" />
					</button>
					<button
						type="button"
						class="case-icon-btn case-close"
						aria-label={t('Close case study', 'Tutup detail proyek')}
						onclick={closeCaseStudy}
					>
						<X size={17} aria-hidden="true" />
					</button>
				</div>
			</div>

			<div class="case-content" data-lenis-prevent>
				<div class="case-hero-media">
					<img
						src={asset(activeProject.image.src)}
						alt={loc(activeProject.image.alt)}
						width={activeProject.image.width}
						height={activeProject.image.height}
					/>
				</div>

				<div class="case-header">
					<div class="case-title-row">
						<h3 id="case-study-title" class="case-title">{activeProject.name}</h3>
						{#if activeProject.status === 'In progress'}
							<span class="status status-live">
								<span class="status-dot" aria-hidden="true"></span>
								{t('In progress · Live demo', 'Aktif dikembangkan · Live demo')}
							</span>
						{:else}
							<span class="status">{t('Shipped to client', 'Selesai untuk klien')}</span>
						{/if}
					</div>
					<p class="case-role">
						<strong>{t('Role', 'Peran')}</strong> — {loc(activeProject.role)}
					</p>
				</div>

				<div class="case-grid">
					<section class="case-block">
						<p class="case-label">01 · {t('Problem', 'Masalah')}</p>
						<p class="case-text">{loc(activeProject.caseStudy.problem)}</p>
					</section>

					<section class="case-block">
						<p class="case-label">02 · {t('Approach', 'Pendekatan')}</p>
						<p class="case-text">{loc(activeProject.caseStudy.approach)}</p>
					</section>
				</div>

				<section class="case-block case-highlights">
					<p class="case-label">03 · {t('Key highlights', 'Poin utama')}</p>
					<ul class="case-list">
						{#each activeProject.caseStudy.highlights as item}
							<li>{loc(item)}</li>
						{/each}
					</ul>
				</section>

				<section class="case-block case-outcome">
					<p class="case-label">04 · {t('Outcome', 'Hasil')}</p>
					<p class="case-text">{loc(activeProject.caseStudy.outcome)}</p>
				</section>

				<div class="case-foot">
					<div class="tags case-tags">
						{#each activeProject.tags as tag}<span class="tag">{tag}</span>{/each}
					</div>

					<div class="case-links">
						{#if activeProject.demo}
							<a class="btn btn-primary" href={activeProject.demo} target="_blank" rel="noopener noreferrer">
								<span>{t('Open live demo', 'Buka live demo')}</span>
								<ExternalLink size={14} aria-hidden="true" />
							</a>
						{/if}
						<a class="btn btn-secondary" href={activeProject.source} target="_blank" rel="noopener noreferrer">
							<span>{t('View source on GitHub', 'Lihat kode di GitHub')}</span>
							<BrandIcon name="github" size={14} />
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.projects-section {
		position: relative;
		isolation: isolate;
		overflow: clip;
		padding-block: clamp(4.5rem, 8vw, 7rem) clamp(5rem, 8.5vw, 7.5rem);
		background: transparent;
	}

	.projects-section::before {
		content: "";
		position: absolute;
		z-index: -1;
		inset: 0 -10% auto -10%;
		height: 480px;
		background: radial-gradient(
			ellipse 62% 68% at 86% 48%,
			rgba(220, 231, 255, 0.48) 0%,
			rgba(220, 231, 255, 0.14) 48%,
			transparent 76%
		);
		-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 38%, #000 100%);
		mask-image: linear-gradient(180deg, transparent 0%, #000 38%, #000 100%);
		pointer-events: none;
	}

	:global([data-theme='dark']) .projects-section::before {
		background: radial-gradient(
			ellipse 62% 68% at 86% 48%,
			rgba(29, 78, 216, 0.14) 0%,
			transparent 74%
		);
	}

	.projects-head {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		align-items: end;
		gap: clamp(1.5rem, 4vw, 3.5rem);
		margin-bottom: clamp(2.5rem, 4.5vw, 3.5rem);
	}

	.section-heading {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--color-text-muted);
		font: 500 0.68rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.eyebrow::before {
		content: "";
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-accent);
	}

	.section-title {
		font: 600 clamp(2.3rem, 4.2vw, 3.65rem)/1.03 var(--font-display);
		letter-spacing: -0.055em;
		color: var(--color-text);
	}

	.section-title em {
		color: var(--color-accent);
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.025em;
	}

	.projects-lead {
		color: var(--color-text-muted);
		font-size: 0.96rem;
		line-height: 1.66;
		max-width: 44ch;
		justify-self: end;
	}

	/* Desktop Grid: 01 full-width spotlight, 02 & 03 balanced side-by-side */
	.projects-rail {
		position: relative;
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.35rem;
	}

	.project-card {
		display: flex;
		flex-direction: column;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		overflow: hidden;
		box-shadow: 0 18px 40px -34px rgba(15, 23, 42, 0.32);
		transition: border-color var(--duration), box-shadow var(--duration), transform var(--duration) var(--ease-out);
		scroll-margin-top: 6rem;
	}

	.project-card.is-featured {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1.28fr) minmax(0, 0.82fr);
		box-shadow: 0 20px 44px -34px rgba(15, 23, 42, 0.34);
	}

	@media (hover: hover) {
		.project-card:hover {
			border-color: var(--color-border-strong);
			box-shadow: 0 24px 48px -32px rgba(15, 23, 42, 0.4);
		}

		.project-card:not(.is-featured):hover {
			transform: translateY(-2px);
		}
	}

	.card-media {
		display: flex;
		flex-direction: column;
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
	}

	.project-card.is-featured .card-media {
		border-bottom: 0;
		border-right: 1px solid var(--color-border);
	}

	.card-stage {
		padding: clamp(0.85rem, 1.8vw, 1.25rem);
		flex: 1;
		display: flex;
		align-items: center;
	}

	.project-card.is-featured .card-stage {
		padding: clamp(0.9rem, 2vw, 1.4rem);
	}

	.card-viewport {
		position: relative;
		display: block;
		width: 100%;
		padding: 0;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border: 1px solid var(--color-border);
		border-radius: 12px;
		background: var(--color-surface);
		box-shadow: 0 12px 26px -22px rgba(11, 18, 33, 0.4);
		cursor: pointer;
	}

	.card-viewport:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 3px;
	}

	.project-card.is-featured .card-viewport {
		background: #0B1221;
		box-shadow: 0 14px 30px -22px rgba(11, 18, 33, 0.45);
	}

	.card-img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		transition: transform 520ms var(--ease-out);
	}

	@media (hover: hover) {
		.project-card:hover .card-img {
			transform: scale(1.018);
		}
	}

	.media-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding: 0.72rem clamp(1rem, 2vw, 1.45rem);
		border-top: 1px solid var(--color-border);
		background: var(--color-surface);
	}

	.media-caption,
	.media-meta {
		color: var(--color-text-muted);
		font: 500 0.64rem var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.card-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: clamp(1.3rem, 2.5vw, 1.75rem);
	}

	.project-card.is-featured .card-body {
		padding: clamp(1.5rem, 3vw, 2.25rem);
	}

	.card-meta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.card-index {
		color: var(--color-text-muted);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}

	.status {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.24rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: var(--color-bg);
		color: var(--color-text-muted);
		font: 500 0.62rem var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.03em;
	}

	.status-live {
		border-color: rgba(29, 78, 216, 0.3);
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}

	.status-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
	}

	.card-title {
		margin-top: 0.85rem;
		font: 600 clamp(1.35rem, 2vw, 1.7rem)/1.14 var(--font-display);
		letter-spacing: -0.035em;
	}

	.project-card.is-featured .card-title {
		margin-top: 0.9rem;
		font: 600 clamp(1.75rem, 2.6vw, 2.35rem)/1.08 var(--font-display);
		letter-spacing: -0.04em;
	}

	.card-copy {
		margin-top: 0.6rem;
		color: var(--color-text-muted);
		font-size: 0.92rem;
		line-height: 1.62;
	}

	.card-specs {
		margin-top: 1.25rem;
		border-top: 1px solid var(--color-border);
	}

	.spec-item {
		display: grid;
		grid-template-columns: 5.5rem 1fr;
		gap: 0.75rem;
		padding-block: 0.65rem;
		border-bottom: 1px solid var(--color-border);
		font-size: 0.84rem;
		align-items: baseline;
	}

	.spec-item dt {
		color: var(--color-text-muted);
		font: 500 0.64rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.spec-item dd {
		color: var(--color-text);
		font-weight: 500;
	}

	.card-role {
		margin-top: 0.85rem;
		color: var(--color-text-muted);
		font-size: 0.83rem;
		line-height: 1.5;
	}

	.card-role strong {
		color: var(--color-text);
		font-weight: 600;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.38rem;
		margin-top: 1.1rem;
	}

	.tag {
		padding: 0.25rem 0.58rem;
		border: 1px solid var(--color-border);
		border-radius: 999px;
		background: var(--color-bg);
		color: var(--color-text-muted);
		font: 500 0.64rem var(--font-mono);
	}

	.card-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
		margin-top: auto;
		padding-top: 1.35rem;
	}

	.btn {
		min-height: 42px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.56rem 1.05rem;
		border-radius: 999px;
		border: 1px solid var(--color-border-strong);
		font-size: 0.82rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration),
			color var(--duration);
	}

	.btn:hover {
		transform: translateY(-1px);
	}

	.btn-primary {
		border-color: var(--color-accent);
		background: var(--color-accent);
		color: #FFFFFF;
	}

	.btn-primary:hover {
		border-color: var(--color-accent-hover);
		background: var(--color-accent-hover);
	}

	.btn-detail {
		border-color: rgba(29, 78, 216, 0.28);
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}

	.btn-detail:hover {
		border-color: var(--color-accent);
		background: var(--color-accent);
		color: #FFFFFF;
	}

	.btn-secondary {
		background: transparent;
		color: var(--color-text);
	}

	.btn-secondary:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	/* Mobile-only horizontal swipe bar */
	.rail-controls {
		display: none;
	}

	/* ==========================================================
	   CASE STUDY MODAL / SHEET
	   ========================================================== */
	.case-backdrop {
		position: fixed;
		inset: 0;
		z-index: 120;
		display: grid;
		place-items: center;
		padding: clamp(0.75rem, 3vw, 2rem);
		background: rgba(8, 14, 26, 0.72);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		animation: caseFade 200ms var(--ease-out);
	}

	.case-dialog {
		width: min(780px, 100%);
		max-height: min(90svh, 880px);
		display: flex;
		flex-direction: column;
		border: 1px solid var(--color-border-strong);
		border-radius: 22px;
		background: var(--color-surface);
		color: var(--color-text);
		overflow: hidden;
		box-shadow: 0 32px 80px -24px rgba(4, 9, 20, 0.62);
		animation: caseRise 240ms var(--ease-out);
	}

	@keyframes caseFade {
		from { opacity: 0; }
		to { opacity: 1; }
	}

	@keyframes caseRise {
		from { opacity: 0; transform: translateY(14px) scale(0.985); }
		to { opacity: 1; transform: translateY(0) scale(1); }
	}

	.case-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.9rem clamp(1.1rem, 2.5vw, 1.75rem);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface);
		flex-shrink: 0;
	}

	.case-top-actions {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
	}

	.case-icon-btn {
		width: 38px;
		height: 38px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text);
		cursor: pointer;
		transition: border-color var(--duration), color var(--duration), background-color var(--duration), opacity var(--duration);
	}

	.case-icon-btn:hover:not(:disabled) {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.case-icon-btn:disabled {
		opacity: 0.35;
		cursor: default;
	}

	.case-close {
		margin-left: 0.25rem;
	}

	.case-content {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: clamp(1.1rem, 2.6vw, 1.85rem);
	}

	.case-content > * + * {
		margin-top: 1.35rem;
	}

	.case-hero-media {
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: 14px;
		overflow: hidden;
		border: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}

	.case-hero-media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.case-header {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.case-title-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.case-title {
		font: 600 clamp(1.65rem, 3vw, 2.2rem)/1.08 var(--font-display);
		letter-spacing: -0.04em;
	}

	.case-role {
		color: var(--color-text-muted);
		font-size: 0.88rem;
	}

	.case-role strong {
		color: var(--color-text);
		font-weight: 600;
	}

	.case-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	.case-block {
		padding: 1.1rem 1.2rem;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		background: var(--color-bg);
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.case-label {
		color: var(--color-accent);
		font: 500 0.65rem var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.case-text {
		color: var(--color-text);
		font-size: 0.91rem;
		line-height: 1.64;
	}

	.case-list {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		list-style: none;
	}

	.case-list li {
		position: relative;
		padding-left: 1rem;
		color: var(--color-text);
		font-size: 0.9rem;
		line-height: 1.6;
	}

	.case-list li::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0.62em;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: var(--color-accent);
	}

	.case-outcome {
		background: var(--color-bg-secondary);
	}

	.case-foot {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding-top: 0.25rem;
		border-top: 1px solid var(--color-border);
	}

	.case-tags {
		margin-top: 0.75rem;
	}

	.case-links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.6rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.case-backdrop,
		.case-dialog {
			animation: none;
		}
	}

	@media (max-width: 1024px) {
		.projects-head {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.projects-lead {
			justify-self: start;
		}

		.project-card.is-featured {
			grid-template-columns: 1fr;
		}

		.project-card.is-featured .card-media {
			border-right: 0;
			border-bottom: 1px solid var(--color-border);
		}
	}

	@media (max-width: 760px) {
		.projects-rail {
			display: flex;
			flex-direction: row;
			align-items: stretch;
			gap: 0.9rem;
			overflow-x: auto;
			overscroll-behavior-x: contain;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: 1rem;
			margin-inline: -1rem;
			padding: 0.15rem 1rem 0.75rem;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
		}

		.projects-rail::-webkit-scrollbar {
			display: none;
		}

		.project-card,
		.project-card.is-featured {
			flex: 0 0 86%;
			display: flex;
			flex-direction: column;
			scroll-snap-align: center;
		}

		.project-card.is-featured .card-stage {
			flex: 0 0 auto;
			padding: 0.85rem;
		}

		.project-card.is-featured .card-body {
			padding: 1.25rem;
		}

		.project-card.is-featured .card-title {
			font-size: 1.45rem;
		}

		.card-body {
			padding: 1.25rem;
		}

		.card-specs {
			display: none;
		}

		.rail-controls {
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 0.75rem;
			margin-top: 0.5rem;
		}

		.rail-counter {
			display: inline-flex;
			align-items: center;
			gap: 0.25rem;
			color: var(--color-text-muted);
			font: 500 0.7rem var(--font-mono);
			letter-spacing: 0.05em;
			text-transform: uppercase;
			font-variant-numeric: tabular-nums;
		}

		.rail-counter strong {
			color: var(--color-text);
			font-weight: 600;
		}

		.rail-slash,
		.rail-hint {
			opacity: 0.72;
		}

		.rail-dots {
			display: inline-flex;
			align-items: center;
			gap: 0.42rem;
		}

		.rail-dot {
			width: 8px;
			height: 8px;
			padding: 0;
			border: 0;
			border-radius: 999px;
			background: var(--color-border-strong);
			cursor: pointer;
			transition: width var(--duration) var(--ease-out), background-color var(--duration);
		}

		.rail-dot.is-active {
			width: 24px;
			background: var(--color-accent);
		}

		.rail-nav {
			display: inline-flex;
			align-items: center;
			gap: 0.4rem;
		}

		.rail-arrow {
			width: 38px;
			height: 38px;
			display: grid;
			place-items: center;
			border-radius: 50%;
			border: 1px solid var(--color-border);
			background: var(--color-surface);
			color: var(--color-text);
			cursor: pointer;
			transition: border-color var(--duration), color var(--duration), opacity var(--duration);
		}

		.rail-arrow:hover:not(:disabled) {
			border-color: var(--color-accent);
			color: var(--color-accent);
		}

		.rail-arrow:disabled {
			opacity: 0.35;
			cursor: default;
		}
	}

	@media (max-width: 640px) {
		.case-backdrop {
			align-items: end;
			padding: 0;
		}

		.case-dialog {
			max-height: 92svh;
			border-radius: 20px 20px 0 0;
			border-bottom: 0;
		}

		.case-grid {
			grid-template-columns: 1fr;
		}

		.case-links {
			flex-direction: column;
		}

		.case-links .btn {
			width: 100%;
		}
	}

	@media (max-width: 520px) {
		.projects-section {
			padding-block: 4rem;
		}

		.card-actions {
			flex-direction: column;
		}

		.btn {
			width: 100%;
		}
	}
</style>

<script lang="ts">
	import { tick } from 'svelte';
	import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, X } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { contact, projects } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	let openIndex = $state<number | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let lastFocusedEl: HTMLElement | null = null;

	const activeProject = $derived(openIndex !== null ? projects[openIndex] : null);

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	export function openProject(idx: number) {
		if (idx < 0 || idx >= projects.length) return;
		lastFocusedEl = document.activeElement as HTMLElement | null;
		openIndex = idx;
	}

	export function focusProject(projectIndex: string): boolean {
		const idx = projects.findIndex((p) => p.index === projectIndex);
		if (idx === -1) return false;
		const card = document.getElementById(`project-${projectIndex}`);
		if (card) {
			card.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return true;
		}
		return false;
	}

	function closeCaseStudy() {
		openIndex = null;
		lastFocusedEl?.focus?.();
		lastFocusedEl = null;
	}

	$effect(() => {
		if (openIndex === null) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		tick().then(() => {
			closeBtnEl?.focus();
		});

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				closeCaseStudy();
			} else if (e.key === 'ArrowRight' && openIndex !== null && openIndex < projects.length - 1) {
				openIndex += 1;
			} else if (e.key === 'ArrowLeft' && openIndex !== null && openIndex > 0) {
				openIndex -= 1;
			}
		};

		window.addEventListener('keydown', onKeyDown);
		return () => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener('keydown', onKeyDown);
		};
	});
</script>

<section class="work-section" id="projects" aria-labelledby="projects-title">
	<div class="wrap">
		<div class="work-head reveal-block">
			<div class="work-head-left">
				<p class="eyebrow">
					<span class="eyebrow-mark" aria-hidden="true"></span>
					<span>{t('Selected work', 'Proyek pilihan')}</span>
				</p>
				<h2 class="section-h2" id="projects-title">
					{t('Real software for real needs.', 'Produk nyata untuk kebutuhan nyata.')}
				</h2>
			</div>

			<div class="work-head-right">
				<p class="work-lead">
					{t(
						'One live full-stack web application and two shipped Android apps for children with special needs. Every card opens a full case study.',
						'Satu aplikasi web full-stack yang sudah live dan dua aplikasi Android untuk anak berkebutuhan khusus yang telah diserahkan ke klien. Setiap kartu membuka studi kasus lengkap.'
					)}
				</p>
				<a
					class="arrow-link"
					href={contact.github}
					target="_blank"
					rel="noopener noreferrer"
				>
					<span>{t('View GitHub profile', 'Lihat profil GitHub')}</span>
					<ArrowRight size={15} aria-hidden="true" />
				</a>
			</div>
		</div>

		<div class="work-grid">
			{#each projects as project, idx}
				{@const isFeatured = idx === 0}
				<article
					class="folder-card reveal-block"
					class:is-featured={isFeatured}
					id={`project-${project.index}`}
					style={`--reveal-delay: ${idx * 80}ms;`}
				>
					<div class="folder-stage">
						<button
							type="button"
							class="folder-media-btn"
							onclick={() => openProject(idx)}
							aria-label={`${t('Read case study for', 'Baca studi kasus')} ${project.name}`}
						>
							<img
								src={asset(project.image.src)}
								alt={loc(project.image.alt)}
								width={project.image.width}
								height={project.image.height}
								loading="lazy"
								decoding="async"
							/>
						</button>
					</div>

					<div class="folder-sleeve">
						<div class="folder-tab-row">
							<span class="folder-index">{project.index} · {loc(project.kind)}</span>
							{#if project.status === 'In progress'}
								<span class="status-pill status-live">
									<span class="status-live-dot" aria-hidden="true"></span>
									{t('Live demo', 'Live demo')}
								</span>
							{:else}
								<span class="status-pill">{t('Shipped', 'Selesai')}</span>
							{/if}
						</div>

						<div class="folder-main">
							<h3 class="folder-title">{project.name}</h3>
							<p class="folder-desc">{loc(project.description)}</p>
						</div>

						<ul class="folder-tags" aria-label={t('Technologies', 'Teknologi')}>
							{#each project.tags.slice(0, isFeatured ? 7 : 5) as tag}
								<li class="folder-tag">{tag}</li>
							{/each}
						</ul>

						<div class="folder-foot">
							<div class="folder-links">
								{#if project.demo}
									<a
										class="btn-demo"
										href={project.demo}
										target="_blank"
										rel="noopener noreferrer"
									>
										<span>{t('Open live demo', 'Buka live demo')}</span>
										<ExternalLink size={14} aria-hidden="true" />
									</a>
								{/if}
								<a
									class="btn-source"
									href={project.source}
									target="_blank"
									rel="noopener noreferrer"
								>
									<BrandIcon name="github" size={14} />
									<span>{t('Source code', 'Kode sumber')}</span>
								</a>
							</div>

							<button
								type="button"
								class="folder-orb-btn"
								onclick={() => openProject(idx)}
								aria-label={`${t('Open case study for', 'Buka studi kasus')} ${project.name}`}
								title={t('Open case study', 'Buka studi kasus')}
							>
								<ArrowRight size={17} aria-hidden="true" />
							</button>
						</div>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<!-- Accessible Case Study Dialog -->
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
				<span class="case-index">{activeProject.index} / {loc(activeProject.kind)}</span>
				<div class="case-top-actions">
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Previous project', 'Proyek sebelumnya')}
						disabled={openIndex === 0}
						onclick={() => (openIndex = Math.max(0, (openIndex ?? 0) - 1))}
					>
						<ChevronLeft size={17} aria-hidden="true" />
					</button>
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Next project', 'Proyek berikutnya')}
						disabled={openIndex === projects.length - 1}
						onclick={() => (openIndex = Math.min(projects.length - 1, (openIndex ?? 0) + 1))}
					>
						<ChevronRight size={17} aria-hidden="true" />
					</button>
					<button
						type="button"
						class="case-icon-btn case-close-btn"
						bind:this={closeBtnEl}
						aria-label={t('Close case study', 'Tutup studi kasus')}
						onclick={closeCaseStudy}
					>
						<X size={18} aria-hidden="true" />
					</button>
				</div>
			</div>

			<div class="case-body">
				<div class="case-hero">
					<div class="case-hero-copy">
						<h3 id="case-study-title" class="case-title">{activeProject.name}</h3>
						<p class="case-summary">{loc(activeProject.description)}</p>
						<p class="case-role">
							<span>{t('Role', 'Peran')}</span>
							<strong>{loc(activeProject.role)}</strong>
						</p>
					</div>
					<div class="case-media">
						<img
							src={asset(activeProject.image.src)}
							alt={loc(activeProject.image.alt)}
							width={activeProject.image.width}
							height={activeProject.image.height}
						/>
					</div>
				</div>

				<div class="case-details">
					<div class="case-block">
						<h4>{t('Problem', 'Masalah')}</h4>
						<p>{loc(activeProject.caseStudy.problem)}</p>
					</div>
					<div class="case-block">
						<h4>{t('Approach', 'Pendekatan')}</h4>
						<p>{loc(activeProject.caseStudy.approach)}</p>
					</div>
				</div>

				<div class="case-highlights">
					<h4>{t('Key implementation highlights', 'Poin utama implementasi')}</h4>
					<ul>
						{#each activeProject.caseStudy.highlights as item}
							<li>{loc(item)}</li>
						{/each}
					</ul>
				</div>

				<div class="case-outcome">
					<h4>{t('Outcome', 'Hasil')}</h4>
					<p>{loc(activeProject.caseStudy.outcome)}</p>
				</div>

				<div class="case-footer">
					<ul class="folder-tags" aria-label={t('Tech stack', 'Teknologi')}>
						{#each activeProject.tags as tag}
							<li class="folder-tag">{tag}</li>
						{/each}
					</ul>

					<div class="case-cta-row">
						{#if activeProject.demo}
							<a class="pill-cta" href={activeProject.demo} target="_blank" rel="noopener noreferrer">
								<span class="pill-cta-label">{t('Open live demo', 'Buka live demo')}</span>
								<span class="pill-cta-orb" aria-hidden="true">
									<ExternalLink size={16} />
								</span>
							</a>
						{/if}
						<a
							class="btn-source case-source-btn"
							href={activeProject.source}
							target="_blank"
							rel="noopener noreferrer"
						>
							<BrandIcon name="github" size={15} />
							<span>{t('View on GitHub', 'Lihat di GitHub')}</span>
						</a>
					</div>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.work-section {
		padding-block: clamp(4.5rem, 8vw, 7.5rem);
		background: var(--color-bg);
	}

	.work-head {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
		gap: clamp(1.5rem, 4vw, 4rem);
		align-items: end;
		margin-bottom: clamp(2.5rem, 4.5vw, 3.75rem);
	}

	.work-head-left {
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
	}

	.eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		font: 500 0.74rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.eyebrow-mark {
		width: 8px;
		height: 8px;
		border-radius: 2px;
		background: var(--color-accent);
		flex-shrink: 0;
	}

	.section-h2 {
		max-width: 15ch;
		font: 500 clamp(2.1rem, 3.9vw, 3.5rem)/1.03 var(--font-display);
		letter-spacing: -0.035em;
		color: var(--color-text);
	}

	.work-head-right {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.85rem;
	}

	.work-lead {
		max-width: 44ch;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	/* 1 featured wide card + 2-column paired folder cards */
	.work-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1.25rem, 2.2vw, 1.75rem);
	}

	.folder-card {
		display: flex;
		flex-direction: column;
		border-radius: var(--radius-lg);
		background: var(--color-surface-muted);
		border: 1px solid var(--color-border);
		padding: clamp(0.9rem, 1.6vw, 1.25rem);
		gap: 0.9rem;
		transition:
			transform 320ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color var(--dur-micro) var(--ease-out),
			box-shadow 320ms var(--ease-out);
	}

	.folder-card:hover {
		transform: translateY(-4px);
		border-color: var(--color-border-strong);
		box-shadow: 0 20px 40px -24px rgba(15, 23, 42, 0.24);
	}

	.folder-card.is-featured {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: minmax(0, 1.18fr) minmax(0, 0.82fr);
		gap: clamp(1rem, 2vw, 1.5rem);
		align-items: center;
	}

	.folder-stage {
		position: relative;
		overflow: hidden;
		border-radius: var(--radius-md);
		background: var(--color-surface-subtle);
	}

	.folder-media-btn {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: transparent;
		cursor: pointer;
		overflow: hidden;
		aspect-ratio: 16 / 9;
	}

	.folder-media-btn img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform var(--dur-ui) var(--ease-out);
	}

	.folder-card:hover .folder-media-btn img {
		transform: scale(1.03);
	}

	/* Tactile crisp sleeve panel inspired by Atlas folder card */
	.folder-sleeve {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: clamp(1.15rem, 2vw, 1.5rem);
		border-radius: var(--radius-md);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow: var(--shadow-card);
	}

	.folder-tab-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
	}

	.folder-index {
		font: 500 0.72rem/1.2 var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-text-subtle);
	}

	.status-pill {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.28rem 0.65rem;
		border-radius: var(--radius-pill);
		background: var(--color-surface-muted);
		color: var(--color-text-secondary);
		font: 500 0.7rem/1 var(--font-mono);
	}

	.status-live {
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}

	.status-live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
		animation: radarPulse 2.4s ease-out infinite;
	}

	.folder-main {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
	}

	.folder-title {
		font: 500 clamp(1.45rem, 2vw, 1.8rem)/1.12 var(--font-display);
		letter-spacing: -0.025em;
		color: var(--color-text);
	}

	.folder-desc {
		font-size: 0.94rem;
		line-height: 1.58;
		color: var(--color-text-muted);
	}

	.folder-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	.folder-tag {
		padding: 0.3rem 0.65rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text-secondary);
		font: 500 0.72rem/1.1 var(--font-mono);
		transition:
			border-color 200ms var(--ease-out),
			transform 220ms var(--ease-out);
	}

	.folder-tag:hover {
		border-color: var(--color-accent);
		transform: translateY(-1px);
	}

	.folder-foot {
		margin-top: auto;
		padding-top: 0.75rem;
		border-top: 1px solid var(--color-border);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.folder-links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.btn-demo {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0 0.95rem;
		border-radius: var(--radius-pill);
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
		font: 500 0.82rem/1 var(--font-body);
		transition:
			background-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.btn-demo:hover {
		background: var(--color-cta-hover);
		transform: translateY(-1px);
	}

	.btn-source {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0 0.9rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text);
		font: 500 0.82rem/1 var(--font-body);
		transition:
			border-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.btn-source:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	.folder-orb-btn {
		width: 44px;
		height: 44px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border: 0;
		border-radius: 50%;
		background: var(--color-navy);
		color: #F7F9FC;
		cursor: pointer;
		overflow: hidden;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	:global([data-theme='dark']) .folder-orb-btn {
		background: #F1F5FB;
		color: #0B1221;
	}

	.folder-orb-btn:hover {
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
		transform: translateX(3px) scale(1.06);
	}

	.folder-orb-btn:hover :global(svg) {
		animation: arrowSweep 340ms var(--ease-out);
	}

	.folder-orb-btn:active {
		transform: scale(0.94);
	}

	/* Case Study Modal */
	.case-backdrop {
		position: fixed;
		z-index: 200;
		inset: 0;
		display: grid;
		place-items: center;
		padding: clamp(0.75rem, 2.5vw, 2rem);
		background: rgba(11, 11, 11, 0.7);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
		animation: modalFadeIn 220ms var(--ease-out) both;
	}

	.case-dialog {
		width: min(920px, 100%);
		max-height: min(90dvh, 860px);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow: 0 32px 72px -24px rgba(0, 0, 0, 0.55);
		animation: modalPopIn 320ms cubic-bezier(0.22, 1, 0.36, 1) both;
	}

	@keyframes modalFadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes modalPopIn {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.97);
		}
		to {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	.case-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.9rem 1.25rem;
		border-bottom: 1px solid var(--color-border);
		background: var(--color-bg);
	}

	.case-index {
		font: 500 0.74rem/1.2 var(--font-mono);
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}

	.case-top-actions {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.case-icon-btn {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border: 1px solid var(--color-border);
		border-radius: 50%;
		background: var(--color-surface);
		color: var(--color-text);
		cursor: pointer;
		transition:
			background-color var(--dur-micro),
			border-color var(--dur-micro),
			color var(--dur-micro);
	}

	.case-icon-btn:disabled {
		opacity: 0.35;
		cursor: not-allowed;
	}

	.case-icon-btn:not(:disabled):hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.case-close-btn {
		background: var(--color-navy);
		border-color: var(--color-navy);
		color: #F7F9FC;
	}

	.case-close-btn:hover {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	.case-body {
		overflow-y: auto;
		padding: clamp(1.25rem, 2.5vw, 2rem);
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.case-hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
		gap: 1.5rem;
		align-items: center;
	}

	.case-hero-copy {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.case-title {
		font: 500 clamp(1.75rem, 2.8vw, 2.35rem)/1.05 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-text);
	}

	.case-summary {
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	.case-role {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		padding-top: 0.6rem;
		border-top: 1px solid var(--color-border);
	}

	.case-role span {
		font: 500 0.7rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.case-role strong {
		font: 500 0.92rem/1.4 var(--font-body);
		color: var(--color-text);
	}

	.case-media {
		overflow: hidden;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-border);
		background: var(--color-surface-muted);
	}

	.case-media img {
		width: 100%;
		height: auto;
		aspect-ratio: 16 / 9;
		object-fit: cover;
	}

	.case-details {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}

	.case-block,
	.case-highlights,
	.case-outcome {
		padding: 1.15rem 1.25rem;
		border-radius: var(--radius-md);
		background: var(--color-bg);
		border: 1px solid var(--color-border);
	}

	.case-body h4 {
		margin-bottom: 0.55rem;
		font: 500 0.72rem/1 var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.case-body p {
		font-size: 0.94rem;
		line-height: 1.62;
		color: var(--color-text-secondary);
	}

	.case-highlights ul {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
	}

	.case-highlights li {
		position: relative;
		padding-left: 1.15rem;
		font-size: 0.93rem;
		line-height: 1.58;
		color: var(--color-text-secondary);
	}

	.case-highlights li::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0.6rem;
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
	}

	.case-footer {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
		padding-top: 1rem;
		border-top: 1px solid var(--color-border);
	}

	.case-cta-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
	}

	.case-source-btn {
		min-height: 48px;
		padding-inline: 1.2rem;
	}

	@media (max-width: 960px) {
		.work-head {
			grid-template-columns: 1fr;
			gap: 1.25rem;
		}

		.folder-card.is-featured {
			grid-template-columns: 1fr;
		}

		.case-hero,
		.case-details {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 720px) {
		.work-grid {
			grid-template-columns: 1fr;
		}
	}
</style>

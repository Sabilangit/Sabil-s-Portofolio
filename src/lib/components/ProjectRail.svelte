<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { projects } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	const spotlight = $derived(projects.find((p) => p.name === 'KontribusiQ') ?? projects[2]);
	const mobileProjects = $derived(projects.filter((p) => p.name !== 'KontribusiQ'));

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}
</script>

<section class="projects-section" id="projects" aria-labelledby="projects-title">
	<div class="wrap">
		<div class="projects-head reveal">
			<div class="section-heading">
				<p class="eyebrow">{t('Selected work', 'Proyek pilihan')}</p>
				<h2 class="section-title" id="projects-title">
					{t('Built to solve,', 'Dibangun untuk solusi,')}
					<em>{t('not to show off.', 'bukan sekadar pamer.')}</em>
				</h2>
			</div>
			<p class="projects-lead">
				{t(
					'One active Node.js web application with a live demo, paired with two shipped Flutter Android apps built for children with special needs.',
					'Satu aplikasi web Node.js aktif dengan demo live, berdampingan dengan dua aplikasi Android Flutter yang telah diserahkan ke klien untuk anak berkebutuhan khusus.'
				)}
			</p>
		</div>

		<!-- 1. Full-Width Spotlight: KontribusiQ -->
		{#if spotlight}
			<article class="spotlight reveal" id={`project-${spotlight.index}`}>
				<div class="spotlight-media">
					<figure class="spotlight-stage">
						<div class="spotlight-viewport">
							<img
								class="spotlight-img"
								src={asset(spotlight.image.src)}
								alt={loc(spotlight.image.alt)}
								width={spotlight.image.width}
								height={spotlight.image.height}
								loading="lazy"
								decoding="async"
							/>
						</div>
					</figure>

					<div class="media-bar">
						<span class="media-caption">{t('Web app showcase', 'Tampilan aplikasi web')}</span>
						<span class="media-meta">40 / 20 / 40 · PDF &amp; Excel</span>
					</div>
				</div>

				<div class="spotlight-info">
					<div class="card-meta-row">
						<span class="card-index">{spotlight.index} / {t('Featured web app', 'Aplikasi web utama')}</span>
						<span class="status status-live">
							<span class="status-dot" aria-hidden="true"></span>
							{t('In progress · Live demo', 'Dikembangkan · Demo live')}
						</span>
					</div>

					<h3 class="spotlight-title">{spotlight.name}</h3>
					<p class="card-copy">{loc(spotlight.description)}</p>

					<dl class="card-specs">
						<div class="spec-item">
							<dt>{t('Role', 'Peran')}</dt>
							<dd>{loc(spotlight.role)}</dd>
						</div>
						<div class="spec-item">
							<dt>{t('Platform', 'Platform')}</dt>
							<dd>{t('Web application (Express + Firestore)', 'Aplikasi web (Express + Firestore)')}</dd>
						</div>
					</dl>

					<div class="tags">
						{#each spotlight.tags as tag}<span class="tag">{tag}</span>{/each}
					</div>

					<div class="card-actions">
						{#if spotlight.demo}
							<a class="btn btn-primary" href={spotlight.demo} target="_blank" rel="noopener noreferrer">
								<span>{t('Open live demo', 'Buka demo live')}</span>
								<ExternalLink size={14} aria-hidden="true" />
							</a>
						{/if}
						<a class="btn btn-secondary" href={spotlight.source} target="_blank" rel="noopener noreferrer">
							<span>{t('View source', 'Lihat kode')}</span>
							<BrandIcon name="github" size={14} />
						</a>
					</div>
				</div>
			</article>
		{/if}

		<!-- 2. Two Balanced Side-by-Side Android Cards: MUSA & KOMPAK -->
		<div class="mobile-pair">
			{#each mobileProjects as project}
				{@const isMusa = project.name === 'MUSA'}
				<article class="project-card reveal" id={`project-${project.index}`}>
					<div class="card-media">
						<figure class="card-stage">
							<div class="card-viewport">
								<img
									class="card-img"
									src={asset(project.image.src)}
									alt={loc(project.image.alt)}
									width={project.image.width}
									height={project.image.height}
									loading="lazy"
									decoding="async"
								/>
							</div>
						</figure>

						<div class="media-bar">
							<span class="media-caption">
								{isMusa
									? t('Android app showcase', 'Tampilan aplikasi Android')
									: t('Offline AAC showcase', 'Tampilan aplikasi offline')}
							</span>
							<span class="media-meta">
								{isMusa
									? t('9 denominations · Audio', '9 nominal Rupiah · Audio')
									: t('8 categories · PIN Parent Area', '8 kategori · Area Orang Tua PIN')}
							</span>
						</div>
					</div>

					<div class="card-body">
						<div class="card-meta-row">
							<span class="card-index">{project.index} / {t('Android app', 'Aplikasi Android')}</span>
							<span class="status">{t('Shipped to client', 'Diserahkan ke klien')}</span>
						</div>

						<h3 class="card-title">{project.name}</h3>
						<p class="card-copy">{loc(project.description)}</p>
						<p class="card-role">
							<strong>{t('Role', 'Peran')}</strong> — {loc(project.role)}
						</p>

						<div class="tags">
							{#each project.tags as tag}<span class="tag">{tag}</span>{/each}
						</div>

						<div class="card-actions">
							<a class="btn btn-secondary" href={project.source} target="_blank" rel="noopener noreferrer">
								<span>{t('View source on GitHub', 'Lihat kode di GitHub')}</span>
								<BrandIcon name="github" size={14} />
							</a>
						</div>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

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

	/* Spotlight Card (Full-width KontribusiQ) */
	.spotlight {
		display: grid;
		grid-template-columns: minmax(0, 1.28fr) minmax(0, 0.82fr);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		overflow: hidden;
		box-shadow: 0 20px 44px -34px rgba(15, 23, 42, 0.34);
		transition: border-color var(--duration), box-shadow var(--duration);
		scroll-margin-top: 6rem;
	}

	@media (hover: hover) {
		.spotlight:hover,
		.project-card:hover {
			border-color: var(--color-border-strong);
			box-shadow: 0 24px 48px -32px rgba(15, 23, 42, 0.4);
		}
	}

	.spotlight-media {
		display: flex;
		flex-direction: column;
		background: var(--color-bg-secondary);
		border-right: 1px solid var(--color-border);
	}

	.spotlight-stage {
		padding: clamp(0.9rem, 2vw, 1.4rem);
		flex: 1;
		display: flex;
		align-items: center;
	}

	.spotlight-viewport {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border: 1px solid var(--color-border);
		border-radius: 12px;
		background: #0B1221;
		box-shadow: 0 14px 30px -22px rgba(11, 18, 33, 0.45);
	}

	.spotlight-img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		transition: transform 540ms var(--ease-out);
	}

	@media (hover: hover) {
		.spotlight:hover .spotlight-img {
			transform: scale(1.018);
		}
	}

	.spotlight-info {
		display: flex;
		flex-direction: column;
		padding: clamp(1.5rem, 3vw, 2.25rem);
	}

	.spotlight-title {
		margin-top: 0.9rem;
		font: 600 clamp(1.75rem, 2.6vw, 2.35rem)/1.08 var(--font-display);
		letter-spacing: -0.04em;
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

	/* Shared Media Caption & Switcher Bar */
	.media-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
		padding: 0.72rem clamp(1rem, 2vw, 1.5rem);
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

	/* Paired Android Cards (MUSA & KOMPAK) */
	.mobile-pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.35rem;
		margin-top: 1.35rem;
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

	@media (hover: hover) {
		.project-card:hover {
			transform: translateY(-2px);
		}
	}

	.card-media {
		display: flex;
		flex-direction: column;
		background: var(--color-bg-secondary);
		border-bottom: 1px solid var(--color-border);
	}

	.card-stage {
		padding: clamp(0.85rem, 1.8vw, 1.25rem);
	}

	.card-viewport {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border: 1px solid var(--color-border);
		border-radius: 12px;
		background: var(--color-surface);
		box-shadow: 0 12px 26px -22px rgba(11, 18, 33, 0.4);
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

	.card-body {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: clamp(1.3rem, 2.5vw, 1.75rem);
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

	.card-copy {
		margin-top: 0.6rem;
		color: var(--color-text-muted);
		font-size: 0.92rem;
		line-height: 1.62;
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

	.btn-secondary {
		background: transparent;
		color: var(--color-text);
	}

	.btn-secondary:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	@media (max-width: 1024px) {
		.projects-head {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.projects-lead {
			justify-self: start;
		}

		.spotlight {
			grid-template-columns: 1fr;
		}

		.spotlight-media {
			border-right: 0;
			border-bottom: 1px solid var(--color-border);
		}
	}

	@media (max-width: 760px) {
		.mobile-pair {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 520px) {
		.projects-section {
			padding-block: 4rem;
		}

		.spec-item {
			grid-template-columns: 1fr;
			gap: 0.2rem;
		}

		.card-actions {
			flex-direction: column;
		}

		.btn {
			width: 100%;
		}
	}
</style>

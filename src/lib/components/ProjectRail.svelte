<script lang="ts">
	import { onMount, tick } from 'svelte';
	import {
		ArrowRight,
		ArrowUpRight,
		ChevronLeft,
		ChevronRight,
		ExternalLink,
		Laptop,
		RotateCcw,
		Smartphone,
		Undo2,
		X,
		ZoomIn,
		ZoomOut
	} from '@lucide/svelte';
	import { asset } from '$app/paths';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { contact, projects } from '#lib/data';
	import type { StudioController, StudioState } from '#lib/studio3d/engine';
	import { ui, t } from '#lib/ui.svelte';

	let canvasHostEl = $state<HTMLDivElement | null>(null);
	let studioReady = $state(false);
	let webglFailed = $state(false);
	let studioCtrl: StudioController | null = null;

	let studioState = $state<StudioState>({
		hovered: null,
		hoveredDeskDevice: false,
		active: null,
		zoomed: false,
		busy: false,
		phase: 'idle'
	});

	// Full deep-dive Case Study modal
	let modalIndex = $state<number | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let lastFocusedEl: HTMLElement | null = null;

	const activeProject = $derived(
		studioState.active !== null ? projects[studioState.active] : null
	);
	const modalProject = $derived(modalIndex !== null ? projects[modalIndex] : null);

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function selectShelf(idx: number | null) {
		if (studioCtrl) {
			studioCtrl.selectShelf(idx);
		} else {
			studioState = { ...studioState, active: idx };
		}
	}

	function hoverShelf(idx: number | null) {
		studioCtrl?.setHoveredShelf(idx);
	}

	function resetDeskAngle() {
		studioCtrl?.resetInspection();
	}

	function toggleScreenZoom() {
		studioCtrl?.setZoomed(!studioState.zoomed);
	}

	export function openProject(idx: number) {
		if (idx < 0 || idx >= projects.length) return;
		lastFocusedEl = document.activeElement as HTMLElement | null;
		selectShelf(idx);
		modalIndex = idx;
	}

	export function focusProject(projectIndex: string): boolean {
		const idx = projects.findIndex((p) => p.index === projectIndex);
		if (idx === -1) return false;
		const section = document.getElementById('projects');
		if (section) {
			section.scrollIntoView({ behavior: 'smooth', block: 'start' });
			setTimeout(() => selectShelf(idx), 320);
			return true;
		}
		return false;
	}

	function openCaseStudy(idx: number) {
		lastFocusedEl = document.activeElement as HTMLElement | null;
		modalIndex = idx;
	}

	function closeCaseStudy() {
		modalIndex = null;
		lastFocusedEl?.focus?.();
		lastFocusedEl = null;
	}

	// Sync light/dark theme to live 3D studio scene
	$effect(() => {
		const isDark = ui.theme === 'dark';
		studioCtrl?.setDarkMode(isDark);
	});

	// Lazy-mount Three.js 3D Studio only when Selected Work approaches viewport
	onMount(() => {
		if (!canvasHostEl) return;
		let alive = true;
		let mounted = false;

		const initStudio = async () => {
			if (mounted || !canvasHostEl || !alive) return;
			mounted = true;
			try {
				const { mountStudio3D } = await import('#lib/studio3d/engine');
				if (!alive || !canvasHostEl) return;

				const items = projects.map((p, idx) => ({
					index: p.index,
					name: p.name,
					imageUrl: asset(p.image.src),
					kind: (idx === 0 ? 'laptop' : 'phone') as 'laptop' | 'phone'
				}));

				const ctrl = await mountStudio3D(canvasHostEl, items, {
					dark: ui.theme === 'dark',
					reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
					onStateChange: (next) => {
						studioState = next;
					}
				});

				if (!alive) {
					ctrl.dispose();
					return;
				}
				studioCtrl = ctrl;
				studioReady = true;
			} catch {
				webglFailed = true;
			}
		};

		const io = new IntersectionObserver(
			(entries) => {
				if (entries[0]?.isIntersecting) {
					io.disconnect();
					initStudio();
				}
			},
			{ rootMargin: '280px' }
		);
		io.observe(canvasHostEl);

		return () => {
			alive = false;
			io.disconnect();
			studioCtrl?.dispose();
			studioCtrl = null;
		};
	});

	// Modal keyboard & body scroll lock
	$effect(() => {
		if (modalIndex === null) return;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		tick().then(() => {
			closeBtnEl?.focus();
		});

		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				closeCaseStudy();
			} else if (e.key === 'ArrowRight' && modalIndex !== null && modalIndex < projects.length - 1) {
				modalIndex += 1;
				selectShelf(modalIndex);
			} else if (e.key === 'ArrowLeft' && modalIndex !== null && modalIndex > 0) {
				modalIndex -= 1;
				selectShelf(modalIndex);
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
						'Hover a shelf to peek inside, click to move the 3D device onto the desk, drag to rotate, or click the device screen to zoom in HD.',
						'Arahkan kursor ke rak untuk mengintip, klik agar tangan menaruh perangkat 3D ke atas meja, geser untuk memutar, atau klik layarnya untuk zoom HD.'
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

		<!-- Interactive 3D Studio Stage -->
		<div class="studio-shell reveal-block">
			<!-- Synced 3-Shelf Quick Selector & Live Status HUD -->
			<div class="studio-hud">
				<div class="shelf-tabs" role="group" aria-label={t('Archive shelves', 'Rak proyek')}>
					{#each projects as project, idx}
						{@const isSelected = studioState.active === idx}
						{@const isHovered = studioState.hovered === idx}
						<button
							type="button"
							class="shelf-tab"
							class:is-active={isSelected}
							class:is-hovered={isHovered && !isSelected}
							id={`project-${project.index}`}
							aria-pressed={isSelected}
							onmouseenter={() => hoverShelf(idx)}
							onmouseleave={() => hoverShelf(null)}
							onfocus={() => hoverShelf(idx)}
							onblur={() => hoverShelf(null)}
							onclick={() => selectShelf(isSelected ? null : idx)}
						>
							<span class="shelf-tab-num">{project.index}</span>
							<span class="shelf-tab-icon" aria-hidden="true">
								{#if idx === 0}
									<Laptop size={14} />
								{:else}
									<Smartphone size={14} />
								{/if}
							</span>
							<span class="shelf-tab-name">{project.name}</span>
						</button>
					{/each}
				</div>

				<div class="studio-controls">
					<span class="studio-status" class:is-busy={studioState.busy}>
						<span class="status-led" aria-hidden="true"></span>
						{#if studioState.phase === 'returning'}
							{t('Returning to shelf...', 'Mengembalikan ke rak...')}
						{:else if studioState.phase === 'picking' || studioState.phase === 'placing'}
							{t('Placing on desk...', 'Menaruh di meja...')}
						{:else if studioState.zoomed}
							{t('HD screen view · Esc to exit', 'Tampilan HD · Esc untuk keluar')}
						{:else if studioState.hoveredDeskDevice}
							{t('Click device to zoom HD', 'Klik perangkat untuk zoom HD')}
						{:else if studioState.active !== null}
							{t('Click screen for HD · Drag to rotate', 'Klik layar HD · Geser untuk putar')}
						{:else}
							{t('Ready · Pick a shelf', 'Siap · Pilih rak')}
						{/if}
					</span>

					{#if studioState.active !== null && !webglFailed}
						<button
							type="button"
							class="hud-action-btn hud-zoom"
							class:is-zoomed={studioState.zoomed}
							onclick={toggleScreenZoom}
						>
							{#if studioState.zoomed}
								<ZoomOut size={14} aria-hidden="true" />
								<span>{t('Zoom out', 'Kembali')}</span>
							{:else}
								<ZoomIn size={14} aria-hidden="true" />
								<span>{t('Zoom HD', 'Zoom HD')}</span>
							{/if}
						</button>
						{#if !studioState.zoomed}
							<button
								type="button"
								class="hud-action-btn"
								onclick={resetDeskAngle}
								title={t('Reset 3D angle', 'Reset sudut 3D')}
								aria-label={t('Reset 3D angle', 'Reset sudut 3D')}
							>
								<RotateCcw size={14} aria-hidden="true" />
							</button>
						{/if}
						<button
							type="button"
							class="hud-action-btn hud-putback"
							onclick={() => selectShelf(null)}
						>
							<Undo2 size={14} aria-hidden="true" />
							<span>{t('Put back', 'Simpan lagi')}</span>
						</button>
					{/if}
				</div>
			</div>

			<!-- Real-Time Three.js WebGL Canvas -->
			{#if !webglFailed}
				<div class="canvas-stage">
					<div
						class="canvas-host"
						bind:this={canvasHostEl}
						role="img"
						aria-label={t(
							'Interactive 3D archive cabinet with 3 shelves holding a 3D laptop for KontribusiQ and 3D smartphones for MUSA and KOMPAK, an articulated precision arm, and an inspection desk.',
							'Lemari arsip 3D interaktif dengan 3 rak berisi laptop 3D KontribusiQ serta smartphone 3D MUSA dan KOMPAK, lengan presisi 3D, dan meja inspeksi.'
						)}
					></div>

					{#if !studioReady}
						<div class="canvas-loading" role="status" aria-busy="true">
							<span class="loading-spinner" aria-hidden="true"></span>
							<span>{t('Preparing 3D studio...', 'Menyiapkan studio 3D...')}</span>
						</div>
					{/if}

					<!-- Subtle Corner Legend Chips -->
					<div class="canvas-corners" aria-hidden="true">
						<span class="corner-chip">
							{#if studioState.zoomed}
								{t('HD Display · True pixel clarity', 'Layar HD · Tampilan jernih')}
							{:else}
								{t('Cabinet · 3 shelves', 'Lemari · 3 rak')}
							{/if}
						</span>
						<span class="corner-chip">
							{#if studioState.zoomed}
								{t('Click anywhere or press Esc to zoom back out', 'Klik di mana saja atau tekan Esc untuk keluar')}
							{:else if studioState.active !== null}
								{t('Click laptop/phone to zoom HD · Drag to rotate 3D', 'Klik laptop/HP untuk zoom HD · Geser untuk putar 3D')}
							{:else}
								{t('Click any shelf to place on desk', 'Klik rak untuk taruh di meja')}
							{/if}
						</span>
					</div>
				</div>
			{:else}
				<!-- Graceful No-WebGL Fallback -->
				<div class="fallback-grid">
					{#each projects as project, idx}
						<button
							type="button"
							class="fallback-card"
							class:is-active={studioState.active === idx}
							onclick={() => selectShelf(idx)}
						>
							<img src={asset(project.image.src)} alt={loc(project.image.alt)} />
							<span>{project.index} · {project.name}</span>
						</button>
					{/each}
				</div>
			{/if}

			<!-- Synced Project Dossier Panel below 3D Desk -->
			{#if activeProject && studioState.active !== null}
				{@const activeIdx = studioState.active}
				{#key activeProject.index}
					<article class="dossier-panel" aria-label={activeProject.name}>
						<div class="dossier-main">
							<div class="dossier-meta">
								<span class="dossier-index">{activeProject.index} / {loc(activeProject.kind)}</span>
								{#if activeProject.status === 'In progress'}
									<span class="status-pill status-live">
										<span class="live-dot" aria-hidden="true"></span>
										{t('Live demo', 'Live demo')}
									</span>
								{:else}
									<span class="status-pill">{t('Shipped to client', 'Selesai untuk klien')}</span>
								{/if}
							</div>

							<h3 class="dossier-title">{activeProject.name}</h3>
							<p class="dossier-desc">{loc(activeProject.description)}</p>

							<ul class="folder-tags" aria-label={t('Technologies', 'Teknologi')}>
								{#each activeProject.tags as tag}
									<li class="folder-tag">{tag}</li>
								{/each}
							</ul>
						</div>

						<div class="dossier-side">
							<p class="dossier-role">
								<span>{t('Role', 'Peran')}</span>
								<strong>{loc(activeProject.role)}</strong>
							</p>

							<div class="dossier-actions">
								{#if activeProject.demo}
									<a
										class="btn-demo"
										href={activeProject.demo}
										target="_blank"
										rel="noopener noreferrer"
									>
										<span>{t('Open live demo', 'Buka live demo')}</span>
										<ExternalLink size={14} aria-hidden="true" />
									</a>
								{/if}
								<button
									type="button"
									class="btn-case"
									class:is-primary={!activeProject.demo}
									onclick={() => openCaseStudy(activeIdx)}
								>
									<span>{t('Read case study', 'Baca studi kasus')}</span>
									<ArrowUpRight size={14} aria-hidden="true" />
								</button>
								<a
									class="btn-source"
									href={activeProject.source}
									target="_blank"
									rel="noopener noreferrer"
								>
									<BrandIcon name="github" size={14} />
									<span>{t('Source code', 'Kode sumber')}</span>
								</a>
							</div>
						</div>
					</article>
				{/key}
			{:else}
				<div class="dossier-empty">
					<p>
						{t(
							'Select shelf 01 (KontribusiQ laptop), 02 (MUSA phone), or 03 (KOMPAK phone) above or directly inside the 3D cabinet to place it onto the desk.',
							'Pilih rak 01 (laptop KontribusiQ), 02 (HP MUSA), atau 03 (HP KOMPAK) di atas atau klik langsung di lemari 3D untuk menaruhnya di atas meja.'
						)}
					</p>
				</div>
			{/if}
		</div>
	</div>
</section>

<!-- Accessible Full Case Study Dialog -->
{#if modalProject && modalIndex !== null}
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
				<span class="case-index">{modalProject.index} / {loc(modalProject.kind)}</span>
				<div class="case-top-actions">
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Previous project', 'Proyek sebelumnya')}
						disabled={modalIndex === 0}
						onclick={() => {
							modalIndex = Math.max(0, (modalIndex ?? 0) - 1);
							selectShelf(modalIndex);
						}}
					>
						<ChevronLeft size={17} aria-hidden="true" />
					</button>
					<button
						type="button"
						class="case-icon-btn"
						aria-label={t('Next project', 'Proyek berikutnya')}
						disabled={modalIndex === projects.length - 1}
						onclick={() => {
							modalIndex = Math.min(projects.length - 1, (modalIndex ?? 0) + 1);
							selectShelf(modalIndex);
						}}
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
						<h3 id="case-study-title" class="case-title">{modalProject.name}</h3>
						<p class="case-summary">{loc(modalProject.description)}</p>
						<p class="case-role">
							<span>{t('Role', 'Peran')}</span>
							<strong>{loc(modalProject.role)}</strong>
						</p>
					</div>
					<div class="case-media">
						<img
							src={asset(modalProject.image.src)}
							alt={loc(modalProject.image.alt)}
							width={modalProject.image.width}
							height={modalProject.image.height}
						/>
					</div>
				</div>

				<div class="case-details">
					<div class="case-block">
						<h4>{t('Problem', 'Masalah')}</h4>
						<p>{loc(modalProject.caseStudy.problem)}</p>
					</div>
					<div class="case-block">
						<h4>{t('Approach', 'Pendekatan')}</h4>
						<p>{loc(modalProject.caseStudy.approach)}</p>
					</div>
				</div>

				<div class="case-highlights">
					<h4>{t('Key implementation highlights', 'Poin utama implementasi')}</h4>
					<ul>
						{#each modalProject.caseStudy.highlights as item}
							<li>{loc(item)}</li>
						{/each}
					</ul>
				</div>

				<div class="case-outcome">
					<h4>{t('Outcome', 'Hasil')}</h4>
					<p>{loc(modalProject.caseStudy.outcome)}</p>
				</div>

				<div class="case-footer">
					<ul class="folder-tags" aria-label={t('Tech stack', 'Teknologi')}>
						{#each modalProject.tags as tag}
							<li class="folder-tag">{tag}</li>
						{/each}
					</ul>

					<div class="case-cta-row">
						{#if modalProject.demo}
							<a class="pill-cta" href={modalProject.demo} target="_blank" rel="noopener noreferrer">
								<span class="pill-cta-label">{t('Open live demo', 'Buka live demo')}</span>
								<span class="pill-cta-orb" aria-hidden="true">
									<ExternalLink size={16} />
								</span>
							</a>
						{/if}
						<a
							class="btn-source case-source-btn"
							href={modalProject.source}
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
		margin-bottom: clamp(2rem, 4vw, 3rem);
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
		max-width: 46ch;
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	/* ==========================================================
	   UNIFIED 3D STUDIO SHELL
	   ========================================================== */
	.studio-shell {
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow: var(--shadow-card);
		overflow: hidden;
	}

	.studio-hud {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.85rem;
		padding: 0.9rem clamp(1rem, 2vw, 1.4rem);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface-muted);
	}

	.shelf-tabs {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.shelf-tab {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 0.48rem;
		padding: 0 0.9rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-text);
		font: 500 0.82rem/1 var(--font-body);
		cursor: pointer;
		transition:
			background-color 220ms var(--ease-out),
			border-color 220ms var(--ease-out),
			color 220ms var(--ease-out),
			transform 220ms var(--ease-out);
	}

	.shelf-tab:hover,
	.shelf-tab.is-hovered {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	.shelf-tab.is-active {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	.shelf-tab-num {
		font: 600 0.7rem/1 var(--font-mono);
		opacity: 0.75;
	}

	.shelf-tab-icon {
		display: inline-grid;
		place-items: center;
		opacity: 0.85;
	}

	.studio-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.studio-status {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.42rem 0.78rem;
		border-radius: var(--radius-pill);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		font: 500 0.72rem/1 var(--font-mono);
		color: var(--color-text-muted);
	}

	.status-led {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-accent);
		animation: radarPulse 2.4s ease-out infinite;
	}

	.studio-status.is-busy .status-led {
		background: #3B82F6;
	}

	.hud-action-btn {
		min-height: 36px;
		min-width: 36px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.4rem;
		padding: 0 0.65rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-text);
		font: 500 0.78rem/1 var(--font-body);
		cursor: pointer;
		transition:
			border-color 200ms var(--ease-out),
			color 200ms var(--ease-out),
			background-color 200ms var(--ease-out);
	}

	.hud-action-btn:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.hud-zoom {
		padding-inline: 0.85rem;
		border-color: var(--color-accent);
		color: var(--color-accent);
		background: var(--color-accent-tint);
	}

	.hud-zoom:hover,
	.hud-zoom.is-zoomed {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	.hud-putback {
		background: var(--color-navy);
		border-color: var(--color-navy);
		color: #F7F9FC;
		padding-inline: 0.85rem;
	}

	:global([data-theme='dark']) .hud-putback {
		background: #F1F5FB;
		border-color: #F1F5FB;
		color: #0B1221;
	}

	.hud-putback:hover {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	/* 3D Canvas Viewport */
	.canvas-stage {
		position: relative;
		width: 100%;
		height: clamp(360px, 52vw, 560px);
		background: #EEF3FA;
		overflow: hidden;
	}

	:global([data-theme='dark']) .canvas-stage {
		background: #0D1527;
	}

	.canvas-host {
		width: 100%;
		height: 100%;
	}

	.canvas-loading {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		font: 500 0.8rem/1 var(--font-mono);
		color: var(--color-text-muted);
		background: inherit;
	}

	.loading-spinner {
		width: 24px;
		height: 24px;
		border-radius: 50%;
		border: 2.5px solid var(--color-border-strong);
		border-top-color: var(--color-accent);
		animation: spin 800ms linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	.canvas-corners {
		position: absolute;
		left: 14px;
		right: 14px;
		bottom: 14px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		pointer-events: none;
	}

	.corner-chip {
		padding: 0.34rem 0.7rem;
		border-radius: var(--radius-pill);
		background: rgba(11, 18, 33, 0.76);
		border: 1px solid rgba(220, 231, 255, 0.18);
		color: #E2ECFF;
		font: 500 0.68rem/1 var(--font-mono);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
	}

	/* Fallback Grid (No WebGL) */
	.fallback-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1rem;
		padding: 1.25rem;
	}

	.fallback-card {
		display: flex;
		flex-direction: column;
		gap: 0.6rem;
		padding: 0.75rem;
		border-radius: var(--radius-md);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		cursor: pointer;
		text-align: left;
		font: 500 0.86rem/1.2 var(--font-display);
	}

	.fallback-card.is-active {
		border-color: var(--color-accent);
	}

	.fallback-card img {
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: 10px;
	}

	/* ==========================================================
	   SYNCED PROJECT DOSSIER BELOW DESK
	   ========================================================== */
	.dossier-panel {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		gap: clamp(1.25rem, 3vw, 2.5rem);
		padding: clamp(1.25rem, 2.4vw, 1.85rem);
		border-top: 1px solid var(--color-border);
		background: var(--color-surface);
		align-items: end;
		animation: dossierIn 320ms var(--ease-out) both;
	}

	@keyframes dossierIn {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	.dossier-main {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.dossier-meta {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	.dossier-index {
		font: 500 0.72rem/1.2 var(--font-mono);
		letter-spacing: 0.05em;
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

	.status-pill.status-live {
		background: var(--color-accent-tint);
		color: var(--color-accent);
	}

	.live-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
		animation: radarPulse 2.4s ease-out infinite;
	}

	.dossier-title {
		font: 500 clamp(1.6rem, 2.4vw, 2rem)/1.08 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-text);
	}

	.dossier-desc {
		max-width: 58ch;
		font-size: 0.95rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	.dossier-side {
		display: flex;
		flex-direction: column;
		gap: 1.1rem;
	}

	.dossier-role {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.85rem 1rem;
		border-radius: var(--radius-sm);
		background: var(--color-bg);
		border: 1px solid var(--color-border);
	}

	.dossier-role span {
		font: 500 0.68rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.dossier-role strong {
		font: 500 0.9rem/1.4 var(--font-body);
		color: var(--color-text);
	}

	.dossier-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.55rem;
	}

	.dossier-empty {
		padding: 1.1rem clamp(1rem, 2vw, 1.5rem);
		border-top: 1px solid var(--color-border);
		background: var(--color-bg);
		text-align: center;
	}

	.dossier-empty p {
		font-size: 0.88rem;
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
	}

	.btn-demo,
	.btn-case.is-primary {
		min-height: 42px;
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
		font: 500 0.84rem/1 var(--font-body);
		cursor: pointer;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.btn-demo:hover,
	.btn-case.is-primary:hover {
		background: var(--color-cta-hover);
		transform: translateY(-1px);
	}

	.btn-case,
	.btn-source {
		min-height: 42px;
		display: inline-flex;
		align-items: center;
		gap: 0.42rem;
		padding: 0 0.95rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text);
		font: 500 0.84rem/1 var(--font-body);
		cursor: pointer;
		transition:
			border-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.btn-case:hover,
	.btn-source:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	/* ==========================================================
	   ACCESSIBLE CASE STUDY DIALOG
	   ========================================================== */
	.case-backdrop {
		position: fixed;
		z-index: 200;
		inset: 0;
		display: grid;
		place-items: center;
		padding: clamp(0.75rem, 2.5vw, 2rem);
		background: rgba(11, 18, 33, 0.72);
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
		.work-head,
		.dossier-panel,
		.case-hero,
		.case-details {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 640px) {
		.canvas-stage {
			height: 360px;
		}

		.corner-chip:first-child {
			display: none;
		}

		.fallback-grid {
			grid-template-columns: 1fr;
		}
	}
</style>

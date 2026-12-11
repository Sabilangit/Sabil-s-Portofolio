<script lang="ts">
	import { onMount, tick } from 'svelte';
	import NumberFlow, { NumberFlowGroup } from '@number-flow/svelte';
	import {
		ArrowRight,
		ChevronLeft,
		ChevronRight,
		Laptop,
		MoveHorizontal,
		Smartphone,
		X
	} from '@lucide/svelte';
	import {
		ArrowUpRight as AnimatedArrowUpRight,
		Cpu,
		Eye,
		Layers,
		SquareArrowOutUpRight
	} from '@jis3r/icons';
	import { asset } from '$app/paths';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { contact, projects } from '#lib/data';
	import { projectBlueprints } from '#lib/projectBlueprints';
	import { ui, t } from '#lib/ui.svelte';

	type GsapCore = typeof import('gsap').gsap;
	type FlipPlugin = typeof import('gsap/Flip').Flip;

	let activeIndex = $state(0);
	let split = $state(74);
	let isDragging = $state(false);
	let hydrated = $state(false);
	let viewportEl = $state<HTMLDivElement | null>(null);
	let spineDeckEl = $state<HTMLDivElement | null>(null);

	let hoveredMode = $state<'preview' | 'xray' | 'blueprint' | null>(null);
	let hoveredDemo = $state(false);
	let hoveredCase = $state(false);

	// Full deep-dive Case Study modal
	let modalIndex = $state<number | null>(null);
	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let lastFocusedEl: HTMLElement | null = null;

	let touchStartPoint: { id: number; x: number; y: number } | null = null;
	let gsapRef: GsapCore | null = null;
	let FlipRef: FlipPlugin | null = null;
	let reducedMotion = false;
	let flipSeq = 0;

	const activeMode = $derived(split >= 92 ? 'preview' : split <= 8 ? 'blueprint' : 'xray');
	const uiPct = $derived(Math.round(split));
	const blueprintPct = $derived(Math.round(100 - split));
	const modalProject = $derived(modalIndex !== null ? projects[modalIndex] : null);

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function scrambleBlueprintHeader(idx = activeIndex) {
		if (reducedMotion || !gsapRef || !spineDeckEl) return;
		const project = projects[idx];
		const bp = project ? projectBlueprints[project.index] : undefined;
		if (!project || !bp) return;

		const activePanel = spineDeckEl.querySelector(`#project-${project.index}`);
		if (!activePanel) return;

		const codeEl = activePanel.querySelector<HTMLElement>('.bp-code');
		const metricEl = activePanel.querySelector<HTMLElement>('.bp-metric');
		const codeText = `${bp.code} · ${project.name.toUpperCase()}`;
		const metricText = loc(bp.summaryMetric);

		if (codeEl) {
			gsapRef.killTweensOf(codeEl);
			gsapRef.to(codeEl, {
				duration: 0.42,
				ease: 'none',
				scrambleText: {
					text: codeText,
					chars: '0123456789/ABCDEF',
					speed: 0.65,
					revealDelay: 0.05
				}
			});
		}

		if (metricEl) {
			gsapRef.killTweensOf(metricEl);
			gsapRef.to(metricEl, {
				duration: 0.42,
				ease: 'none',
				scrambleText: {
					text: metricText,
					chars: '0123456789/ABCDEF',
					speed: 0.65,
					revealDelay: 0.05
				}
			});
		}
	}

	async function selectProject(idx: number) {
		if (idx < 0 || idx >= projects.length || idx === activeIndex) return;
		const seq = ++flipSeq;

		if (
			!reducedMotion &&
			gsapRef &&
			FlipRef &&
			spineDeckEl &&
			typeof window !== 'undefined' &&
			window.innerWidth >= 1024
		) {
			const panels = Array.from(spineDeckEl.querySelectorAll<HTMLElement>('.deck-panel'));
			const prevStage = spineDeckEl.querySelector<HTMLElement>('.deck-panel.is-active .stage-card');
			const targetWidth = prevStage?.getBoundingClientRect().width ?? 0;

			gsapRef.killTweensOf(panels);
			spineDeckEl.querySelectorAll<HTMLElement>('.stage-card').forEach((el) => {
				gsapRef?.killTweensOf(el);
				gsapRef?.set(el, { clearProps: 'width' });
			});

			const state = FlipRef.getState(panels);
			activeIndex = idx;
			await tick();
			if (seq !== flipSeq || !spineDeckEl || !gsapRef || !FlipRef) return;

			const nextPanels = Array.from(spineDeckEl.querySelectorAll<HTMLElement>('.deck-panel'));
			const nextStage = spineDeckEl.querySelector<HTMLElement>('.deck-panel.is-active .stage-card');
			if (nextStage && targetWidth > 0) {
				gsapRef.set(nextStage, { width: targetWidth });
			}

			FlipRef.from(state, {
				targets: nextPanels,
				duration: 0.48,
				ease: 'power3.out',
				scale: false,
				simple: true,
				prune: true,
				onComplete: () => {
					if (nextStage) gsapRef?.set(nextStage, { clearProps: 'width' });
				}
			});

			if (nextStage) {
				gsapRef.fromTo(
					nextStage,
					{ opacity: 0.35 },
					{ opacity: 1, duration: 0.32, ease: 'power2.out' }
				);
			}
		} else {
			activeIndex = idx;
			await tick();
			if (seq !== flipSeq) return;
		}

		scrambleBlueprintHeader(idx);
	}

	function setSplit(next: number) {
		split = Math.max(0, Math.min(100, next));
	}

	function applyModePreset(targetSplit: number, shouldScramble: boolean) {
		setSplit(targetSplit);
		if (shouldScramble) {
			scrambleBlueprintHeader(activeIndex);
		}
	}

	export function openProject(idx: number) {
		if (idx < 0 || idx >= projects.length) return;
		lastFocusedEl = document.activeElement as HTMLElement | null;
		void selectProject(idx);
		modalIndex = idx;
	}

	export function focusProject(projectIndex: string): boolean {
		const idx = projects.findIndex((p) => p.index === projectIndex);
		if (idx === -1) return false;
		void selectProject(idx);
		const section = document.getElementById('projects');
		if (section) {
			section.scrollIntoView({ behavior: 'smooth', block: 'start' });
			return true;
		}
		return false;
	}

	onMount(() => {
		hydrated = true;
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let alive = true;

		(async () => {
			try {
				const [{ gsap }, { Flip }, { ScrambleTextPlugin }] = await Promise.all([
					import('gsap'),
					import('gsap/Flip'),
					import('gsap/ScrambleTextPlugin')
				]);
				if (!alive) return;
				gsap.registerPlugin(Flip, ScrambleTextPlugin);
				gsapRef = gsap;
				FlipRef = Flip;
			} catch {
				// Graceful fallback when GSAP plugins are unavailable
			}
		})();

		return () => {
			alive = false;
			if (gsapRef && spineDeckEl) {
				gsapRef.killTweensOf(
					spineDeckEl.querySelectorAll('.deck-panel, .stage-card, .bp-code, .bp-metric')
				);
			}
		};
	});

	function openCaseStudy(idx: number) {
		lastFocusedEl = document.activeElement as HTMLElement | null;
		modalIndex = idx;
	}

	function closeCaseStudy() {
		modalIndex = null;
		lastFocusedEl?.focus?.();
		lastFocusedEl = null;
	}

	function updateSplitFromClientX(clientX: number) {
		if (!viewportEl) return;
		const rect = viewportEl.getBoundingClientRect();
		if (rect.width <= 0) return;
		const pct = ((clientX - rect.left) / rect.width) * 100;
		setSplit(pct);
	}

	function handleHandlePointerDown(event: PointerEvent) {
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		event.stopPropagation();
		isDragging = true;
		(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
		updateSplitFromClientX(event.clientX);
	}

	function handleHandlePointerMove(event: PointerEvent) {
		if (!isDragging) return;
		updateSplitFromClientX(event.clientX);
	}

	function handleHandlePointerUp(event: PointerEvent) {
		if (!isDragging) return;
		isDragging = false;
		try {
			(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
		} catch {}
	}

	function handleViewportPointerDown(event: PointerEvent) {
		if (event.pointerType === 'mouse') {
			if (event.button !== 0) return;
			isDragging = true;
			viewportEl?.setPointerCapture(event.pointerId);
			updateSplitFromClientX(event.clientX);
			return;
		}
		touchStartPoint = { id: event.pointerId, x: event.clientX, y: event.clientY };
	}

	function handleViewportPointerMove(event: PointerEvent) {
		if (isDragging && event.pointerType === 'mouse') {
			updateSplitFromClientX(event.clientX);
		}
	}

	function handleViewportPointerUp(event: PointerEvent) {
		if (event.pointerType === 'mouse') {
			if (!isDragging) return;
			isDragging = false;
			try {
				viewportEl?.releasePointerCapture(event.pointerId);
			} catch {}
			return;
		}

		if (touchStartPoint && touchStartPoint.id === event.pointerId) {
			const dx = Math.abs(event.clientX - touchStartPoint.x);
			const dy = Math.abs(event.clientY - touchStartPoint.y);
			if (dx < 10 && dy < 10) {
				updateSplitFromClientX(event.clientX);
			}
			touchStartPoint = null;
		}
	}

	function handleHandleKeyDown(event: KeyboardEvent) {
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			setSplit(split - 10);
		} else if (event.key === 'ArrowRight') {
			event.preventDefault();
			setSplit(split + 10);
		} else if (event.key === 'Home') {
			event.preventDefault();
			setSplit(0);
		} else if (event.key === 'End') {
			event.preventDefault();
			setSplit(100);
		}
	}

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
				selectProject(modalIndex);
			} else if (e.key === 'ArrowLeft' && modalIndex !== null && modalIndex > 0) {
				modalIndex -= 1;
				selectProject(modalIndex);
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
						'Pick an archive spine to open each app, then drag the X-Ray curtain to peel back the interface and inspect its engineering blueprint.',
						'Pilih bilah proyek untuk membuka tiap aplikasi, lalu geser tirai X-Ray untuk mengintip cetak biru arsitektur di balik antarmukanya.'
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

		<!-- Mobile & Tablet Segmented Project Tabs -->
		<div
			class="mobile-project-tabs reveal-block"
			role="group"
			aria-label={t('Select project', 'Pilih proyek')}
		>
			{#each projects as project, idx}
				{@const isSelected = activeIndex === idx}
				<button
					type="button"
					class="mobile-tab"
					class:is-active={isSelected}
					aria-pressed={isSelected}
					onclick={() => selectProject(idx)}
				>
					<span class="mobile-tab-num">{project.index}</span>
					<span class="mobile-tab-icon" aria-hidden="true">
						{#if idx === 0}
							<Laptop size={14} />
						{:else}
							<Smartphone size={14} />
						{/if}
					</span>
					<span class="mobile-tab-name">{project.name}</span>
				</button>
			{/each}
		</div>

		<!-- Expanding 2D Archive Spine Deck -->
		<div class="spine-deck reveal-block" bind:this={spineDeckEl}>
			{#each projects as project, idx}
				{@const isActive = activeIndex === idx}
				{@const bp = projectBlueprints[project.index]}
				<div
					class="deck-panel"
					class:is-active={isActive}
					id={`project-${project.index}`}
				>
					{#if isActive}
						<div class="stage-card">
							<!-- Top Chrome + Mode Switcher -->
							<div class="stage-bar">
								<div class="stage-chrome">
									{#if bp.chromeKind === 'browser'}
										<span class="chrome-dots" aria-hidden="true">
											<span></span><span></span><span></span>
										</span>
									{:else}
										<span class="chrome-mobile-icon" aria-hidden="true">
											<Smartphone size={14} />
										</span>
									{/if}
									<span class="chrome-label">{bp.chromeLabel}</span>
									{#if project.status === 'In progress'}
										<span class="chrome-live" aria-label={t('Live', 'Aktif')}>
											<span class="live-dot" aria-hidden="true"></span>
											<span>LIVE</span>
										</span>
									{/if}
								</div>

								<div
									class="mode-switch"
									role="group"
									aria-label={t('Inspection view mode', 'Mode tampilan inspeksi')}
								>
									<button
										type="button"
										class="mode-btn"
										class:is-active={activeMode === 'preview'}
										aria-pressed={activeMode === 'preview'}
										onclick={() => applyModePreset(100, false)}
										onmouseenter={() => (hoveredMode = 'preview')}
										onmouseleave={() => (hoveredMode = null)}
										onfocus={() => (hoveredMode = 'preview')}
										onblur={() => (hoveredMode = null)}
									>
										<span class="mi-wrap" aria-hidden="true">
											<Eye size={13} animate={hoveredMode === 'preview'} />
										</span>
										<span>{t('Preview', 'Tampilan')}</span>
									</button>
									<button
										type="button"
										class="mode-btn"
										class:is-active={activeMode === 'xray'}
										aria-pressed={activeMode === 'xray'}
										onclick={() => applyModePreset(52, true)}
										onmouseenter={() => (hoveredMode = 'xray')}
										onmouseleave={() => (hoveredMode = null)}
										onfocus={() => (hoveredMode = 'xray')}
										onblur={() => (hoveredMode = null)}
									>
										<span class="mi-wrap" aria-hidden="true">
											<Layers size={13} animate={hoveredMode === 'xray'} />
										</span>
										<span>X-Ray</span>
									</button>
									<button
										type="button"
										class="mode-btn"
										class:is-active={activeMode === 'blueprint'}
										aria-pressed={activeMode === 'blueprint'}
										onclick={() => applyModePreset(0, true)}
										onmouseenter={() => (hoveredMode = 'blueprint')}
										onmouseleave={() => (hoveredMode = null)}
										onfocus={() => (hoveredMode = 'blueprint')}
										onblur={() => (hoveredMode = null)}
									>
										<span class="mi-wrap" aria-hidden="true">
											<Cpu size={13} animate={hoveredMode === 'blueprint'} />
										</span>
										<span>{t('Blueprint', 'Cetak Biru')}</span>
									</button>
								</div>
							</div>

							<!-- 2D Dual-Layer X-Ray Viewport -->
							<!-- svelte-ignore a11y_no_static_element_interactions -->
							<div
								class="xray-viewport"
								class:is-dragging={isDragging}
								bind:this={viewportEl}
								onpointerdown={handleViewportPointerDown}
								onpointermove={handleViewportPointerMove}
								onpointerup={handleViewportPointerUp}
								onpointercancel={handleViewportPointerUp}
							>
								<!-- Bottom Layer: Deep Maritime Indigo Architectural Blueprint -->
								<div class="blueprint-layer" aria-hidden={activeMode === 'preview'}>
									<span class="bp-tick bp-tick-tl" aria-hidden="true"></span>
									<span class="bp-tick bp-tick-tr" aria-hidden="true"></span>
									<span class="bp-tick bp-tick-bl" aria-hidden="true"></span>
									<span class="bp-tick bp-tick-br" aria-hidden="true"></span>

									<div class="bp-head">
										<div class="bp-head-left">
											<span class="bp-code">{bp.code} · {project.name.toUpperCase()}</span>
											<span class="bp-platform">{loc(bp.platformBadge)}</span>
										</div>
										<span class="bp-metric">{loc(bp.summaryMetric)}</span>
									</div>

									<div class="bp-flow">
										{#each bp.nodes as node, nodeIdx}
											<div class="bp-node">
												<div class="bp-node-eyebrow">
													<span class="bp-step">{node.step}</span>
													<span class="bp-sep" aria-hidden="true">/</span>
													<span class="bp-layer-name">{loc(node.layer)}</span>
												</div>
												<h4 class="bp-node-title">{loc(node.title)}</h4>
												<p class="bp-node-detail">{loc(node.detail)}</p>
												<ul class="bp-chips">
													{#each node.chips as chip}
														<li>{chip}</li>
													{/each}
												</ul>
											</div>

											{#if nodeIdx < bp.nodes.length - 1}
												<div class="bp-connector" aria-hidden="true">
													<svg viewBox="0 0 28 16" width="28" height="16" fill="none">
														<path
															d="M2 8H24M24 8L18.5 2.5M24 8L18.5 13.5"
															stroke="currentColor"
															stroke-width="1.6"
															stroke-linecap="round"
															stroke-linejoin="round"
														/>
													</svg>
												</div>
											{/if}
										{/each}
									</div>

									<div class="bp-foot" aria-hidden="true">
										<span>{t('Architecture schematic', 'Skema arsitektur')}</span>
										<span>{t('Drag handle right to restore UI', 'Geser handle ke kanan untuk kembali ke UI')}</span>
									</div>
								</div>

								<!-- Top Layer: Clipped Real Project UI Showcase -->
								<div
									class="ui-layer"
									style={`clip-path: inset(0 ${100 - split}% 0 0);`}
								>
									<img
										src={asset(project.image.src)}
										alt={loc(project.image.alt)}
										width={project.image.width}
										height={project.image.height}
										draggable="false"
									/>
								</div>

								<!-- Draggable 2D X-Ray Divider & Handle -->
								<div class="xray-line" style={`left: ${split}%;`} aria-hidden="true"></div>
								<button
									type="button"
									class="xray-handle"
									style={`left: clamp(22px, ${split}%, calc(100% - 22px));`}
									role="slider"
									aria-label={t(
										`Adjust UI and blueprint split for ${project.name}`,
										`Atur perbandingan UI dan cetak biru untuk ${project.name}`
									)}
									aria-valuemin={0}
									aria-valuemax={100}
									aria-valuenow={uiPct}
									aria-valuetext={`${uiPct}% UI, ${blueprintPct}% Blueprint`}
									onpointerdown={handleHandlePointerDown}
									onpointermove={handleHandlePointerMove}
									onpointerup={handleHandlePointerUp}
									onpointercancel={handleHandlePointerUp}
									onkeydown={handleHandleKeyDown}
								>
									<MoveHorizontal size={16} aria-hidden="true" />
								</button>
								<span
									class="xray-readout"
									style={`left: clamp(72px, ${split}%, calc(100% - 72px));`}
									aria-hidden="true"
								>
									{#if hydrated}
										<NumberFlowGroup>
											<span>UI&nbsp;</span><NumberFlow value={uiPct} suffix="%" animated={!isDragging} /><span>&nbsp;·&nbsp;ARCH&nbsp;</span><NumberFlow value={blueprintPct} suffix="%" animated={!isDragging} />
										</NumberFlowGroup>
									{:else}
										UI {uiPct}% · ARCH {blueprintPct}%
									{/if}
								</span>
							</div>

							<!-- Synced Project Dossier Footer -->
							{#key project.index}
								<article class="dossier-panel" aria-label={project.name}>
									<div class="dossier-main">
										<div class="dossier-meta">
											<span class="dossier-index">{project.index} / {loc(project.kind)}</span>
											{#if project.status === 'In progress'}
												<span class="status-pill status-live">
													<span class="live-dot" aria-hidden="true"></span>
													{t('Live demo', 'Live demo')}
												</span>
											{:else}
												<span class="status-pill">{t('Shipped to client', 'Selesai untuk klien')}</span>
											{/if}
										</div>

										<h3 class="dossier-title">{project.name}</h3>
										<p class="dossier-desc">{loc(project.description)}</p>

										<ul class="folder-tags" aria-label={t('Technologies', 'Teknologi')}>
											{#each project.tags as tag}
												<li class="folder-tag">{tag}</li>
											{/each}
										</ul>
									</div>

									<div class="dossier-side">
										<p class="dossier-role">
											<span>{t('Role', 'Peran')}</span>
											<strong>{loc(project.role)}</strong>
										</p>

										<div class="dossier-actions">
											{#if project.demo}
												<a
													class="btn-demo"
													href={project.demo}
													target="_blank"
													rel="noopener noreferrer"
													onmouseenter={() => (hoveredDemo = true)}
													onmouseleave={() => (hoveredDemo = false)}
													onfocus={() => (hoveredDemo = true)}
													onblur={() => (hoveredDemo = false)}
												>
													<span>{t('Open live demo', 'Buka live demo')}</span>
													<span class="mi-wrap" aria-hidden="true">
														<SquareArrowOutUpRight size={14} animate={hoveredDemo} />
													</span>
												</a>
											{/if}
											<button
												type="button"
												class="btn-case"
												class:is-primary={!project.demo}
												onclick={() => openCaseStudy(idx)}
												onmouseenter={() => (hoveredCase = true)}
												onmouseleave={() => (hoveredCase = false)}
												onfocus={() => (hoveredCase = true)}
												onblur={() => (hoveredCase = false)}
											>
												<span>{t('Read case study', 'Baca studi kasus')}</span>
												<span class="mi-wrap" aria-hidden="true">
													<AnimatedArrowUpRight size={14} animate={hoveredCase} />
												</span>
											</button>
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
									</div>
								</article>
							{/key}
						</div>
					{:else}
						<!-- Collapsed Desktop Spine -->
						<button
							type="button"
							class="spine-trigger"
							aria-label={`${t('Inspect project', 'Lihat proyek')} ${project.index} ${project.name}`}
							onclick={() => selectProject(idx)}
						>
							<img
								class="spine-backdrop"
								src={asset(project.image.src)}
								alt=""
								loading="lazy"
								decoding="async"
								aria-hidden="true"
							/>
							<span class="spine-scrim" aria-hidden="true"></span>

							<span class="spine-top">
								<span class="spine-index">{project.index}</span>
								<span
									class="spine-dot"
									class:is-live={project.status === 'In progress'}
									aria-hidden="true"
								></span>
							</span>

							<span class="spine-mid">
								<span class="spine-icon" aria-hidden="true">
									{#if idx === 0}
										<Laptop size={15} />
									{:else}
										<Smartphone size={15} />
									{/if}
								</span>
								<span class="spine-title">{project.name}</span>
							</span>

							<span class="spine-orb" aria-hidden="true">
								<span class="mi-wrap">
									<AnimatedArrowUpRight size={15} />
								</span>
							</span>
						</button>
					{/if}
				</div>
			{/each}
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
							selectProject(modalIndex);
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
							selectProject(modalIndex);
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
									<span class="mi-wrap">
										<SquareArrowOutUpRight size={16} />
									</span>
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
		margin-bottom: clamp(1.85rem, 3.5vw, 2.75rem);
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
	   MOBILE & TABLET SEGMENTED TABS (< 1024px)
	   ========================================================== */
	.mobile-project-tabs {
		display: none;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.mobile-tab {
		min-height: 44px;
		flex: 1 1 auto;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0 0.9rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-text);
		font: 500 0.84rem/1 var(--font-body);
		cursor: pointer;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			border-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out);
	}

	.mobile-tab:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.mobile-tab.is-active {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	.mobile-tab-num {
		font: 600 0.72rem/1 var(--font-mono);
		opacity: 0.78;
	}

	.mobile-tab-icon {
		display: inline-grid;
		place-items: center;
		opacity: 0.88;
	}

	/* ==========================================================
	   EXPANDING 2D ARCHIVE SPINE DECK
	   ========================================================== */
	.spine-deck {
		display: flex;
		align-items: stretch;
		gap: 14px;
	}

	.deck-panel {
		flex: 0 0 92px;
		min-width: 0;
		display: flex;
		border-radius: var(--radius-lg);
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		overflow: hidden;
		transition:
			border-color var(--dur-micro) var(--ease-out),
			box-shadow var(--dur-micro) var(--ease-out);
	}

	.deck-panel.is-active {
		flex: 1 1 0%;
		box-shadow: var(--shadow-card);
	}

	.deck-panel:not(.is-active):hover {
		border-color: var(--color-accent);
	}

	/* Collapsed Spine Button */
	.spine-trigger {
		position: relative;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: 1.35rem 0.65rem;
		border: 0;
		background: transparent;
		color: var(--color-text);
		cursor: pointer;
		overflow: hidden;
		transition: transform var(--dur-micro) var(--ease-out);
	}

	.spine-backdrop {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		opacity: 0.14;
		transition:
			opacity 320ms var(--ease-out),
			transform 420ms var(--ease-out);
	}

	.spine-scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			rgba(255, 255, 255, 0.92) 0%,
			rgba(255, 255, 255, 0.82) 50%,
			rgba(255, 255, 255, 0.94) 100%
		);
	}

	:global([data-theme='dark']) .spine-scrim {
		background: linear-gradient(
			180deg,
			rgba(19, 30, 52, 0.92) 0%,
			rgba(19, 30, 52, 0.8) 50%,
			rgba(19, 30, 52, 0.94) 100%
		);
	}

	.spine-trigger:hover .spine-backdrop {
		opacity: 0.28;
		transform: scale(1.04);
	}

	.spine-top,
	.spine-mid,
	.spine-orb {
		position: relative;
		z-index: 1;
	}

	.spine-top {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	.spine-index {
		font: 600 0.76rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		color: var(--color-text-muted);
	}

	.spine-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-border-strong);
	}

	.spine-dot.is-live {
		background: var(--color-accent);
		animation: radarPulse 2.4s ease-out infinite;
	}

	.spine-mid {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
	}

	.spine-icon {
		display: grid;
		place-items: center;
		color: var(--color-accent);
	}

	.spine-title {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font: 500 1.08rem/1 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-text);
		white-space: nowrap;
	}

	.spine-orb {
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-text);
		transition:
			background-color var(--dur-micro) var(--ease-out),
			border-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.spine-trigger:hover .spine-orb {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
		transform: translateY(-2px);
	}

	/* ==========================================================
	   EXPANDED ACTIVE STAGE & CHROME BAR
	   ========================================================== */
	.stage-card {
		width: 100%;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.stage-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 0.85rem clamp(1rem, 2vw, 1.4rem);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface-muted);
	}

	.stage-chrome {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		min-width: 0;
	}

	.chrome-dots {
		display: inline-flex;
		align-items: center;
		gap: 5px;
	}

	.chrome-dots span {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--color-border-strong);
	}

	.chrome-mobile-icon {
		display: inline-grid;
		place-items: center;
		color: var(--color-accent);
	}

	.chrome-label {
		font: 500 0.76rem/1.2 var(--font-mono);
		color: var(--color-text-secondary);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.chrome-live {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.24rem 0.55rem;
		border-radius: var(--radius-pill);
		background: var(--color-accent-tint);
		color: var(--color-accent);
		font: 600 0.65rem/1 var(--font-mono);
		letter-spacing: 0.05em;
	}

	.mode-switch {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		padding: 3px;
		border-radius: var(--radius-pill);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
	}

	.mode-btn {
		min-height: 36px;
		display: inline-flex;
		align-items: center;
		gap: 0.38rem;
		padding: 0 0.78rem;
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: var(--color-text-muted);
		font: 500 0.78rem/1 var(--font-body);
		cursor: pointer;
		transition:
			background-color 200ms var(--ease-out),
			color 200ms var(--ease-out);
	}

	.mode-btn:hover {
		color: var(--color-text);
	}

	.mode-btn.is-active {
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	/* ==========================================================
	   2D DUAL-LAYER X-RAY VIEWPORT
	   ========================================================== */
	.xray-viewport {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		background: #0F2352;
		overflow: hidden;
		user-select: none;
		touch-action: pan-y;
		cursor: ew-resize;
	}

	/* Bottom Layer: Deep Maritime Indigo Blueprint */
	.blueprint-layer {
		position: relative;
		width: 100%;
		height: 100%;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: clamp(0.85rem, 1.8vw, 1.35rem);
		padding: clamp(1rem, 2.5vw, 1.85rem);
		background:
			linear-gradient(to right, rgba(96, 165, 250, 0.09) 1px, transparent 1px),
			linear-gradient(to bottom, rgba(96, 165, 250, 0.09) 1px, transparent 1px),
			linear-gradient(155deg, #0B193C 0%, #0F2352 55%, #0B1633 100%);
		background-size: 28px 28px, 28px 28px, 100% 100%;
		color: #F7F9FC;
	}

	.bp-tick {
		position: absolute;
		width: 12px;
		height: 12px;
		border-color: rgba(147, 197, 253, 0.36);
		border-style: solid;
		border-width: 0;
		pointer-events: none;
	}

	.bp-tick-tl {
		top: 10px;
		left: 10px;
		border-top-width: 1.5px;
		border-left-width: 1.5px;
	}

	.bp-tick-tr {
		top: 10px;
		right: 10px;
		border-top-width: 1.5px;
		border-right-width: 1.5px;
	}

	.bp-tick-bl {
		bottom: 10px;
		left: 10px;
		border-bottom-width: 1.5px;
		border-left-width: 1.5px;
	}

	.bp-tick-br {
		bottom: 10px;
		right: 10px;
		border-bottom-width: 1.5px;
		border-right-width: 1.5px;
	}

	.bp-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.6rem;
	}

	.bp-head-left {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.65rem;
	}

	.bp-code {
		font: 600 0.72rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		color: #93C5FD;
	}

	.bp-platform {
		font: 500 0.72rem/1 var(--font-mono);
		color: #C7D6EE;
		opacity: 0.85;
	}

	.bp-metric {
		padding: 0.32rem 0.72rem;
		border-radius: var(--radius-pill);
		background: rgba(96, 165, 250, 0.14);
		border: 1px solid rgba(96, 165, 250, 0.3);
		color: #DCE7FF;
		font: 500 0.7rem/1 var(--font-mono);
	}

	.bp-flow {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr) auto minmax(0, 1fr);
		align-items: stretch;
		gap: clamp(0.45rem, 1vw, 0.85rem);
		margin-block: auto;
	}

	.bp-node {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: clamp(0.8rem, 1.5vw, 1.2rem);
		border-radius: var(--radius-md);
		background: rgba(11, 18, 33, 0.56);
		border: 1px solid rgba(96, 165, 250, 0.24);
	}

	.bp-node-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font: 600 0.68rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: #60A5FA;
	}

	.bp-sep {
		opacity: 0.45;
	}

	.bp-node-title {
		font: 500 clamp(0.98rem, 1.35vw, 1.18rem)/1.2 var(--font-display);
		letter-spacing: -0.02em;
		color: #F7F9FC;
	}

	.bp-node-detail {
		font-size: clamp(0.78rem, 1.05vw, 0.86rem);
		line-height: 1.48;
		color: #C7D6EE;
	}

	.bp-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.32rem;
		margin-top: auto;
		padding-top: 0.35rem;
	}

	.bp-chips li {
		padding: 0.24rem 0.52rem;
		border-radius: var(--radius-pill);
		background: rgba(96, 165, 250, 0.14);
		border: 1px solid rgba(96, 165, 250, 0.28);
		color: #DCE7FF;
		font: 500 0.66rem/1 var(--font-mono);
	}

	.bp-connector {
		display: flex;
		align-items: center;
		justify-content: center;
		color: #60A5FA;
		opacity: 0.78;
	}

	.bp-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		padding-top: 0.65rem;
		border-top: 1px solid rgba(96, 165, 250, 0.18);
		font: 500 0.68rem/1.2 var(--font-mono);
		color: rgba(199, 214, 238, 0.75);
	}

	/* Top Layer: Clipped UI Preview */
	.ui-layer {
		position: absolute;
		inset: 0;
		z-index: 2;
		background: var(--color-surface-muted);
		pointer-events: none;
		transition: clip-path 380ms var(--ease-out);
	}

	.xray-viewport.is-dragging .ui-layer {
		transition: none;
	}

	.ui-layer img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}

	/* Draggable 2D X-Ray Divider & Handle */
	.xray-line {
		position: absolute;
		top: 0;
		bottom: 0;
		z-index: 4;
		width: 2px;
		transform: translateX(-50%);
		background: #60A5FA;
		box-shadow: 0 0 12px rgba(96, 165, 250, 0.85);
		pointer-events: none;
		transition: left 380ms var(--ease-out);
	}

	.xray-handle {
		position: absolute;
		top: 50%;
		z-index: 5;
		width: 44px;
		height: 44px;
		transform: translate(-50%, -50%);
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 2px solid #93C5FD;
		background: #0B1221;
		color: #F7F9FC;
		box-shadow: 0 8px 22px rgba(11, 18, 33, 0.45);
		cursor: ew-resize;
		pointer-events: auto;
		touch-action: none;
		transition:
			left 380ms var(--ease-out),
			transform 200ms var(--ease-out),
			background-color 200ms var(--ease-out),
			border-color 200ms var(--ease-out);
	}

	.xray-handle:hover,
	.xray-viewport.is-dragging .xray-handle {
		background: var(--color-accent);
		border-color: #FFFFFF;
		transform: translate(-50%, -50%) scale(1.08);
	}

	.xray-readout {
		position: absolute;
		z-index: 5;
		bottom: 12px;
		transform: translateX(-50%);
		display: inline-flex;
		align-items: baseline;
		padding: 0.3rem 0.62rem;
		border-radius: var(--radius-pill);
		background: rgba(11, 18, 33, 0.88);
		border: 1px solid rgba(147, 197, 253, 0.35);
		color: #DCE7FF;
		font: 500 0.66rem/1 var(--font-mono);
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		transition:
			left 380ms var(--ease-out),
			opacity 200ms var(--ease-out);
	}

	.xray-viewport.is-dragging .xray-line,
	.xray-viewport.is-dragging .xray-handle,
	.xray-viewport.is-dragging .xray-readout {
		transition: none;
	}

	.xray-viewport:hover .xray-readout,
	.xray-viewport.is-dragging .xray-readout,
	.xray-handle:focus-visible + .xray-readout {
		opacity: 1;
	}

	/* ==========================================================
	   SYNCED PROJECT DOSSIER FOOTER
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

	/* ==========================================================
	   RESPONSIVE BREAKPOINTS
	   ========================================================== */
	@media (max-width: 1180px) {
		.deck-panel {
			flex: 0 0 82px;
		}
	}

	@media (max-width: 1023px) {
		.work-head,
		.dossier-panel,
		.case-hero,
		.case-details {
			grid-template-columns: 1fr;
		}

		.mobile-project-tabs {
			display: flex;
		}

		.spine-deck {
			display: block;
		}

		.deck-panel:not(.is-active) {
			display: none;
		}
	}

	@media (max-width: 679px) {
		.stage-bar {
			padding: 0.75rem 0.9rem;
		}

		.mode-switch {
			width: 100%;
			justify-content: space-between;
		}

		.mode-btn {
			flex: 1 1 0;
			justify-content: center;
			min-height: 40px;
			padding: 0 0.5rem;
			font-size: 0.75rem;
		}

		.xray-viewport {
			aspect-ratio: auto;
			min-height: 320px;
		}

		.blueprint-layer {
			min-height: 320px;
			gap: 0.75rem;
			padding: 1rem 0.9rem;
		}

		.bp-flow {
			grid-template-columns: 1fr;
			gap: 0.55rem;
		}

		.bp-connector {
			display: none;
		}

		.bp-node {
			padding: 0.72rem 0.85rem;
			gap: 0.3rem;
		}

		.bp-foot {
			display: none;
		}

		.ui-layer {
			padding: 0.75rem;
			display: flex;
			align-items: center;
			justify-content: center;
			background-color: var(--color-surface-muted);
			background-image: radial-gradient(rgba(29, 78, 216, 0.14) 1px, transparent 1px);
			background-size: 16px 16px;
		}

		:global([data-theme='dark']) .ui-layer {
			background-image: radial-gradient(rgba(96, 165, 250, 0.2) 1px, transparent 1px);
		}

		.ui-layer img {
			width: 100%;
			height: auto;
			max-height: 100%;
			aspect-ratio: 16 / 9;
			object-fit: cover;
			border-radius: var(--radius-sm);
			border: 1px solid var(--color-border);
			box-shadow: var(--shadow-card);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ui-layer,
		.xray-line,
		.xray-handle,
		.xray-readout,
		.spine-trigger,
		.spine-backdrop,
		.spine-orb,
		.dossier-panel,
		.case-backdrop,
		.case-dialog {
			transition: none !important;
			animation: none !important;
		}

		.live-dot,
		.spine-dot.is-live {
			animation: none !important;
		}
	}
</style>

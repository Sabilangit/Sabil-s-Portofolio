<script lang="ts">
	import { ArrowUpRight, ChevronDown, Folder, FolderOpen } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import { projects, toolkit } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	let {
		onProjectJump
	}: {
		onProjectJump?: (event: MouseEvent, projectIndex: string) => void;
	} = $props();

	// Mobile/click open state (first folder open by default on touch screens)
	let openFolders = $state<Record<number, boolean>>({ 0: true });
	// Desktop hover / click-pin state
	let pinnedFolders = $state<Record<number, boolean>>({});

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	function toggleMobileFolder(idx: number) {
		openFolders = { ...openFolders, [idx]: !openFolders[idx] };
	}

	function toggleDesktopPin(idx: number) {
		pinnedFolders = { ...pinnedFolders, [idx]: !pinnedFolders[idx] };
	}

	function fanAngle(itemIdx: number, total: number): number {
		const mid = (total - 1) / 2;
		return Math.round((itemIdx - mid) * 4.5 * 10) / 10;
	}

	function fanShiftY(itemIdx: number, total: number): number {
		const mid = (total - 1) / 2;
		return Math.round(Math.abs(itemIdx - mid) * 3);
	}
</script>

<section class="toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
	<div class="wrap">
		<div class="split-head reveal-block">
			<div class="head-left">
				<p class="eyebrow">
					<span class="eyebrow-mark" aria-hidden="true"></span>
					<span>Toolkit</span>
				</p>
				<h2 class="section-h2" id="toolkit-title">
					{t('Tools used across shipped work.', 'Teknologi di setiap proyek nyata.')}
				</h2>
			</div>
			<div class="head-right">
				<p class="head-lead">
					{t(
						'Every language, framework, and database below is used directly in the live web app or shipped Android projects above.',
						'Setiap bahasa, framework, dan database di bawah ini dipakai langsung pada aplikasi web live maupun aplikasi Android klien di atas.'
					)}
				</p>
				<p class="folder-hint-desktop">
					<FolderOpen size={14} aria-hidden="true" />
					<span>{t('Hover a folder to open its stack', 'Arahkan kursor ke folder untuk membuka isinya')}</span>
				</p>
				<p class="folder-hint-mobile">
					<FolderOpen size={14} aria-hidden="true" />
					<span>{t('Tap a folder to expand or collapse', 'Ketuk folder untuk membuka atau menutup isinya')}</span>
				</p>
			</div>
		</div>

		<div class="folders-grid">
			{#each toolkit as group, idx}
				{@const isMobileOpen = Boolean(openFolders[idx])}
				{@const isPinned = Boolean(pinnedFolders[idx])}
				<article
					class="kit-folder reveal-block"
					class:is-mobile-open={isMobileOpen}
					class:is-pinned={isPinned}
					style={`--reveal-delay: ${idx * 70}ms;`}
				>
					<!-- Folder Top Ear Tab -->
					<div class="folder-ear">
						<span class="folder-ear-num">{String(idx + 1).padStart(2, '0')}</span>
						<span class="folder-ear-sep" aria-hidden="true">/</span>
						<span class="folder-ear-count">
							{group.items.length} {t('files', 'alat')}
						</span>
					</div>

					<!-- Folder Outer Shell -->
					<div class="folder-shell">
						<!-- Back Pocket + Peeking Interactive Tool Sheets -->
						<div class="folder-pocket-back" aria-hidden="true">
							<div class="peeking-sheets">
								{#each group.items as item, itemIdx}
									<div
										class="peek-sheet"
										style={`--sheet-i: ${itemIdx}; --fan-rot: ${fanAngle(itemIdx, group.items.length)}deg; --fan-y: ${fanShiftY(itemIdx, group.items.length)}px;`}
									>
										<img
											src={asset(item.icon)}
											alt=""
											width="20"
											height="20"
											loading="lazy"
											decoding="async"
											class:invert-dark={item.invertDark}
											class:brighten-dark={item.brightenDark}
										/>
										<span>{item.name}</span>
									</div>
								{/each}
							</div>
						</div>

						<!-- Front Folder Cover / Pocket -->
						<div class="folder-front">
							<div class="folder-front-head">
								<div class="folder-title-group">
									<div class="folder-icon-badge" aria-hidden="true">
										<span class="icon-closed"><Folder size={17} /></span>
										<span class="icon-open"><FolderOpen size={17} /></span>
									</div>
									<div>
										<h3>{loc(group.label)}</h3>
										<p class="folder-note">{loc(group.note)}</p>
									</div>
								</div>

								<!-- Desktop Pin Button -->
								<button
									type="button"
									class="folder-toggle desktop-pin"
									aria-pressed={isPinned}
									aria-label={isPinned
										? `${t('Unpin', 'Lepas sematan')} ${loc(group.label)}`
										: `${t('Keep open', 'Biarkan terbuka')} ${loc(group.label)}`}
									title={isPinned ? t('Pinned open', 'Terbuka') : t('Click to keep open', 'Klik agar tetap terbuka')}
									onclick={() => toggleDesktopPin(idx)}
								>
									<ChevronDown size={16} aria-hidden="true" />
								</button>

								<!-- Mobile Tap Accordion Button -->
								<button
									type="button"
									class="folder-toggle mobile-toggle"
									aria-expanded={isMobileOpen}
									aria-controls={`folder-body-${idx}`}
									aria-label={`${isMobileOpen ? t('Collapse', 'Tutup') : t('Expand', 'Buka')} ${loc(group.label)}`}
									onclick={() => toggleMobileFolder(idx)}
								>
									<ChevronDown size={16} aria-hidden="true" />
								</button>
							</div>

							<!-- Compact preview icons strip visible when closed on mobile -->
							<div class="closed-preview-bar" aria-hidden="true">
								<div class="preview-icons">
									{#each group.items as item}
										<span class="preview-dot-icon" title={item.name}>
											<img
												src={asset(item.icon)}
												alt=""
												width="15"
												height="15"
												loading="lazy"
												decoding="async"
												class:invert-dark={item.invertDark}
												class:brighten-dark={item.brightenDark}
											/>
										</span>
									{/each}
								</div>
								<span class="preview-cue-desktop">{t('Hover to inspect', 'Hover untuk buka')}</span>
								<span class="preview-cue-mobile">{t('Tap to open', 'Ketuk untuk buka')}</span>
							</div>

							<!-- Expandable Contents inside the Folder -->
							<div class="folder-drawer" id={`folder-body-${idx}`}>
								<div class="folder-drawer-inner">
									<ul class="tool-chips" aria-label={loc(group.label)}>
										{#each group.items as item, chipIdx}
											<li class="tool-chip" style={`--chip-i: ${chipIdx};`}>
												<img
													src={asset(item.icon)}
													alt=""
													width="18"
													height="18"
													loading="lazy"
													decoding="async"
													class:invert-dark={item.invertDark}
													class:brighten-dark={item.brightenDark}
												/>
												<span>{item.name}</span>
											</li>
										{/each}
									</ul>

									<div class="tool-foot">
										{#if group.usedIn.length > 0}
											<span class="tool-foot-label">{t('Applied in', 'Dipakai di')}</span>
											<span class="tool-foot-links">
												{#each group.usedIn as projName, pIdx}
													{@const target = projects.find((p) => p.name === projName)}
													{#if target}
														<a
															href={`#project-${target.index}`}
															onclick={(e) => onProjectJump?.(e, target.index)}
														>
															<span>{projName}</span>
															<ArrowUpRight size={12} aria-hidden="true" />
														</a>{#if pIdx < group.usedIn.length - 1}<span class="link-sep">·</span>{/if}
													{:else if projName === 'Portfolio'}
														<a href="#top">
															<span>{t('This portfolio', 'Portofolio ini')}</span>
															<ArrowUpRight size={12} aria-hidden="true" />
														</a>{#if pIdx < group.usedIn.length - 1}<span class="link-sep">·</span>{/if}
													{:else}
														<span>{projName}</span>{#if pIdx < group.usedIn.length - 1}<span class="link-sep">·</span>{/if}
													{/if}
												{/each}
											</span>
										{:else}
											<span class="tool-foot-label">{t('Scope', 'Cakupan')}</span>
											<span class="tool-foot-scope">{t('Across all projects', 'Di semua proyek')}</span>
										{/if}
									</div>
								</div>
							</div>
						</div>
					</div>
				</article>
			{/each}
		</div>
	</div>
</section>

<style>
	.toolkit-section {
		padding-block: clamp(4.5rem, 8vw, 7.5rem);
		background: var(--color-bg);
		border-top: 1px solid var(--color-border);
	}

	.split-head {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
		gap: clamp(1.5rem, 4vw, 4rem);
		align-items: end;
		margin-bottom: clamp(2.5rem, 4.5vw, 3.75rem);
	}

	.head-left {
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
		max-width: 16ch;
		font: 500 clamp(2.1rem, 3.9vw, 3.5rem)/1.03 var(--font-display);
		letter-spacing: -0.035em;
		color: var(--color-text);
	}

	.head-right {
		display: flex;
		flex-direction: column;
		gap: 0.85rem;
	}

	.head-lead {
		max-width: 44ch;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	.folder-hint-desktop,
	.folder-hint-mobile {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		font: 500 0.76rem/1.2 var(--font-mono);
		color: var(--color-accent);
	}

	.folder-hint-mobile {
		display: none;
	}

	/* 2x2 Tactile Folder Grid */
	.folders-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1.5rem, 2.6vw, 2.15rem);
		align-items: start;
	}

	.kit-folder {
		position: relative;
		display: flex;
		flex-direction: column;
	}

	/* Top Folder Ear Tab */
	.folder-ear {
		position: relative;
		z-index: 1;
		width: fit-content;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		margin-left: 18px;
		margin-bottom: -1px;
		padding: 0.42rem 0.95rem 0.48rem;
		border-radius: 14px 14px 0 0;
		background: var(--color-surface-subtle);
		border: 1px solid var(--color-border);
		border-bottom: 0;
		font: 500 0.72rem/1 var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
		color: var(--color-text-secondary);
		transition:
			background-color 280ms var(--ease-out),
			border-color 280ms var(--ease-out),
			color 280ms var(--ease-out),
			transform 280ms var(--ease-out);
	}

	.folder-ear-num {
		color: var(--color-accent);
		font-weight: 600;
		transition: color 280ms var(--ease-out);
	}

	.folder-ear-sep {
		opacity: 0.4;
	}

	/* Folder Body Container */
	.folder-shell {
		position: relative;
		border-radius: 22px;
		background: var(--color-surface-subtle);
		border: 1px solid var(--color-border);
		padding: 12px 12px 12px;
		box-shadow: var(--shadow-card);
		transition:
			border-color 300ms var(--ease-out),
			box-shadow 300ms var(--ease-out),
			transform 320ms var(--ease-out);
	}

	/* Back Pocket + Peeking File Sheets */
	.folder-pocket-back {
		position: relative;
		height: 54px;
		margin-bottom: -16px;
		border-radius: 14px 14px 0 0;
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-accent-tint) 42%, var(--color-surface-muted)) 0%,
			var(--color-surface-muted) 100%
		);
		box-shadow: inset 0 8px 16px -12px rgba(15, 23, 42, 0.25);
		overflow: visible;
	}

	.peeking-sheets {
		position: absolute;
		inset: 10px 10px 0;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		gap: 8px;
		pointer-events: none;
	}

	.peek-sheet {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.45rem 0.7rem 0.65rem;
		border-radius: 11px 11px 4px 4px;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow: 0 6px 14px -8px rgba(15, 23, 42, 0.26);
		font: 500 0.72rem/1 var(--font-mono);
		color: var(--color-text);
		white-space: nowrap;
		transform: translateY(14px) rotate(calc(var(--fan-rot) * 0.35));
		opacity: 0.88;
		transition:
			transform 420ms cubic-bezier(0.34, 1.4, 0.64, 1) calc(var(--sheet-i) * 32ms),
			opacity 300ms var(--ease-out) calc(var(--sheet-i) * 32ms),
			border-color 280ms var(--ease-out),
			box-shadow 320ms var(--ease-out);
	}

	.peek-sheet span {
		display: none;
	}

	.peek-sheet img {
		width: 20px;
		height: 20px;
		object-fit: contain;
	}

	/* Front Folder Sleeve */
	.folder-front {
		position: relative;
		z-index: 2;
		border-radius: 16px;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		padding: clamp(1.1rem, 2vw, 1.45rem);
		box-shadow:
			0 -8px 20px -14px rgba(15, 23, 42, 0.16),
			0 6px 18px -12px rgba(15, 23, 42, 0.12);
		transition:
			border-color 300ms var(--ease-out),
			box-shadow 300ms var(--ease-out);
	}

	.folder-front-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 0.85rem;
	}

	.folder-title-group {
		display: flex;
		align-items: flex-start;
		gap: 0.85rem;
		min-width: 0;
	}

	.folder-icon-badge {
		position: relative;
		width: 40px;
		height: 40px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 12px;
		background: var(--color-accent-tint);
		color: var(--color-accent);
		transition:
			background-color 280ms var(--ease-out),
			color 280ms var(--ease-out),
			transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.icon-closed,
	.icon-open {
		position: absolute;
		display: grid;
		place-items: center;
		transition:
			opacity 220ms var(--ease-out),
			transform 260ms var(--ease-out);
	}

	.icon-open {
		opacity: 0;
		transform: scale(0.75);
	}

	.folder-title-group h3 {
		font: 500 clamp(1.3rem, 1.8vw, 1.58rem)/1.12 var(--font-display);
		letter-spacing: -0.025em;
		color: var(--color-text);
	}

	.folder-note {
		margin-top: 0.3rem;
		font-size: 0.9rem;
		line-height: 1.5;
		color: var(--color-text-muted);
	}

	.folder-toggle {
		width: 38px;
		height: 38px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text-muted);
		cursor: pointer;
		transition:
			background-color var(--dur-micro) var(--ease-out),
			border-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform 300ms var(--ease-out);
	}

	.folder-toggle:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.mobile-toggle {
		display: none;
	}

	/* Compact Preview Strip (visible when folder is resting/closed) */
	.closed-preview-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		margin-top: 1rem;
		padding-top: 0.85rem;
		border-top: 1px dashed var(--color-border);
		transition:
			opacity 220ms var(--ease-out),
			margin 260ms var(--ease-out),
			padding 260ms var(--ease-out),
			max-height 260ms var(--ease-out);
		max-height: 56px;
		overflow: hidden;
	}

	.preview-icons {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.preview-dot-icon {
		width: 28px;
		height: 28px;
		display: grid;
		place-items: center;
		border-radius: 8px;
		background: var(--color-bg);
		border: 1px solid var(--color-border);
	}

	.preview-dot-icon img {
		width: 15px;
		height: 15px;
		object-fit: contain;
	}

	.preview-cue-desktop,
	.preview-cue-mobile {
		font: 500 0.7rem/1 var(--font-mono);
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--color-text-subtle);
	}

	.preview-cue-mobile {
		display: none;
	}

	/* Expandable Drawer (smooth grid-row animation) */
	.folder-drawer {
		display: grid;
		grid-template-rows: 0fr;
		opacity: 0;
		transition:
			grid-template-rows 380ms var(--ease-out),
			opacity 260ms var(--ease-out);
	}

	.folder-drawer-inner {
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.tool-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding-top: 1.05rem;
		margin-top: 1rem;
		border-top: 1px solid var(--color-border);
	}

	.tool-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.48rem 0.82rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text);
		font: 500 0.84rem/1 var(--font-body);
		opacity: 0;
		transform: translateY(8px) scale(0.96);
		transition:
			opacity 280ms var(--ease-out) calc(var(--chip-i) * 35ms),
			transform 340ms cubic-bezier(0.34, 1.4, 0.64, 1) calc(var(--chip-i) * 35ms),
			border-color 200ms var(--ease-out),
			background-color 200ms var(--ease-out);
	}

	.tool-chip:hover {
		border-color: var(--color-accent);
		background: var(--color-surface);
		transform: translateY(-2px) scale(1.02) !important;
	}

	.tool-chip img {
		width: 18px;
		height: 18px;
		object-fit: contain;
	}

	:global([data-theme='dark']) .peek-sheet img.invert-dark,
	:global([data-theme='dark']) .preview-dot-icon img.invert-dark,
	:global([data-theme='dark']) .tool-chip img.invert-dark {
		filter: invert(1) brightness(1.08);
	}

	:global([data-theme='dark']) .peek-sheet img.brighten-dark,
	:global([data-theme='dark']) .preview-dot-icon img.brighten-dark,
	:global([data-theme='dark']) .tool-chip img.brighten-dark {
		filter: brightness(1.35) saturate(1.1);
	}

	.tool-foot {
		padding-top: 0.8rem;
		border-top: 1px solid var(--color-border);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		font-size: 0.82rem;
	}

	.tool-foot-label {
		font: 500 0.7rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-text-subtle);
	}

	.tool-foot-links {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.35rem;
		font-weight: 500;
	}

	.tool-foot-links a {
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		color: var(--color-accent);
		transition: opacity var(--dur-micro);
	}

	.tool-foot-links a:hover {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.link-sep {
		color: var(--color-text-subtle);
	}

	.tool-foot-scope {
		color: var(--color-text-secondary);
		font-weight: 500;
	}

	/* ==========================================================
	   DESKTOP OPEN STATE (Hover, Keyboard Focus-Within, or Pinned)
	   ========================================================== */
	@media (min-width: 861px) {
		.kit-folder:hover .folder-ear,
		.kit-folder:focus-within .folder-ear,
		.kit-folder.is-pinned .folder-ear {
			background: var(--color-accent);
			border-color: var(--color-accent);
			color: var(--color-cta-ink);
			transform: translateY(-2px);
		}

		.kit-folder:hover .folder-ear-num,
		.kit-folder:focus-within .folder-ear-num,
		.kit-folder.is-pinned .folder-ear-num {
			color: var(--color-cta-ink);
		}

		.kit-folder:hover .folder-shell,
		.kit-folder:focus-within .folder-shell,
		.kit-folder.is-pinned .folder-shell {
			border-color: var(--color-accent);
			transform: translateY(-3px);
			box-shadow: 0 22px 44px -22px rgba(29, 78, 216, 0.28);
		}

		.kit-folder:hover .peek-sheet,
		.kit-folder:focus-within .peek-sheet,
		.kit-folder.is-pinned .peek-sheet {
			transform: translateY(calc(-16px + var(--fan-y))) rotate(var(--fan-rot));
			opacity: 1;
			border-color: var(--color-border-strong);
			box-shadow: 0 12px 22px -10px rgba(15, 23, 42, 0.28);
		}

		.kit-folder:hover .folder-icon-badge,
		.kit-folder:focus-within .folder-icon-badge,
		.kit-folder.is-pinned .folder-icon-badge {
			background: var(--color-cta-bg);
			color: var(--color-cta-ink);
			transform: scale(1.06);
		}

		.kit-folder:hover .icon-closed,
		.kit-folder:focus-within .icon-closed,
		.kit-folder.is-pinned .icon-closed {
			opacity: 0;
			transform: scale(0.75);
		}

		.kit-folder:hover .icon-open,
		.kit-folder:focus-within .icon-open,
		.kit-folder.is-pinned .icon-open {
			opacity: 1;
			transform: scale(1);
		}

		.kit-folder:hover .desktop-pin,
		.kit-folder:focus-within .desktop-pin,
		.kit-folder.is-pinned .desktop-pin {
			transform: rotate(180deg);
			border-color: var(--color-accent);
			color: var(--color-accent);
		}

		.kit-folder:hover .closed-preview-bar,
		.kit-folder:focus-within .closed-preview-bar,
		.kit-folder.is-pinned .closed-preview-bar {
			opacity: 0;
			max-height: 0;
			margin-top: 0;
			padding-top: 0;
			border-top-color: transparent;
		}

		.kit-folder:hover .folder-drawer,
		.kit-folder:focus-within .folder-drawer,
		.kit-folder.is-pinned .folder-drawer {
			grid-template-rows: 1fr;
			opacity: 1;
		}

		.kit-folder:hover .tool-chip,
		.kit-folder:focus-within .tool-chip,
		.kit-folder.is-pinned .tool-chip {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	/* ==========================================================
	   MOBILE & TOUCH ADAPTATION (Tap-to-Open Tactile Folder)
	   ========================================================== */
	@media (max-width: 960px) {
		.split-head {
			grid-template-columns: 1fr;
		}
	}

	@media (max-width: 860px) {
		.folders-grid {
			grid-template-columns: 1fr;
			gap: 1.25rem;
		}

		.folder-hint-desktop,
		.desktop-pin,
		.preview-cue-desktop {
			display: none;
		}

		.folder-hint-mobile {
			display: inline-flex;
		}

		.preview-cue-mobile {
			display: inline;
		}

		.mobile-toggle {
			display: grid;
			width: 44px;
			height: 44px;
		}

		.folder-pocket-back {
			height: 46px;
		}

		.kit-folder.is-mobile-open .folder-ear {
			background: var(--color-accent);
			border-color: var(--color-accent);
			color: var(--color-cta-ink);
		}

		.kit-folder.is-mobile-open .folder-ear-num {
			color: var(--color-cta-ink);
		}

		.kit-folder.is-mobile-open .folder-shell {
			border-color: var(--color-accent);
		}

		.kit-folder.is-mobile-open .peek-sheet {
			transform: translateY(calc(-10px + var(--fan-y))) rotate(var(--fan-rot));
			opacity: 1;
		}

		.kit-folder.is-mobile-open .folder-icon-badge {
			background: var(--color-cta-bg);
			color: var(--color-cta-ink);
		}

		.kit-folder.is-mobile-open .icon-closed {
			opacity: 0;
		}

		.kit-folder.is-mobile-open .icon-open {
			opacity: 1;
			transform: scale(1);
		}

		.kit-folder.is-mobile-open .mobile-toggle {
			transform: rotate(180deg);
			border-color: var(--color-accent);
			color: var(--color-accent);
		}

		.kit-folder.is-mobile-open .closed-preview-bar {
			opacity: 0;
			max-height: 0;
			margin-top: 0;
			padding-top: 0;
			border-top-color: transparent;
		}

		.kit-folder.is-mobile-open .folder-drawer {
			grid-template-rows: 1fr;
			opacity: 1;
		}

		.kit-folder.is-mobile-open .tool-chip {
			opacity: 1;
			transform: translateY(0) scale(1);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.peek-sheet,
		.tool-chip,
		.folder-drawer {
			transition: none !important;
		}
	}
</style>

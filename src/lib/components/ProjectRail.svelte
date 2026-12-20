<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { asset } from '$app/paths';
	import { prefersReducedMotion } from 'svelte/motion';
	import {
		ArrowLeft,
		ArrowRight,
		ArrowUpRight,
		ChevronLeft,
		ChevronRight,
		Monitor,
		Smartphone,
		X
	} from '@lucide/svelte';
	import { SquareArrowOutUpRight } from '@jis3r/icons';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import ProjectPhone from '#lib/components/ProjectPhone.svelte';
	import ContributionReport from '#lib/components/ContributionReport.svelte';
	import { projects, toolkit, type Project } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	// Start with MUSA without changing the hero's indices or the Toolkit anchors.
	const first = projects.findIndex((project) => project.showcase.scene === 'musa');
	const lineup = [...projects.slice(first), ...projects.slice(0, first)];
	const tools = toolkit.flatMap((group) => group.items);
	let active = $state.raw(lineup[0]);
	let previous = $state.raw<Project>();
	let forward = $state(true);
	let section: HTMLElement;
	let stage: HTMLDivElement;
	let dialog: HTMLDialogElement;
	let opener: HTMLElement | null = null;
	let caseOpen = $state(false);
	const modalProject = $derived(caseOpen ? active : null);

	function loc(text: { en: string; id: string }) {
		return text[ui.lang];
	}

	function selectProject(project: Project) {
		if (project === active) return;
		forward = lineup[(lineup.indexOf(active) + 1) % lineup.length] === project;
		previous = prefersReducedMotion.current || caseOpen ? undefined : active;
		active = project;
	}

	function step(delta: number) {
		const index = (lineup.indexOf(active) + delta + lineup.length) % lineup.length;
		selectProject(lineup[index]);
	}

	export function openProject(idx: number) {
		const project = projects[idx];
		if (!project) return;
		selectProject(project);
		showCaseStudy();
	}

	async function showCaseStudy() {
		opener = document.activeElement as HTMLElement | null;
		caseOpen = true;
		await tick();
		dialog.showModal();
		dialog.querySelector<HTMLButtonElement>('.case-close-btn')?.focus();
	}

	function onClose() {
		if (dialog.open) return;
		caseOpen = false;
		const target = opener?.closest('[inert]')
			? stage.querySelector<HTMLButtonElement>('article:not([inert]) .study')
			: opener;
		target?.focus({ preventScroll: true });
		opener = null;
	}

	export function focusProject(projectIndex: string) {
		const project = lineup.find((item) => item.index === projectIndex);
		if (!project) return false;
		selectProject(project);
		section.scrollIntoView({ behavior: prefersReducedMotion.current ? 'instant' : 'smooth' });
		return true;
	}

	function selectFromHash() {
		const match = /^#project-(\d+)$/.exec(location.hash);
		if (match) focusProject(match[1]);
	}

	onMount(selectFromHash);

	function handleKey(event: KeyboardEvent) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
		if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
		if (!caseOpen && !section.contains(document.activeElement)) return;
		event.preventDefault();
		const moveFocus =
			stage.contains(document.activeElement) || document.activeElement?.closest('#projects nav');
		step(event.key === 'ArrowRight' ? 1 : -1);
		if (moveFocus) document.getElementById('project-' + active.index)?.focus({ preventScroll: true });
	}

	function tilt(event: PointerEvent) {
		if (event.pointerType !== 'mouse' || prefersReducedMotion.current) return;
		const rect = stage.getBoundingClientRect();
		const x = (event.clientX - rect.left) / rect.width - 0.5;
		const y = (event.clientY - rect.top) / rect.height - 0.5;
		stage.style.setProperty('--angle-x', -y * 6 + 'deg');
		stage.style.setProperty('--angle-y', x * 8 + 'deg');
	}

	function resetTilt() {
		stage.style.removeProperty('--angle-x');
		stage.style.removeProperty('--angle-y');
	}
</script>

<svelte:window onkeydown={handleKey} onhashchange={selectFromHash} />

<section bind:this={section} id="projects" aria-labelledby="projects-title">
	<div class="wrap reveal-block">
		<header>
			<h2 id="projects-title">{t('Selected work', 'Proyek pilihan')}<span>.</span></h2>
			<nav aria-label={t('Select project', 'Pilih proyek')}>
				{#each lineup as project}
					<button
						id={'project-' + project.index}
						aria-pressed={project === active}
						onclick={() => selectProject(project)}
					>
						<img
							src={asset(`projects/${project.showcase.scene}-thumb.webp`)}
							width="32"
							height="32"
							alt=""
						/>
						{project.name}
					</button>
				{/each}
			</nav>
		</header>

		<div class="showcase">
			<div
				class="stage"
				role="group"
				aria-label={t('Interactive demo', 'Demo interaktif')}
				bind:this={stage}
				class:forward
				onpointermove={tilt}
				onpointerleave={resetTilt}
			>
				{#each lineup as project}
					{@const demo = project.showcase}
					{@const selected = active === project}
					<article
						class={demo.scene}
						aria-label={project.name}
						hidden={!selected && previous !== project}
						inert={!selected}
					>
						<div
							class="art"
							style:background-image={`url("${asset(`projects/${demo.scene}.webp`)}")`}
						></div>
						<div class="copy">
							<div class="platform">
								{#if demo.scene === 'kontribusiq'}
									<Monitor aria-hidden="true" /> Web
								{:else}
									<Smartphone aria-hidden="true" /> Android
								{/if}
								<i></i>{loc(demo.category)}
							</div>
							<h3>{project.name}</h3>
							<p>{loc(demo.description)}</p>
							<div class="links">
								<button class="study" onclick={showCaseStudy}>
									{t('Case study', 'Studi kasus')}
									<ArrowRight aria-hidden="true" />
								</button>
								{#if project.demo}
									<a href={project.demo} target="_blank" rel="noopener noreferrer">
										Demo <ArrowUpRight aria-hidden="true" />
									</a>
								{/if}
								<a
									class="github"
									href={project.source}
									target="_blank"
									rel="noopener noreferrer"
									aria-label={project.name + ' GitHub'}
								>
									<BrandIcon name="github" size={20} /><span>GitHub</span><ArrowUpRight
										aria-hidden="true"
									/>
								</a>
							</div>
						</div>
						<div class="experience">
							{#if demo.scene !== 'kontribusiq'}
								<div class="hint" aria-hidden="true">
									{demo.scene === 'musa'
										? t('Tap the money!', 'Ketuk uangnya!')
										: t('Pick a card!', 'Pilih kartunya!')}
									<svg
										viewBox="0 0 90 58"
										fill="none"
										stroke="currentColor"
										stroke-width="2.4"
										stroke-linecap="round"
										stroke-linejoin="round"
									>
										<path d="M5 14C16 46 57 54 84 8M66 13Q80 10 85 6L84 25" />
									</svg>
								</div>
							{/if}
							<div class="device">
								{#if demo.scene === 'kontribusiq'}
									<ContributionReport />
								{:else}
									<ProjectPhone scene={demo.scene} active={selected && !caseOpen} />
								{/if}
							</div>
						</div>
					</article>
				{/each}
			</div>

			<footer>
				<div class="credits">
					<div>
						<small>{t('My role', 'Peran saya')}</small>
						{loc(active.showcase.role)}
					</div>
					<div>
						<small>{t('Tech stack', 'Teknologi')}</small>
						<div class="tech">
							{#each active.showcase.technologies as name}
								{@const tool = tools.find((item) => item.name === name)}
								<span>
									{#if tool}
										<img src={asset(tool.icon)} class:invert={tool.invertDark} alt="" />
									{/if}
									{name}
								</span>
							{/each}
						</div>
					</div>
				</div>
				<div class="stepper">
					<button
						class="round"
						onclick={() => step(-1)}
						aria-label={t('Previous project', 'Proyek sebelumnya')}
					>
						<ArrowLeft aria-hidden="true" />
					</button>
					<button
						class="round"
						onclick={() => step(1)}
						aria-label={t('Next project', 'Proyek berikutnya')}
					>
						<ArrowRight aria-hidden="true" />
					</button>
				</div>
			</footer>
			<div class="sr-only" role="status">{active.name}</div>
		</div>
	</div>
</section>

<dialog
	bind:this={dialog}
	aria-labelledby="case-study-title"
	onclose={onClose}
	onclick={(event) => {
		if (event.target === dialog) dialog.close();
	}}
>
	{#if modalProject}
		<div class="case-dialog">
			<div class="case-top">
				<span class="case-index">{loc(modalProject.kind)}</span>
				<div class="case-top-actions">
					<button
						class="case-icon-btn"
						aria-label={t('Previous project', 'Proyek sebelumnya')}
						onclick={() => step(-1)}
					>
						<ChevronLeft size={17} aria-hidden="true" />
					</button>
					<button
						class="case-icon-btn"
						aria-label={t('Next project', 'Proyek berikutnya')}
						onclick={() => step(1)}
					>
						<ChevronRight size={17} aria-hidden="true" />
					</button>
					<button
						class="case-icon-btn case-close-btn"
						aria-label={t('Close case study', 'Tutup studi kasus')}
						onclick={() => dialog.close()}
					>
						<X size={18} aria-hidden="true" />
					</button>
				</div>
			</div>
			{#key modalProject.index}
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
			{/key}
		</div>
	{/if}
</dialog>

<style>
	section {
		padding-block: clamp(4rem, 6vw, 6rem);
		font: 1rem/1.45 var(--font-display);
		letter-spacing: -0.015em;
	}
	section :global(:where(button, a)) {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
		font: inherit;
		letter-spacing: inherit;
		color: inherit;
		touch-action: manipulation;
		transition:
			transform 0.25s var(--ease-out),
			color 0.2s,
			background 0.2s,
			box-shadow 0.2s;
	}
	section :global(button:active),
	section a:active {
		transform: scale(0.96);
	}
	.stage :global(button:focus-visible),
	.stage a:focus-visible {
		outline: 3px solid #feb426;
		outline-offset: 4px;
		box-shadow: 0 0 0 4px #162341;
	}
	section :global(svg) {
		flex-shrink: 0;
	}
	header,
	footer,
	.credits,
	nav,
	.links,
	.platform,
	.tech,
	.tech span,
	.stepper {
		display: flex;
		align-items: center;
	}
	header,
	footer {
		justify-content: space-between;
	}
	header h2 {
		line-height: 1;
	}
	nav button {
		scroll-margin-top: 7rem;
		gap: 10px;
		padding: 7px 16px 7px 8px;
		font-weight: 550;
		color: var(--color-text-secondary);
		border-radius: 80px;
		font-size: 15px;
		letter-spacing: -0.025em;
	}
	nav button img {
		border-radius: 50%;
	}
	.study :global(svg) {
		width: 1.2em;
		height: 1.2em;
	}
	.links .github :global(svg:first-child) {
		width: 1.3em;
		height: 1.3em;
	}
	:global([data-theme='dark']) .invert {
		filter: invert(1);
	}
	article[hidden] {
		display: none;
	}
	article[inert] {
		visibility: hidden;
		pointer-events: none;
		animation: leave 0.55s both;
	}
	article:not([inert]) {
		z-index: 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.stage:has(article[inert]:not([hidden])) article:not([inert]) {
			animation: reveal 0.55s var(--ease-out);
		}
		.stage.forward {
			--start: inset(0 0 0 100% round 32px);
			--shift: 24%;
			--twist: 12deg;
		}
		article:not([inert]) .device {
			animation: arrive 0.75s var(--ease-out) both;
		}
		article:not([inert]) .copy {
			animation: rise 0.42s 0.15s var(--ease-out) both;
		}
	}
	@keyframes leave {
		from {
			visibility: visible;
			opacity: 1;
		}
		to {
			visibility: hidden;
			opacity: 0;
		}
	}
	@keyframes reveal {
		from {
			clip-path: var(--start, inset(0 100% 0 0 round 32px));
		}
		to {
			clip-path: inset(0);
		}
	}
	@keyframes arrive {
		from {
			transform: translateX(var(--shift, -24%)) rotate(var(--twist, -12deg));
			opacity: 0.25;
		}
	}
	@keyframes rise {
		from {
			translate: 0 16px;
			opacity: 0;
		}
	}
	header {
		margin-bottom: clamp(28px, 2.6vw, 44px);
	}
	h2 {
		font-size: clamp(42px, 4.15vw, 64px);
		font-weight: 570;
		letter-spacing: -0.05em;
	}
	h2 span {
		color: var(--color-accent);
	}
	nav {
		gap: 3px;
		padding: 5px;
		border-radius: 100px;
		background: var(--color-surface-subtle);
	}
	nav button[aria-pressed='true'] {
		background: var(--color-surface);
		box-shadow:
			0 1px 3px #16243a1c,
			0 4px 10px -6px #16243a45;
		color: var(--color-text);
	}

	.showcase {
		container-type: inline-size;
	}
	.stage {
		position: relative;
		border-radius: 2.45cqw;
		overflow: hidden;
		isolation: isolate;
		width: 100%;
		height: 46cqw;
		background: var(--color-surface-subtle);
		box-shadow: 0 24px 42px -36px #0b215939;
	}
	article,
	.art,
	.experience {
		position: absolute;
		inset: 0;
	}
	article {
		isolation: isolate;
		color: white;
		background: var(--base);
	}
	.art {
		background-position: center;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		z-index: -2;
	}
	.musa {
		--base: #0a4bdd;
		--button: #0d2f73;
	}
	.kompak {
		--base: #fab4b6;
		color: #551729;
		--button: #fff;
	}
	.kontribusiq {
		--base: #020920;
		--button: #020920;
	}
	.musa .art:after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, #062bad4d, transparent 57%);
	}
	.experience {
		pointer-events: none;
	}
	.copy {
		position: absolute;
		left: 6.1%;
		width: 41%;
		top: 49%;
		transform: translateY(-50%);
	}
	.platform {
		font-size: clamp(12px, 1.12cqw, 17px);
		gap: 0.7em;
		font-weight: 510;
	}
	.platform :global(svg) {
		width: 1.2em;
		height: 1.2em;
		stroke-width: 1.8;
	}
	.platform i {
		width: 4px;
		height: 4px;
		background: currentColor;
		border-radius: 50%;
		opacity: 0.8;
	}
	.copy h3 {
		font-size: 10.6cqw;
		font-weight: 660;
		line-height: 0.98;
		margin: 1.15cqw 0 1.6cqw -0.055em;
		width: fit-content;
		position: relative;
		letter-spacing: -0.054em;
	}
	.kompak h3 {
		font-size: 8.15cqw;
	}
	.kontribusiq h3 {
		font-size: 6.75cqw;
	}
	.musa h3:after {
		position: absolute;
		content: '';
		width: 0.48em;
		height: 0.46em;
		left: 98%;
		top: -0.03em;
		background: currentColor;
		clip-path: polygon(
			29% 0,
			42% 5%,
			21% 41%,
			16% 39%,
			29% 0,
			100% 31%,
			96% 17%,
			48% 55%,
			51% 60%,
			100% 31%,
			29% 0,
			94% 78%,
			56% 81%,
			56% 86%,
			95% 93%,
			94% 78%,
			29% 0
		);
		color: #ffde72;
	}
	.copy p {
		max-width: 33cqw;
		font-size: clamp(16px, 1.58cqw, 22px);
		font-weight: 420;
		line-height: 1.5;
		letter-spacing: -0.022em;
		text-wrap: pretty;
	}
	.links {
		gap: 2cqw;
		margin-top: 2.75cqw;
		font-size: clamp(14px, 1.22cqw, 18px);
		font-weight: 560;
	}
	.links a {
		gap: 0.55em;
	}
	.links a :global(svg) {
		width: 1.02em;
		height: 1.02em;
	}

	.study {
		font-weight: 590;
		background: white;
		color: var(--button);
		border-radius: 60px;
		padding: 1.16cqw 1.9cqw;
		gap: 1.3em;
		box-shadow: 0 4px 14px #0616540a;
		min-height: 44px;
	}
	.kompak .study {
		background: #551729;
	}
	.study :global(svg),
	.links a :global(svg) {
		transition: transform 0.25s var(--ease-out);
	}
	.hint {
		position: absolute;
		left: 45%;
		top: 50.8%;
		font:
			590 2.15cqw/1 'Caveat',
			cursive;
		letter-spacing: -0.015em;
		transform: rotate(-10deg);
		color: inherit;
		text-shadow: 0 1px 7px #0643986b;
	}
	.hint svg {
		width: 6.3cqw;
		height: auto;
		margin: 0.22cqw 0 0 auto;
		transform: rotate(3deg);
	}
	.kompak .hint {
		top: 46%;
		text-shadow: none;
		left: 42.1%;
	}

	.device {
		position: absolute;
		pointer-events: auto;
		container-type: inline-size;
	}
	.musa .device,
	.kompak .device {
		width: 19.7%;
		left: 60.5%;
		top: 6.5%;
	}
	.kompak .device {
		left: 55.5%;
	}

	.kontribusiq .device {
		left: 47%;
		width: 48.4%;
		top: 50%;
		translate: 0 -50%;
	}

	footer {
		padding: 2.4cqw 0.4cqw 0;
		gap: 16px;
	}
	.credits {
		font-size: clamp(14px, 1.23cqw, 18px);
		font-weight: 520;
		line-height: 1.45;
		letter-spacing: -0.025em;
		gap: 5cqw;
	}
	.credits small {
		display: block;
		color: var(--color-text-muted);
		font-size: clamp(12px, 1.03cqw, 15px);
		font-weight: 440;
		letter-spacing: 0;
		margin-bottom: 0.48em;
	}
	.tech {
		gap: 1.65cqw;
	}
	.tech span {
		gap: 0.45em;
	}
	.tech img {
		width: 1.2em;
		height: 1.2em;
		object-fit: contain;
	}
	.stepper {
		gap: 10px;
	}
	.round {
		border-radius: 50%;
		background: none;
		border: 1px solid var(--color-border-strong);
		width: clamp(44px, 4.35cqw, 60px);
		aspect-ratio: 1;
		color: var(--color-text);
	}
	.round :global(svg) {
		width: 45%;
		height: 45%;
		stroke-width: 1.65;
	}
	.musa .hint {
		left: 43.7%;
		top: 48%;
	}
	.musa .hint svg {
		translate: 1.45cqw 0.1cqw;
	}
	.study,
	.links a {
		white-space: nowrap;
	}

	@media (hover: hover) {
		.round:hover {
			background: var(--color-text);
			color: var(--color-bg);
			border-color: var(--color-text);
		}
		.study:hover {
			transform: translateY(-2px);
			box-shadow: 0 8px 24px #05153322;
		}
		.study:hover :global(svg) {
			transform: translateX(4px);
		}
		.links a:hover :global(svg) {
			transform: translate(2px, -2px);
		}
		nav button:hover {
			color: var(--color-accent);
		}
	}
	@media (max-width: 1020px) {
		.stage {
			height: 51cqw;
		}
		.copy {
			left: 4.5%;
			width: 42%;
		}
		.copy p {
			max-width: 37cqw;
		}
		.musa .device,
		.kompak .device {
			width: 21.6%;
			top: 7%;
		}
		.musa .device {
			left: 60%;
		}
		.hint {
			font-size: 2.45cqw;
			left: 43.6%;
		}
		.tech {
			flex-wrap: wrap;
		}
		nav button {
			font-size: 14px;
			padding-right: 12px;
		}

		.musa .hint {
			left: 43%;
			top: 48.5%;
		}
		.kompak .hint {
			left: 42.3%;
			font-size: 2cqw;
		}
		.kontribusiq .links {
			gap: 1.8cqw;
		}
		.kontribusiq .study {
			gap: 1.3cqw;
		}
		.kompak .copy p {
			max-width: 36cqw;
		}
	}
	@media (max-width: 840px) {
		header {
			flex-wrap: wrap;
			gap: 22px;
		}
		.stage {
			height: 56cqw;
		}
		.musa .device,
		.kompak .device {
			width: 23%;
			top: 8%;
		}
		.copy p {
			font-size: 15px;
			max-width: 39cqw;
		}
		.hint {
			left: 44%;
			font-size: 2.35cqw;
		}
		.links {
			gap: 14px;
		}
		.study {
			gap: 0.6em;
		}
		.credits {
			gap: 2.7cqw;
		}
		.credits > div:first-child {
			max-width: 35cqw;
		}
		.stepper {
			gap: 6px;
		}
	}
	@media (max-width: 750px) {
		.wrap {
			max-width: 530px;
			width: min(93%, 530px);
		}
		header {
			flex-direction: column;
			align-items: flex-start;
			gap: 20px;
			margin-bottom: 18px;
		}
		h2 {
			font-size: clamp(34px, 10vw, 48px);
		}
		nav {
			width: 100%;
			justify-content: space-between;
			gap: 0;
			padding: 4px;
		}
		nav button {
			flex: auto;
			gap: 6px;
			font-size: clamp(12px, 3.25vw, 15px);
			padding: 6px 8px 6px 5px;
		}
		nav button img {
			width: clamp(22px, 6.8vw, 32px);
			height: auto;
			aspect-ratio: 1;
		}
		.stage {
			border-radius: 26px;
			height: auto;
		}
		article {
			display: flex;
			flex-direction: column;
			align-items: center;
		}
		article .copy {
			position: relative;
			left: auto;
			top: auto;
			transform: none;
			width: 100%;
			padding: 7.3cqw 7cqw 0;
			text-align: center;
			display: flex;
			align-items: center;
			flex-direction: column;
			z-index: 1;
		}
		.copy h3 {
			font-size: clamp(60px, 17.8cqw, 82px);
			margin: 3.3cqw 0;
		}
		.kompak h3 {
			font-size: clamp(42px, 13.6cqw, 68px);
		}
		.kontribusiq h3 {
			font-size: clamp(38px, 12.8cqw, 60px);
		}
		.copy p {
			max-width: 100%;
			font-size: clamp(14px, 4cqw, 17px);
			line-height: 1.42;
			text-wrap: balance;
		}
		.platform {
			font-size: 13px;
		}
		.links {
			margin-top: 5cqw;
			gap: 5cqw;
			font-size: 14px;
			justify-content: center;
		}
		.study {
			padding: 12px 20px;
			gap: 1em;
		}
		.experience {
			position: relative;
			width: 100%;
			flex: none;
			height: 112cqw;
		}
		.musa .device,
		.kompak .device {
			left: 27%;
			top: 49%;
			translate: 0 -50%;
			width: 46%;
		}

		.art {
			inset: auto 0 0;
			height: 129cqw;
			background-size: auto 100%;
			background-position: 83% 50%;
			mask-image: linear-gradient(transparent, #000 29%);
		}
		.musa .art:after {
			display: none;
		}
		.musa .art {
			background-position: 82% 50%;
			background-size: 240% 100%;
			height: 124cqw;
			mask-image: linear-gradient(transparent, #000 27%);
		}
		.kompak .art {
			background-position: 83% 50%;
			background-size: 216% 100%;
			height: 123cqw;
		}
		.hint,
		.kompak .hint {
			display: none;
		}
		.kontribusiq .device {
			width: 94%;
			left: 3%;
			top: 50%;
		}

		.kontribusiq .art {
			background-position: 85% bottom;
			background-size: auto 100%;
			mask-image: linear-gradient(transparent 10%, #0003 23%, #000 34%);
		}

		footer {
			align-items: flex-start;
			padding: 21px 4px 0;
			position: relative;
		}
		.credits {
			align-items: flex-start;
			flex-direction: column;
			gap: 17px;
			font-size: 14px;
			width: 100%;
		}
		.credits small {
			margin-bottom: 4px;
		}
		.credits > div:first-child {
			max-width: calc(100% - 100px);
		}
		.tech {
			gap: 8px 15px;
		}
		.stepper {
			position: absolute;
			right: 0;
			top: 22px;
		}
		.stage article:not([inert]) {
			position: relative;
		}
		.kontribusiq .experience {
			height: 101cqw;
		}
		.kontribusiq .links {
			gap: 3.6cqw;
		}
		.kontribusiq .study {
			padding-inline: 4cqw;
			gap: 0.6em;
		}
		.kompak .copy p {
			max-width: none;
		}

		.links a {
			min-height: 40px;
		}
	}
	@media (max-width: 360px) {
		.links {
			font-size: 13px;
			gap: 12px;
		}
		.study {
			padding: 10px 13px;
			gap: 6px;
		}
	}
	@media (min-width: 751px) and (max-width: 900px) {
		.kontribusiq .art {
			mask-image: linear-gradient(90deg, transparent 10%, #0008 42%, #000 48%);
		}
		.kontribusiq .github span,
		.kontribusiq .github :global(svg:last-child) {
			position: absolute;
			clip-path: inset(50%);
		}
		.kontribusiq .github {
			width: 36px;
			height: 36px;
		}
		.kompak .hint {
			display: none;
		}
	}

	@media (max-width: 400px) {
		.kontribusiq .github span,
		.kontribusiq .github :global(svg:last-child) {
			position: absolute;
			clip-path: inset(50%);
		}
		.kontribusiq .github {
			width: 34px;
			height: 40px;
		}

		.kontribusiq .links {
			gap: 4cqw;
		}
	}
	@media (max-width: 350px) {
		nav button {
			font-size: 11.5px;
			gap: 4px;
			padding-right: 5px;
		}
		nav button img {
			width: 20px;
		}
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

	.btn-source:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	:global(body:has(dialog[open])) {
		overflow: hidden;
	}
	dialog {
		padding: 0;
		border: none;
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		color: var(--color-text);
		width: min(920px, 94vw);
		max-height: 90dvh;
		box-shadow: 0 32px 72px -24px #0008;
	}
	dialog::backdrop {
		background: rgba(11, 18, 33, 0.72);
		backdrop-filter: blur(8px);
		animation: modalFadeIn 220ms var(--ease-out) both;
	}
	dialog[open] {
		animation: modalPopIn 320ms var(--ease-out) both;
	}
	.case-dialog {
		max-height: min(90dvh, 860px);
		display: flex;
		flex-direction: column;
	}
	.case-body {
		overscroll-behavior: contain;
		overflow-y: auto;
		padding: clamp(1.25rem, 2.5vw, 2rem);
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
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

	.case-icon-btn:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.case-close-btn {
		background: var(--color-navy);
		border-color: var(--color-navy);
		color: #f7f9fc;
	}

	.case-close-btn:hover {
		background: var(--color-cta-bg);
		border-color: var(--color-cta-bg);
		color: var(--color-cta-ink);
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
		content: '';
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

	@media (max-width: 1023px) {
		.case-hero,
		.case-details {
			grid-template-columns: 1fr;
		}
	}
	@media (max-width: 450px) {
		.case-top {
			padding: 0.7rem;
			gap: 0.4rem;
		}
		.case-index {
			font-size: 0.65rem;
		}
		.case-top-actions {
			gap: 0.25rem;
		}
	}
</style>

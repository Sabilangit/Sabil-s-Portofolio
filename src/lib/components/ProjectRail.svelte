<script lang="ts">
	import { tick } from 'svelte';
	import { asset } from '$app/paths';
	import { ArrowLeft, ArrowRight, ArrowUpRight } from '@lucide/svelte';
	import { contact, projects, toolkit } from '#lib/data';
	import type { Scene } from '#lib/showcase';
	import { ui, t } from '#lib/ui.svelte';
	import { uiAudio } from '#lib/audio';
	import DotButton from './DotButton.svelte';
	import ScrambleTag from './ScrambleTag.svelte';
	import SlotText from './SlotText.svelte';
	import ProjectPhone from './ProjectPhone.svelte';
	import ContributionReport from './ContributionReport.svelte';

	let {
		active,
		onStateChange
	}: {
		active: Scene;
		onStateChange?: (open: boolean, accent: string) => void;
	} = $props();

	const tools = toolkit.flatMap((g) => g.items);

	// Lusion dynamic per-project color themes
	const themes: Record<Scene, { bg: string; ink: string; muted: string; accent: string; btn: string; line: string; lab: string }> = {
		kontribusiq: {
			bg: '#0b1020',
			ink: '#eef2ff',
			muted: 'rgba(238, 242, 255, 0.72)',
			accent: '#6b8aff',
			btn: '#1a2ffb',
			line: 'rgba(238, 242, 255, 0.14)',
			lab: 'rgba(26, 47, 251, 0.08)'
		},
		musa: {
			bg: '#0c1713',
			ink: '#eff6f1',
			muted: 'rgba(239, 246, 241, 0.72)',
			accent: '#34d399',
			btn: '#059669',
			line: 'rgba(239, 246, 241, 0.14)',
			lab: 'rgba(52, 211, 153, 0.07)'
		},
		kompak: {
			bg: '#18110d',
			ink: '#f7efe8',
			muted: 'rgba(247, 239, 232, 0.72)',
			accent: '#ff7a45',
			btn: '#ea580c',
			line: 'rgba(247, 239, 232, 0.14)',
			lab: 'rgba(255, 122, 69, 0.07)'
		}
	};

	const labHints: Record<Scene, { en: string; id: string }> = {
		musa: {
			en: 'Tap the banknote inside the phone to hear its real Indonesian pronunciation.',
			id: 'Ketuk uang kertas di dalam layar ponsel untuk mendengar pengucapan aslinya.'
		},
		kompak: {
			en: 'Pick any illustrated card to build and voice a daily-need sentence offline.',
			id: 'Pilih kartu bergambar untuk menyusun kalimat kebutuhan sehari-hari secara offline.'
		},
		kontribusiq: {
			en: 'Switch team members to see how the weighted 40/20/40 contribution score recomputes live.',
			id: 'Ganti anggota kelompok untuk melihat skor kontribusi berbobot 40/20/40 dihitung ulang secara langsung.'
		}
	};

	// Order: KontribusiQ (featured wide), MUSA, KOMPAK
	const ordered = [
		projects.find((p) => p.showcase.scene === 'kontribusiq')!,
		projects.find((p) => p.showcase.scene === 'musa')!,
		projects.find((p) => p.showcase.scene === 'kompak')!
	];

	let selectedScene = $state<Scene>('kontribusiq');
	let dialog: HTMLDialogElement;
	let caseOpen = $state(false);
	let hoveredIndex = $state(-1);
	let scrambleTicks = $state<number[]>([0, 0, 0]);
	let bill = $state(0);
	let choice = $state(-1);
	let person = $state(0);
	let lastOpener = $state<HTMLElement | null>(null);

	let currentProject = $derived(ordered.find((p) => p.showcase.scene === selectedScene) ?? ordered[0]);
	let nextProject = $derived(ordered[(ordered.findIndex((p) => p.showcase.scene === selectedScene) + 1) % ordered.length]);
	let theme = $derived(themes[selectedScene]);

	$effect(() => {
		selectedScene = active;
	});

	export async function openCase(scene: Scene, opener?: HTMLElement | null) {
		selectedScene = scene;
		lastOpener = opener ?? (document.activeElement as HTMLElement | null);
		caseOpen = true;
		onStateChange?.(true, themes[scene].accent);
		uiAudio.play('open');
		await tick();
		if (!dialog.open) dialog.showModal();
		dialog.scrollTo({ top: 0, behavior: 'instant' });
	}

	export function dismiss() {
		if (dialog?.open) dialog.close();
	}

	function handleClosed() {
		caseOpen = false;
		onStateChange?.(false, '');
		lastOpener?.focus({ preventScroll: true });
	}

	function handleTilt(event: PointerEvent) {
		const card = event.currentTarget as HTMLElement;
		const frame = card.querySelector<HTMLElement>('.fw-thumb-frame');
		if (!frame) return;
		const rect = frame.getBoundingClientRect();
		const px = (event.clientX - rect.left) / rect.width;
		const py = (event.clientY - rect.top) / rect.height;
		frame.style.setProperty('--mx', `${px * 100}%`);
		frame.style.setProperty('--my', `${py * 100}%`);
		const rx = (0.5 - py) * 4.5;
		const ry = (px - 0.5) * 4.5;
		frame.style.transform = `perspective(1200px) rotateX(${rx}deg) rotateY(${ry}deg)`;
	}

	function resetTilt(event: PointerEvent) {
		const card = event.currentTarget as HTMLElement;
		const frame = card.querySelector<HTMLElement>('.fw-thumb-frame');
		if (frame) frame.style.transform = '';
	}

	function onCardEnter(i: number) {
		hoveredIndex = i;
		scrambleTicks[i] = scrambleTicks[i] + 1;
		uiAudio.play('hover');
	}

	function techMeta(name: string) {
		return tools.find((item) => item.name.toLowerCase() === name.toLowerCase());
	}

	async function goNext() {
		selectedScene = nextProject.showcase.scene;
		onStateChange?.(true, themes[selectedScene].accent);
		uiAudio.play('open');
		await tick();
		dialog.scrollTo({ top: 0, behavior: 'smooth' });
	}
</script>

<section id="projects" aria-labelledby="projects-title" tabindex="-1">
	<div class="l-container">
		<div class="l-grid fw-header">
			<div class="fw-title-wrap">
				<h2 id="projects-title" class="fw-title">
					{t('Featured Work', 'Proyek Pilihan')}<sup>{String(ordered.length).padStart(2, '0')}</sup>
				</h2>
			</div>
			<p class="fw-subtitle">
				{t(
					'Select a project to open its themed case study and try the live interactive demo.',
					'Pilih proyek untuk membuka studi kasus bertema dan mencoba demo interaktif aslinya.'
				)}
			</p>
		</div>

		<div class="fw-grid">
			{#each ordered as item, i (item.name)}
				{@const scene = item.showcase.scene}
				{@const tagsLine = `${item.index} · ${item.showcase.category[ui.lang]} · ${item.showcase.technologies.join(' · ')}`}
				<button
					type="button"
					class="fw-card"
					class:is-featured={i === 0}
					class:is-offset={i === 2}
					onpointerenter={() => onCardEnter(i)}
					onpointerleave={(e) => {
						hoveredIndex = -1;
						resetTilt(e);
					}}
					onpointermove={handleTilt}
					onclick={(e) => openCase(scene, e.currentTarget as HTMLElement)}
					aria-label={t(`Open ${item.name} case study`, `Buka studi kasus ${item.name}`)}
				>
					<div class="fw-thumb-frame">
						<img
							src={asset(item.image.src)}
							alt={item.image.alt[ui.lang]}
							width={item.image.width}
							height={item.image.height}
							loading="lazy"
							class="fw-thumb"
						/>
						<span class="fw-thumb-sheen" aria-hidden="true"></span>
						<span class="fw-badge" class:is-shipped={item.status === 'Shipped'}>
							<i></i>
							{item.status === 'Shipped'
								? t('Shipped', 'Selesai')
								: t('Live demo', 'Demo aktif')}
						</span>
					</div>

					<div class="fw-card-meta">
						<ScrambleTag text={tagsLine} trigger={scrambleTicks[i]} class="fw-tags" />
						<div class="fw-name-row">
							<span class="fw-name">
								<SlotText text={item.name} active={hoveredIndex === i} />
							</span>
							<span class="fw-arrow" aria-hidden="true">
								<ArrowRight size={18} strokeWidth={2} />
							</span>
						</div>
					</div>
				</button>
			{/each}
		</div>

		<div class="fw-footer-cta">
			<DotButton href={contact.github} target="_blank" rel="noopener noreferrer" variant="light" size="lg">
				{t('See all on GitHub', 'Lihat semua di GitHub')}
			</DotButton>
		</div>
	</div>
</section>

<!-- Full-Viewport Dynamic-Themed Case Study Overlay -->
<dialog
	class="cs-dialog"
	bind:this={dialog}
	onclose={handleClosed}
	aria-labelledby="cs-title"
	style:--cs-bg={theme.bg}
	style:--cs-ink={theme.ink}
	style:--cs-muted={theme.muted}
	style:--cs-accent={theme.accent}
	style:--cs-btn={theme.btn}
	style:--cs-line={theme.line}
	style:--cs-lab-bg={theme.lab}
>
	{#if caseOpen}
		{@const study = currentProject.caseStudy}
		<div class="cs-topbar">
			<span class="cs-topbar-brand">SABIL AHMAD</span>
			<button
				type="button"
				class="cs-close-pill"
				onclick={() => {
					uiAudio.play('click');
					dismiss();
				}}
				aria-label={t('Back to projects', 'Kembali ke proyek')}
			>
				<ArrowLeft size={16} strokeWidth={2.2} />
				<span>{t('BACK', 'KEMBALI')}</span>
			</button>
		</div>
		<div class="l-container cs-inner">
			<div class="l-grid cs-hero">
				<div class="cs-hero-left">
					<span class="mono-label cs-eyebrow">
						<span>{currentProject.index}</span>
						<span>·</span>
						<span>{currentProject.kind[ui.lang]}</span>
					</span>
					<h2 id="cs-title" class="cs-title">{currentProject.name}</h2>
				</div>
				<div class="cs-hero-right">
					<p class="cs-lead">{currentProject.description[ui.lang]}</p>
					<div class="cs-links">
						{#if currentProject.demo}
							<DotButton href={currentProject.demo} target="_blank" rel="noopener noreferrer" variant="cobalt" size="md">
								{t('Launch live demo', 'Buka live demo')}
							</DotButton>
						{/if}
						<DotButton href={currentProject.source} target="_blank" rel="noopener noreferrer" variant="ghost" size="md">
							GitHub <ArrowUpRight size={14} />
						</DotButton>
					</div>
				</div>
			</div>

			<div class="cs-media">
				<img
					src={asset(currentProject.image.src)}
					alt={currentProject.image.alt[ui.lang]}
					width={currentProject.image.width}
					height={currentProject.image.height}
				/>
			</div>

			<!-- Live Interactive Demo Lab (Only rendered inside Case Study) -->
			<div class="cs-lab">
				<div class="cs-lab-copy">
					<span class="mono-label cs-eyebrow">{t('Interactive demo', 'Demo interaktif')}</span>
					<h3>
						{currentProject.showcase.scene === 'musa'
							? t('Hear Rupiah spoken aloud', 'Dengar nominal Rupiah bersuara')
							: currentProject.showcase.scene === 'kompak'
								? t('Build a sentence with one tap', 'Susun kalimat sekali ketuk')
								: t('Recalculate 40/20/40 scores live', 'Hitung ulang skor 40/20/40')}
					</h3>
					<p>{labHints[currentProject.showcase.scene][ui.lang]}</p>
				</div>
				<div class="cs-lab-stage" class:is-web={currentProject.showcase.scene === 'kontribusiq'}>
					{#if currentProject.showcase.scene === 'kontribusiq'}
						<ContributionReport bind:personIndex={person} />
					{:else}
						<div class="device">
							<ProjectPhone
								scene={currentProject.showcase.scene}
								active={caseOpen}
								bind:billIndex={bill}
								bind:choice
							/>
						</div>
					{/if}
				</div>
			</div>

			<!-- Spec Sheet -->
			<div class="l-grid cs-specs">
				<div class="cs-spec-col">
					<span class="mono-label cs-spec-label">{t('Role', 'Peran')}</span>
					<p class="cs-spec-value">{currentProject.role[ui.lang]}</p>
				</div>
				<div class="cs-spec-col">
					<span class="mono-label cs-spec-label">{t('Category', 'Kategori')}</span>
					<p class="cs-spec-value">{currentProject.showcase.category[ui.lang]}</p>
				</div>
				<div class="cs-spec-col">
					<span class="mono-label cs-spec-label">{t('Stack', 'Teknologi')}</span>
					<div class="cs-tech-chips">
						{#each currentProject.tags as tag (tag)}
							{@const meta = techMeta(tag)}
							<span class="cs-tech-chip">
								{#if meta}
									<img
										src={asset(meta.icon)}
										alt=""
										width="18"
										height="18"
										class:is-invert={meta.invertDark}
										class:is-bright={meta.brightenDark}
									/>
								{/if}
								{tag}
							</span>
						{/each}
					</div>
				</div>
			</div>

			<!-- Editorial Case Study Story -->
			<div class="l-grid cs-story">
				<div class="cs-story-block">
					<h3>{t('Problem', 'Masalah')}</h3>
					<p>{study.problem[ui.lang]}</p>
				</div>
				<div class="cs-story-block">
					<h3>{t('Approach', 'Pendekatan')}</h3>
					<p>{study.approach[ui.lang]}</p>
				</div>
				<div class="cs-story-block is-wide">
					<h3>{t('Key highlights', 'Poin utama')}</h3>
					<ul>
						{#each study.highlights as point (point.en)}
							<li>{point[ui.lang]}</li>
						{/each}
					</ul>
				</div>
				<div class="cs-story-block is-wide">
					<h3>{t('Outcome', 'Hasil')}</h3>
					<p>{study.outcome[ui.lang]}</p>
				</div>
			</div>
		</div>

		<!-- Full-Bleed Next Project Dock -->
		<button type="button" class="cs-next" onclick={goNext}>
			<div>
				<span class="mono-label cs-next-label">{t('Next project', 'Proyek berikutnya')}</span>
				<span class="cs-next-name">{nextProject.name}</span>
			</div>
			<span class="cs-next-arrow" aria-hidden="true">
				<ArrowRight size={24} strokeWidth={1.8} />
			</span>
		</button>
	{/if}
</dialog>

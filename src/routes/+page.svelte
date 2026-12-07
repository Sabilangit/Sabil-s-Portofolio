<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowRight, ArrowUp, ArrowUpRight, Check, Copy } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProcessPath from '#lib/components/ProcessPath.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { projects, toolkit, contact } from '#lib/data';
	import { clock, useWitaClock } from '#lib/clock.svelte';
	import { ui, t } from '#lib/ui.svelte';

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	let projectRail:
		| { focusProject: (index: string) => boolean; openProject: (idx: number) => void }
		| undefined;

	function handleProjectJump(event: MouseEvent, projectIndex: string) {
		if (projectRail?.focusProject(projectIndex)) {
			event.preventDefault();
			history.replaceState(null, '', `#project-${projectIndex}`);
		}
	}

	function handleHeroOpenProject(idx: number) {
		projectRail?.openProject(idx);
	}

	function loc(obj: { en: string; id: string }) {
		return ui.lang === 'id' ? obj.id : obj.en;
	}

	async function copyEmail() {
		try {
			await navigator.clipboard.writeText(contact.email);
			copied = true;
			clearTimeout(copyTimer);
			copyTimer = setTimeout(() => (copied = false), 2200);
		} catch {
			window.location.href = `mailto:${contact.email}`;
		}
	}

	const jsonLd = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'Person',
		name: 'Sabil Ahmad',
		url: 'https://sabilangit.github.io/Sabil-s-Portofolio/',
		sameAs: [contact.github, contact.linkedin],
		jobTitle: 'Software Developer',
		address: {
			'@type': 'PostalAddress',
			addressLocality: 'Banjarbaru',
			addressRegion: 'South Kalimantan',
			addressCountry: 'ID'
		}
	});

	onMount(() => {
		const stopClock = useWitaClock();
		return () => {
			stopClock();
			clearTimeout(copyTimer);
		};
	});
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}<\/script>`}
</svelte:head>

<a class="skip-link" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>
<Header />

<main id="main">
	<Hero onOpenProject={handleHeroOpenProject} />

	<!-- SELECTED WORK -->
	<ProjectRail bind:this={projectRail} />

	<!-- TOOLKIT -->
	<section class="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
		<div class="wrap">
			<div class="split-head">
				<div class="head-left">
					<p class="eyebrow">
						<span class="eyebrow-mark" aria-hidden="true"></span>
						<span>Toolkit</span>
					</p>
					<h2 class="section-h2" id="toolkit-title">
						{t('Tools used across shipped work.', 'Teknologi di setiap proyek nyata.')}
					</h2>
				</div>
				<p class="head-lead">
					{t(
						'Every language, framework, and database below is directly used in the live web app or shipped Android projects above.',
						'Setiap bahasa, framework, dan database di bawah ini benar-benar dipakai pada aplikasi web live maupun aplikasi Android klien di atas.'
					)}
				</p>
			</div>

			<div class="toolkit-grid">
				{#each toolkit as group, idx}
					<article class="tool-card">
						<div class="tool-top">
							<span class="tool-index">{String(idx + 1).padStart(2, '0')}</span>
							<span class="tool-count">
								{group.items.length} {t('tools', 'alat')}
							</span>
						</div>

						<div class="tool-head">
							<h3>{loc(group.label)}</h3>
							<p>{loc(group.note)}</p>
						</div>

						<ul class="tool-chips" aria-label={loc(group.label)}>
							{#each group.items as item}
								<li class="tool-chip">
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
												onclick={(e) => handleProjectJump(e, target.index)}
											>
												{projName}
											</a>{#if pIdx < group.usedIn.length - 1},&nbsp;{/if}
										{:else if projName === 'Portfolio'}
											<a href="#top">{t('This portfolio', 'Portofolio ini')}</a>{#if pIdx < group.usedIn.length - 1},&nbsp;{/if}
										{:else}
											{projName}{#if pIdx < group.usedIn.length - 1},&nbsp;{/if}
										{/if}
									{/each}
								</span>
							{:else}
								<span class="tool-foot-label">{t('Scope', 'Cakupan')}</span>
								<span class="tool-foot-links">{t('Across all projects', 'Di semua proyek')}</span>
							{/if}
						</div>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<!-- PROCESS: Scroll-Drawn Sinuous Blueprint Path -->
	<ProcessPath />

	<!-- ABOUT -->
	<section class="section about-section" id="about" aria-labelledby="about-title">
		<div class="wrap about-grid">
			<div class="about-copy-col">
				<div class="about-badges">
					<p class="eyebrow">
						<span class="eyebrow-mark" aria-hidden="true"></span>
						<span>{t('About', 'Tentang')}</span>
					</p>
					<span class="about-avail">
						<span class="about-avail-dot" aria-hidden="true"></span>
						{t('Available for new projects', 'Terbuka untuk proyek baru')}
					</span>
				</div>

				<h2 class="section-h2" id="about-title">
					{t("Hello, I'm Sabil Ahmad.", 'Halo, saya Sabil Ahmad.')}
				</h2>

				<p class="about-lead">
					{t(
						'An Information Technology student at UIN Antasari who builds practical web and mobile applications for everyday use.',
						'Mahasiswa Teknologi Informasi di UIN Antasari yang membangun aplikasi web dan mobile praktis untuk kebutuhan sehari-hari.'
					)}
				</p>

				<p class="about-body">
					{t(
						'My work ranges from offline-first Android apps built for children with special needs to full-stack web tools with structured reporting. I prioritize clear code structure, dependable offline behavior, and calm, accessible interfaces.',
						'Karya saya mencakup aplikasi Android offline-first untuk anak berkebutuhan khusus hingga aplikasi web full-stack dengan pelaporan terstruktur. Saya memprioritaskan struktur kode yang jelas, keandalan offline, dan antarmuka yang tenang serta mudah diakses.'
					)}
				</p>

				<ul class="about-metrics" aria-label={t('Portfolio highlights', 'Ringkasan karya')}>
					<li>
						<strong>02</strong>
						<span>{t('Shipped Android client apps', 'Aplikasi Android selesai untuk klien')}</span>
					</li>
					<li>
						<strong>01</strong>
						<span>{t('Live full-stack web app', 'Aplikasi web full-stack aktif')}</span>
					</li>
				</ul>
			</div>

			<div class="facts-card">
				<div class="facts-head">
					<span class="facts-kicker">{t('Developer snapshot', 'Ringkasan profil')}</span>
					<span class="facts-clock">
						{#if clock.wita}{clock.wita} WITA{:else}WITA (UTC+8){/if}
					</span>
				</div>
				<dl class="facts-grid">
					<div class="fact">
						<dt>{t('Based', 'Domisili')}</dt>
						<dd>Banjarbaru, ID</dd>
					</div>
					<div class="fact">
						<dt>{t('Study', 'Pendidikan')}</dt>
						<dd>{t('IT · UIN Antasari', 'TI · UIN Antasari')}</dd>
					</div>
					<div class="fact">
						<dt>{t('Focus', 'Fokus')}</dt>
						<dd>Web &amp; Mobile Dev</dd>
					</div>
					<div class="fact">
						<dt>{t('Active project', 'Proyek aktif')}</dt>
						<dd>KontribusiQ</dd>
					</div>
				</dl>
				<div class="facts-foot">
					<span class="facts-foot-label">{t('Currently deepening', 'Sedang didalami')}</span>
					<span class="facts-foot-val">
						{t('Software architecture & automated testing', 'Arsitektur software & pengujian otomatis')}
					</span>
				</div>
			</div>
		</div>
	</section>

	<!-- CONTACT SURFACE (Rounded bottom panel bridging cleanly into Charcoal Footer) -->
	<div class="closing-shell">
		<section class="contact-card-section" id="contact" aria-labelledby="contact-title">
			<div class="wrap contact-grid">
				<div class="contact-main">
					<p class="eyebrow">
						<span class="eyebrow-mark" aria-hidden="true"></span>
						<span>{t('Contact', 'Kontak')}</span>
					</p>

					<h2 class="contact-title" id="contact-title">
						{#if ui.lang === 'id'}
							Punya proyek?
							<span class="contact-accent">Mari bangun.</span>
						{:else}
							Have a project?
							<span class="contact-accent">Let’s build it.</span>
						{/if}
					</h2>

					<p class="contact-copy">
						{t(
							'Open to freelance web and Android projects, internships, and technical collaborations. Send your brief directly or copy my email.',
							'Terbuka untuk proyek freelance web & Android, magang, dan kolaborasi teknis. Kirim detail proyekmu langsung atau salin alamat email saya.'
						)}
					</p>

					<div class="contact-actions">
						<a class="pill-cta" id="email-button" href={`mailto:${contact.email}`}>
							<span class="pill-cta-label">{t('Send an email', 'Kirim email')}</span>
							<span class="pill-cta-orb" aria-hidden="true">
								<ArrowRight size={17} />
							</span>
						</a>

						<button
							type="button"
							class="copy-btn"
							class:is-copied={copied}
							onclick={copyEmail}
						>
							{#if copied}
								<Check size={15} aria-hidden="true" />
								<span>{t('Email copied', 'Email disalin')}</span>
							{:else}
								<Copy size={15} aria-hidden="true" />
								<span>{t('Copy email', 'Salin email')}</span>
							{/if}
						</button>
					</div>
				</div>

				<div class="contact-dir">
					<a class="contact-row" href={`mailto:${contact.email}`}>
						<div class="contact-row-left">
							<span class="contact-row-num">01</span>
							<div>
								<span class="contact-row-label">Email</span>
								<span class="contact-row-val">{contact.email}</span>
							</div>
						</div>
						<span class="contact-row-orb" aria-hidden="true">
							<ArrowUpRight size={16} />
						</span>
					</a>

					<a
						class="contact-row"
						href={contact.linkedin}
						target="_blank"
						rel="noopener noreferrer"
					>
						<div class="contact-row-left">
							<span class="contact-row-num">02</span>
							<div>
								<span class="contact-row-label">LinkedIn</span>
								<span class="contact-row-val">sabil-ahmad-9a8113451</span>
							</div>
						</div>
						<span class="contact-row-orb" aria-hidden="true">
							<ArrowUpRight size={16} />
						</span>
					</a>

					<a
						class="contact-row"
						href={contact.github}
						target="_blank"
						rel="noopener noreferrer"
					>
						<div class="contact-row-left">
							<span class="contact-row-num">03</span>
							<div>
								<span class="contact-row-label">GitHub</span>
								<span class="contact-row-val">github.com/Sabilangit</span>
							</div>
						</div>
						<span class="contact-row-orb" aria-hidden="true">
							<ArrowUpRight size={16} />
						</span>
					</a>
				</div>
			</div>
		</section>

		<!-- CHARCOAL ARCHITECTURAL FOOTER -->
		<footer class="site-footer">
			<div class="wrap footer-top-grid">
				<div class="footer-brand-col">
					<p class="footer-brand-title">Sabil Ahmad · Software Developer</p>
					<p class="footer-brand-sub">
						© 2026 · Banjarbaru, Indonesia
						{#if clock.wita} · {clock.wita} WITA{/if}
					</p>
				</div>

				<nav class="footer-col" aria-label={t('Portfolio sections', 'Bagian portofolio')}>
					<h3>{t('Navigation', 'Navigasi')}</h3>
					<a href="#top">{t('Home', 'Beranda')}</a>
					<a href="#projects">{t('Work', 'Proyek')}</a>
					<a href="#toolkit">Toolkit</a>
					<a href="#process">{t('Process', 'Proses')}</a>
					<a href="#about">{t('About', 'Tentang')}</a>
				</nav>

				<nav class="footer-col" aria-label={t('Social profiles', 'Profil sosial')}>
					<h3>{t('Connect', 'Terhubung')}</h3>
					<a href={contact.github} target="_blank" rel="noopener noreferrer">
						<span>GitHub</span>
						<ArrowUpRight size={13} aria-hidden="true" />
					</a>
					<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
						<span>LinkedIn</span>
						<ArrowUpRight size={13} aria-hidden="true" />
					</a>
					<a href={`mailto:${contact.email}`}>
						<span>Email</span>
						<ArrowUpRight size={13} aria-hidden="true" />
					</a>
				</nav>
			</div>

			<div class="wrap footer-bar">
				<div class="footer-bar-icons">
					<a
						class="footer-icon-link"
						href={contact.github}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="GitHub"
					>
						<BrandIcon name="github" size={16} />
					</a>
					<a
						class="footer-icon-link"
						href={contact.linkedin}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="LinkedIn"
					>
						<BrandIcon name="linkedin" size={16} />
					</a>
					<a
						class="footer-icon-link"
						href={`mailto:${contact.email}`}
						aria-label={t('Send email', 'Kirim email')}
					>
						<BrandIcon name="mail" size={16} />
					</a>
				</div>

				<a class="footer-top" href="#top">
					<span>{t('Back to top', 'Kembali ke atas')}</span>
					<ArrowUp size={14} aria-hidden="true" />
				</a>
			</div>

			<div class="wrap footer-wordmark-wrap" aria-hidden="true">
				<p class="footer-wordmark">SABIL AHMAD</p>
			</div>
		</footer>
	</div>
</main>

<style>
	.section {
		padding-block: clamp(4.5rem, 8vw, 7.5rem);
		background: var(--color-bg);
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

	.head-lead {
		max-width: 44ch;
		font-size: 1rem;
		line-height: 1.6;
		color: var(--color-text-muted);
	}

	/* ==========================================================
	   TOOLKIT BENTO GRID
	   ========================================================== */
	.toolkit-section {
		border-top: 1px solid var(--color-border);
	}

	.toolkit-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1rem, 2vw, 1.5rem);
	}

	.tool-card {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		padding: clamp(1.35rem, 2.4vw, 1.85rem);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		box-shadow: var(--shadow-card);
		transition:
			transform var(--dur-micro) var(--ease-out),
			border-color var(--dur-micro) var(--ease-out);
	}

	.tool-card:hover {
		transform: translateY(-2px);
		border-color: var(--color-border-strong);
	}

	.tool-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	.tool-index {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.3rem 0.65rem;
		border-radius: var(--radius-pill);
		background: var(--color-accent-tint);
		color: var(--color-accent);
		font: 500 0.72rem/1 var(--font-mono);
	}

	.tool-count {
		font: 500 0.72rem/1 var(--font-mono);
		color: var(--color-text-subtle);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.tool-head {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.tool-head h3 {
		font: 500 clamp(1.35rem, 2vw, 1.65rem)/1.12 var(--font-display);
		letter-spacing: -0.025em;
		color: var(--color-text);
	}

	.tool-head p {
		font-size: 0.94rem;
		line-height: 1.55;
		color: var(--color-text-muted);
	}

	.tool-chips {
		display: flex;
		flex-wrap: wrap;
		gap: 0.55rem;
	}

	.tool-chip {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.48rem 0.85rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border);
		background: var(--color-bg);
		color: var(--color-text);
		font: 500 0.84rem/1 var(--font-body);
		transition:
			border-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.tool-chip:hover {
		border-color: var(--color-accent);
		transform: translateY(-1px);
	}

	.tool-chip img {
		width: 18px;
		height: 18px;
		object-fit: contain;
	}

	:global([data-theme='dark']) .tool-chip img.invert-dark {
		filter: invert(1) brightness(1.08);
	}

	:global([data-theme='dark']) .tool-chip img.brighten-dark {
		filter: brightness(1.35) saturate(1.1);
	}

	.tool-foot {
		margin-top: auto;
		padding-top: 0.95rem;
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
		color: var(--color-text-secondary);
		font-weight: 500;
	}

	.tool-foot-links a {
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 3px;
		text-decoration-color: transparent;
		transition: text-decoration-color var(--dur-micro);
	}

	.tool-foot-links a:hover {
		text-decoration-color: currentColor;
	}

	/* ==========================================================
	   ABOUT
	   ========================================================== */
	.about-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
		gap: clamp(2.25rem, 5vw, 5rem);
		align-items: start;
	}

	.about-copy-col {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.about-badges {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.85rem 1.25rem;
	}

	.about-avail {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0.34rem 0.75rem;
		border-radius: var(--radius-pill);
		background: var(--color-accent-tint);
		color: var(--color-accent);
		font: 500 0.72rem/1 var(--font-mono);
	}

	.about-avail-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--color-accent);
	}

	.about-lead {
		max-width: 44ch;
		font: 500 clamp(1.2rem, 1.8vw, 1.45rem)/1.36 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-text);
	}

	.about-body {
		max-width: 54ch;
		font-size: 0.98rem;
		line-height: 1.68;
		color: var(--color-text-muted);
	}

	.about-metrics {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.5rem;
		max-width: 30rem;
		margin-top: 0.75rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--color-border);
	}

	.about-metrics li {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
	}

	.about-metrics strong {
		font: 500 clamp(1.85rem, 2.8vw, 2.4rem)/1 var(--font-display);
		letter-spacing: -0.04em;
		color: var(--color-text);
		font-variant-numeric: tabular-nums;
	}

	.about-metrics span {
		font-size: 0.84rem;
		line-height: 1.45;
		color: var(--color-text-muted);
	}

	.facts-card {
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		overflow: hidden;
		box-shadow: var(--shadow-card);
	}

	.facts-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1rem 1.35rem;
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface-muted);
	}

	.facts-kicker {
		font: 500 0.7rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-text-secondary);
	}

	.facts-clock {
		font: 500 0.72rem/1 var(--font-mono);
		color: var(--color-accent);
		font-variant-numeric: tabular-nums;
	}

	.facts-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.fact {
		min-height: 108px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1.2rem 1.35rem;
	}

	.fact:nth-child(odd) {
		border-right: 1px solid var(--color-border);
	}

	.fact:nth-child(-n + 2) {
		border-bottom: 1px solid var(--color-border);
	}

	.fact dt {
		font: 500 0.68rem/1 var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--color-text-subtle);
	}

	.fact dd {
		font: 500 1rem/1.3 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-text);
	}

	.facts-foot {
		display: flex;
		flex-direction: column;
		gap: 0.3rem;
		padding: 1.1rem 1.35rem;
		border-top: 1px solid var(--color-border);
		background: var(--color-bg);
	}

	.facts-foot-label {
		font: 500 0.68rem/1 var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.facts-foot-val {
		font-size: 0.9rem;
		font-weight: 500;
		color: var(--color-text);
	}

	/* ==========================================================
	   CONTACT + ABYSSAL DEEP NAVY ARCHITECTURAL FOOTER
	   ========================================================== */
	.closing-shell {
		background: var(--color-navy);
	}

	.contact-card-section {
		position: relative;
		z-index: 2;
		padding-block: clamp(4.5rem, 8vw, 7rem);
		background: var(--color-bg);
		border-top: 1px solid var(--color-border);
		border-radius: 0 0 32px 32px;
	}

	.contact-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
		gap: clamp(2.25rem, 5vw, 5rem);
		align-items: center;
	}

	.contact-main {
		display: flex;
		flex-direction: column;
		gap: 1.15rem;
	}

	.contact-title {
		font: 500 clamp(2.35rem, 4.6vw, 4.1rem)/1.02 var(--font-display);
		letter-spacing: -0.038em;
		color: var(--color-text);
	}

	.contact-accent {
		display: inline-block;
		padding: 0 0.12em;
		color: var(--color-accent);
		background: linear-gradient(90deg, rgba(220, 231, 255, 0.22) 0%, var(--color-accent-wash) 100%);
	}

	.contact-copy {
		max-width: 44ch;
		font-size: 1rem;
		line-height: 1.62;
		color: var(--color-text-muted);
	}

	.contact-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.85rem;
		margin-top: 0.35rem;
	}

	.copy-btn {
		min-height: 48px;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0 1.25rem;
		border-radius: var(--radius-pill);
		border: 1px solid var(--color-border-strong);
		background: var(--color-surface);
		color: var(--color-text);
		font: 500 0.88rem/1 var(--font-body);
		cursor: pointer;
		transition:
			border-color var(--dur-micro) var(--ease-out),
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.copy-btn:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
		transform: translateY(-1px);
	}

	.copy-btn.is-copied {
		border-color: var(--color-cta-bg);
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	.contact-dir {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.contact-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.05rem 1.25rem;
		border-radius: var(--radius-md);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		transition:
			transform var(--dur-micro) var(--ease-out),
			border-color var(--dur-micro) var(--ease-out);
	}

	.contact-row:hover {
		transform: translateY(-2px);
		border-color: var(--color-accent);
	}

	.contact-row-left {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-width: 0;
	}

	.contact-row-num {
		font: 500 0.74rem/1 var(--font-mono);
		color: var(--color-text-subtle);
	}

	.contact-row-left > div {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		min-width: 0;
	}

	.contact-row-label {
		font: 500 0.68rem/1 var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent);
	}

	.contact-row-val {
		font: 500 0.94rem/1.3 var(--font-body);
		color: var(--color-text);
		overflow-wrap: anywhere;
	}

	.contact-row-orb {
		width: 40px;
		height: 40px;
		flex-shrink: 0;
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: var(--color-surface-muted);
		color: var(--color-text);
		transition:
			background-color var(--dur-micro) var(--ease-out),
			color var(--dur-micro) var(--ease-out);
	}

	.contact-row:hover .contact-row-orb {
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
	}

	/* Abyssal Deep Navy Grid Footer */
	.site-footer {
		padding-top: clamp(4rem, 7vw, 6rem);
		background-color: var(--color-navy);
		background-image:
			linear-gradient(to right, rgba(220, 231, 255, 0.048) 1px, transparent 1px),
			linear-gradient(to bottom, rgba(220, 231, 255, 0.048) 1px, transparent 1px);
		background-size: 72px 72px;
		color: #F7F9FC;
		overflow: clip;
	}

	.footer-top-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.4fr) repeat(2, minmax(0, 0.8fr));
		gap: clamp(2rem, 4vw, 4rem);
		padding-bottom: clamp(2.5rem, 5vw, 4rem);
	}

	.footer-brand-title {
		font: 500 1.05rem/1.3 var(--font-display);
		letter-spacing: -0.02em;
		color: #F7F9FC;
	}

	.footer-brand-sub {
		margin-top: 0.45rem;
		font: 400 0.84rem/1.5 var(--font-mono);
		color: rgba(220, 231, 255, 0.64);
	}

	.footer-col {
		display: flex;
		flex-direction: column;
		gap: 0.65rem;
	}

	.footer-col h3 {
		margin-bottom: 0.25rem;
		font: 500 0.72rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: rgba(220, 231, 255, 0.5);
	}

	.footer-col a {
		width: fit-content;
		min-height: 36px;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.92rem;
		color: rgba(247, 249, 252, 0.84);
		transition: color var(--dur-micro);
	}

	.footer-col a:hover {
		color: var(--color-sky-hover);
	}

	.footer-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 1.25rem;
		border-top: 1px solid rgba(220, 231, 255, 0.14);
	}

	.footer-bar-icons {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}

	.footer-icon-link {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid rgba(220, 231, 255, 0.18);
		color: rgba(247, 249, 252, 0.86);
		transition:
			background-color var(--dur-micro),
			border-color var(--dur-micro),
			color var(--dur-micro);
	}

	.footer-icon-link:hover {
		background: var(--color-sky);
		border-color: var(--color-sky);
		color: var(--color-sky-ink);
	}

	.footer-top {
		min-height: 40px;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		padding: 0 0.9rem;
		border-radius: var(--radius-pill);
		border: 1px solid rgba(220, 231, 255, 0.18);
		font: 500 0.72rem/1 var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: rgba(247, 249, 252, 0.86);
		transition:
			background-color var(--dur-micro),
			border-color var(--dur-micro),
			color var(--dur-micro);
	}

	.footer-top:hover {
		background: var(--color-sky);
		border-color: var(--color-sky);
		color: var(--color-sky-ink);
	}

	.footer-wordmark-wrap {
		padding-top: clamp(1.5rem, 3.5vw, 2.75rem);
		overflow: hidden;
	}

	.footer-wordmark {
		font: 600 clamp(2.8rem, 11.4vw, 9.6rem)/0.86 var(--font-display);
		letter-spacing: -0.045em;
		color: rgba(220, 231, 255, 0.9);
		white-space: nowrap;
		text-align: center;
		user-select: none;
		transform: translateY(10%);
	}

	@media (max-width: 960px) {
		.split-head,
		.toolkit-grid,
		.about-grid,
		.contact-grid {
			grid-template-columns: 1fr;
		}

		.footer-top-grid {
			grid-template-columns: 1fr 1fr;
		}

		.footer-brand-col {
			grid-column: 1 / -1;
		}
	}

	@media (max-width: 560px) {
		.facts-grid {
			grid-template-columns: 1fr;
		}

		.fact:nth-child(odd) {
			border-right: 0;
		}

		.fact:nth-child(-n + 3) {
			border-bottom: 1px solid var(--color-border);
		}

		.contact-card-section {
			border-radius: 0 0 22px 22px;
		}

		.contact-actions {
			width: 100%;
			flex-direction: column;
			align-items: stretch;
		}

		.contact-actions .pill-cta {
			width: 100%;
		}

		.contact-actions .pill-cta-label {
			flex: 1;
		}

		.copy-btn {
			justify-content: center;
		}

		.footer-top-grid {
			grid-template-columns: 1fr;
		}

		.footer-col a {
			min-height: 44px;
		}
	}
</style>

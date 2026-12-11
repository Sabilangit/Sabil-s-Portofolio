<script lang="ts">
	import { onMount } from 'svelte';
	import NumberFlow from '@number-flow/svelte';
	import { ArrowRight, ArrowUpRight } from '@lucide/svelte';
	import { ArrowUp, Check, Copy } from '@jis3r/icons';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProcessPath from '#lib/components/ProcessPath.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import ToolkitFolders from '#lib/components/ToolkitFolders.svelte';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import WitaClock from '#lib/components/WitaClock.svelte';
	import { contact } from '#lib/data';
	import { useWitaClock } from '#lib/clock.svelte';
	import { createWordCycler } from '#lib/typewriter.svelte';
	import { ui, t } from '#lib/ui.svelte';

	const contactWordsEn = ["Let's build it.", "Let's ship it.", "Let's design it.", "Let's talk."] as const;
	const contactWordsId = ['Mari bangun.', 'Mari rilis.', 'Mari rancang.', 'Mari diskusi.'] as const;
	const contactCycler = createWordCycler(() => (ui.lang === 'id' ? contactWordsId : contactWordsEn));

	let copied = $state(false);
	let copyHovered = $state(false);
	let backTopHovered = $state(false);
	let hydrated = $state(false);
	let aboutMetricsEl = $state<HTMLUListElement | null>(null);
	let aboutMetricsVisible = $state(false);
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
		hydrated = true;
		const stopClock = useWitaClock();
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		let observer: IntersectionObserver | undefined;
		let metricsObserver: IntersectionObserver | undefined;
		let onScrollReveal: (() => void) | undefined;

		if (reduced) {
			aboutMetricsVisible = true;
		} else if (aboutMetricsEl) {
			if (aboutMetricsEl.getBoundingClientRect().top < window.innerHeight * 0.94) {
				aboutMetricsVisible = true;
			} else {
				metricsObserver = new IntersectionObserver(
					(entries) => {
						if (entries[0]?.isIntersecting) {
							aboutMetricsVisible = true;
							metricsObserver?.disconnect();
						}
					},
					{ rootMargin: '0px 0px -4% 0px', threshold: 0.2 }
				);
				metricsObserver.observe(aboutMetricsEl);
			}
		}

		if (!reduced) {
			const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal-block'));
			const reveal = (el: HTMLElement) => el.classList.add('is-visible');

			targets.forEach((el) => {
				if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
					reveal(el);
				} else {
					el.classList.add('will-reveal');
				}
			});

			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							reveal(entry.target as HTMLElement);
							observer?.unobserve(entry.target);
						}
					}
				},
				{ rootMargin: '0px 0px -5% 0px', threshold: 0.04 }
			);

			targets.forEach((el) => {
				if (!el.classList.contains('is-visible')) observer?.observe(el);
			});

			onScrollReveal = () => {
				const cutoff = window.innerHeight * 0.98;
				const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
				targets.forEach((el) => {
					if (el.classList.contains('is-visible')) return;
					if (nearBottom || el.getBoundingClientRect().top <= cutoff) {
						reveal(el);
						observer?.unobserve(el);
					}
				});
			};
			window.addEventListener('scroll', onScrollReveal, { passive: true });
		}

		return () => {
			stopClock();
			clearTimeout(copyTimer);
			observer?.disconnect();
			metricsObserver?.disconnect();
			if (onScrollReveal) window.removeEventListener('scroll', onScrollReveal);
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

	<!-- TOOLKIT: Tactile Interactive Folders (Hover on Desktop, Tap Accordion on Mobile) -->
	<ToolkitFolders onProjectJump={handleProjectJump} />

	<!-- PROCESS: Scroll-Drawn Sinuous Blueprint Path -->
	<ProcessPath />

	<!-- ABOUT -->
	<section class="section about-section" id="about" aria-labelledby="about-title">
		<div class="wrap about-grid">
			<div class="about-copy-col reveal-block">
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

				<ul
					class="about-metrics"
					bind:this={aboutMetricsEl}
					aria-label={t('Portfolio highlights', 'Ringkasan karya')}
				>
					<li>
						<strong>
							{#if hydrated}
								<NumberFlow value={aboutMetricsVisible ? 2 : 0} format={{ minimumIntegerDigits: 2 }} />
							{:else}
								02
							{/if}
						</strong>
						<span>{t('Shipped Android client apps', 'Aplikasi Android selesai untuk klien')}</span>
					</li>
					<li>
						<strong>
							{#if hydrated}
								<NumberFlow value={aboutMetricsVisible ? 1 : 0} format={{ minimumIntegerDigits: 2 }} />
							{:else}
								01
							{/if}
						</strong>
						<span>{t('Live full-stack web app', 'Aplikasi web full-stack aktif')}</span>
					</li>
				</ul>
			</div>

			<div class="facts-card reveal-block" style="--reveal-delay: 100ms;">
				<div class="facts-head">
					<span class="facts-kicker">{t('Developer snapshot', 'Ringkasan profil')}</span>
					<span class="facts-clock">
						<WitaClock showSeconds fallback="WITA (UTC+8)" />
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
				<div class="contact-main reveal-block">
					<p class="eyebrow">
						<span class="eyebrow-mark" aria-hidden="true"></span>
						<span>{t('Contact', 'Kontak')}</span>
					</p>

					<h2 class="contact-title" id="contact-title">
						{#if ui.lang === 'id'}
							Punya proyek?
							<span class="contact-line-break">
								<span class="sr-only">Mari bangun.</span><span class="contact-accent" aria-hidden="true">{contactCycler.text}</span>
							</span>
						{:else}
							Have a project?
							<span class="contact-line-break">
								<span class="sr-only">Let’s build it.</span><span class="contact-accent" aria-hidden="true">{contactCycler.text}</span>
							</span>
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
							onmouseenter={() => (copyHovered = true)}
							onmouseleave={() => (copyHovered = false)}
							onfocus={() => (copyHovered = true)}
							onblur={() => (copyHovered = false)}
						>
							{#if copied}
								<span class="copy-check mi-wrap" aria-hidden="true">
									<Check size={15} animate={copied} />
								</span>
								<span>{t('Email copied', 'Email disalin')}</span>
							{:else}
								<span class="mi-wrap" aria-hidden="true">
									<Copy size={15} animate={copyHovered} />
								</span>
								<span>{t('Copy email', 'Salin email')}</span>
							{/if}
						</button>
					</div>
				</div>

				<div class="contact-dir reveal-block" style="--reveal-delay: 100ms;">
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
						© 2026 · Banjarbaru, Indonesia<WitaClock prefix=" · " />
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

				<a
					class="footer-top"
					href="#top"
					onmouseenter={() => (backTopHovered = true)}
					onmouseleave={() => (backTopHovered = false)}
					onfocus={() => (backTopHovered = true)}
					onblur={() => (backTopHovered = false)}
				>
					<span>{t('Back to top', 'Kembali ke atas')}</span>
					<span class="mi-wrap" aria-hidden="true">
						<ArrowUp size={14} animate={backTopHovered} />
					</span>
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
		animation: radarPulse 2.4s ease-out infinite;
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
		padding-left: 0.85rem;
		border-left: 2px solid var(--color-border);
		transition:
			border-color var(--dur-micro) var(--ease-out),
			transform var(--dur-micro) var(--ease-out);
	}

	.about-metrics li:hover {
		border-left-color: var(--color-accent);
		transform: translateX(3px);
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
		transition: background-color var(--dur-micro) var(--ease-out);
	}

	.fact:hover {
		background: color-mix(in srgb, var(--color-accent-tint) 28%, var(--color-surface));
	}

	.fact dd {
		font: 500 1rem/1.3 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-text);
		transition: transform var(--dur-micro) var(--ease-out);
	}

	.fact:hover dd {
		transform: translateX(3px);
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

	.contact-line-break {
		display: block;
		margin-top: 0.08em;
		min-height: 1.08em;
	}

	.contact-accent {
		display: inline-block;
		min-width: 0.25ch;
		min-height: 1.02em;
		vertical-align: bottom;
		padding: 0 0.14em 0.04em 0.08em;
		color: var(--color-accent);
		background: linear-gradient(90deg, rgba(220, 231, 255, 0.22) 0%, var(--color-accent-wash) 100%);
		border-right: 2.5px solid var(--color-accent);
		animation: contactCaretBlink 1.15s steps(2, start) infinite;
	}

	@keyframes contactCaretBlink {
		0%, 49% {
			border-right-color: var(--color-accent);
		}
		50%, 100% {
			border-right-color: transparent;
		}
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

	.copy-btn:active {
		transform: scale(0.96);
	}

	.copy-check {
		display: inline-grid;
		place-items: center;
		animation: checkPop 280ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	@keyframes checkPop {
		from {
			transform: scale(0.5);
			opacity: 0;
		}
		to {
			transform: scale(1);
			opacity: 1;
		}
	}

	.contact-dir {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.contact-row {
		position: relative;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.05rem 1.25rem;
		border-radius: var(--radius-md);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		transition:
			transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
			border-color var(--dur-micro) var(--ease-out),
			box-shadow 280ms var(--ease-out);
	}

	.contact-row::before {
		content: "";
		position: absolute;
		left: 0;
		top: 16%;
		bottom: 16%;
		width: 3px;
		border-radius: 0 3px 3px 0;
		background: var(--color-accent);
		transform: scaleY(0);
		transition: transform 260ms var(--ease-out);
	}

	.contact-row:hover {
		transform: translateY(-2px);
		border-color: var(--color-accent);
		box-shadow: 0 14px 28px -20px rgba(29, 78, 216, 0.3);
	}

	.contact-row:hover::before {
		transform: scaleY(1);
	}

	.contact-row:active {
		transform: scale(0.99);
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

	.contact-row-orb :global(svg) {
		transition: transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.contact-row:hover .contact-row-orb {
		background: var(--color-cta-bg);
		color: var(--color-cta-ink);
		transform: scale(1.06);
	}

	.contact-row:hover .contact-row-orb :global(svg) {
		transform: translate(2px, -2px);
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
		transform: translateY(-2px);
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

	.footer-top :global(svg) {
		transition: transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1);
	}

	.footer-top:hover {
		background: var(--color-sky);
		border-color: var(--color-sky);
		color: var(--color-sky-ink);
		transform: translateY(-2px);
	}

	.footer-top:hover :global(svg) {
		transform: translateY(-3px);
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

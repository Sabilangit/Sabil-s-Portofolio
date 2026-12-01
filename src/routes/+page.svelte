<script lang="ts">
	import { onMount } from 'svelte';
	import { Check, Copy, ArrowUpRight, ArrowUp } from '@lucide/svelte';
	import { asset } from '$app/paths';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Preloader from '#lib/components/Preloader.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
	import { projects, toolkit, processSteps, contact } from '#lib/data';
	import { initSmoothScroll } from '#lib/scroll';
	import { ui, t } from '#lib/ui.svelte';

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;
	let witaTime = $state('');
	let introReady = false;
	let triggerHeroReveal: (() => void) | undefined;

	function handleIntroDone() {
		introReady = true;
		triggerHeroReveal?.();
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
		let ctx: { revert: () => void } | undefined;
		let destroyLenis: (() => void) | undefined;
		let alive = true;
		let revealObserver: IntersectionObserver | undefined;
		let checkVisible: (() => void) | undefined;

		// Live Banjarbaru (WITA / UTC+8) clock for Contact status note
		const fmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Makassar',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
		const updateTime = () => {
			witaTime = fmt.format(new Date());
		};
		updateTime();
		const timeInterval = setInterval(updateTime, 30_000);

		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (!reduced) {
			const targets = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
			const show = (el: HTMLElement) => el.classList.add('is-revealed');

			targets.forEach((el) => {
				if (el.getBoundingClientRect().top < window.innerHeight * 0.95) {
					show(el);
				} else {
					el.classList.add('will-reveal');
				}
			});

			revealObserver = new IntersectionObserver(
				(entries) => {
					for (const entry of entries) {
						if (entry.isIntersecting) {
							show(entry.target as HTMLElement);
							revealObserver?.unobserve(entry.target);
						}
					}
				},
				{ rootMargin: '0px 0px -4% 0px', threshold: 0.01 }
			);

			targets.forEach((el) => {
				if (!el.classList.contains('is-revealed')) revealObserver?.observe(el);
			});

			checkVisible = () => {
				const cutoff = window.innerHeight * 0.98;
				const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
				targets.forEach((el) => {
					if (el.classList.contains('is-revealed')) return;
					if (nearBottom || el.getBoundingClientRect().top <= cutoff) {
						show(el);
						revealObserver?.unobserve(el);
					}
				});
			};
			window.addEventListener('scroll', checkVisible, { passive: true });
			window.addEventListener('hashchange', checkVisible);

			(async () => {
				const [{ gsap }, { ScrollTrigger }] = await Promise.all([
					import('gsap'),
					import('gsap/ScrollTrigger')
				]);
				if (!alive) return;
				gsap.registerPlugin(ScrollTrigger);

				const cleanupLenis = await initSmoothScroll({
					onScroll: () => {
						ScrollTrigger.update();
						checkVisible?.();
					},
					registerTicker: (tick) => {
						gsap.ticker.add(tick);
						gsap.ticker.lagSmoothing(0);
						return () => gsap.ticker.remove(tick);
					}
				});

				if (!alive) {
					cleanupLenis();
					return;
				}
				destroyLenis = cleanupLenis;

				ctx = gsap.context(() => {
					const heroNodes = Array.from(document.querySelectorAll<HTMLElement>('.hero-reveal'));
					const playHero = () => {
						gsap.fromTo(
							heroNodes,
							{ y: 16, opacity: 0 },
							{
								y: 0,
								opacity: 1,
								duration: 0.72,
								stagger: 0.09,
								ease: 'power3.out',
								clearProps: 'transform,opacity'
							}
						);
					};

					if (introReady || !document.documentElement.classList.contains('has-preloader')) {
						playHero();
					} else {
						gsap.set(heroNodes, { y: 16, opacity: 0 });
						triggerHeroReveal = () => {
							playHero();
							triggerHeroReveal = undefined;
						};
					}

					// Subtle atmospheric coastal horizon drift on Hero scroll
					gsap.to('.hero-orb', {
						yPercent: -16,
						scale: 1.06,
						ease: 'none',
						scrollTrigger: {
							trigger: '#top',
							start: 'top top',
							end: 'bottom top',
							scrub: 0.6
						}
					});

					gsap.to('.hero-atmosphere', {
						yPercent: 10,
						ease: 'none',
						scrollTrigger: {
							trigger: '#top',
							start: 'top top',
							end: 'bottom top',
							scrub: 0.6
						}
					});

					// Staggered entrance for official Toolkit logo tiles per card
					document.querySelectorAll<HTMLElement>('.tool-card').forEach((card) => {
						const logos = card.querySelectorAll<HTMLElement>('.tool-logo');
						if (!logos.length) return;
						gsap.from(logos, {
							y: 12,
							opacity: 0,
							duration: 0.48,
							stagger: 0.045,
							ease: 'power3.out',
							clearProps: 'transform,opacity',
							scrollTrigger: {
								trigger: card,
								start: 'top 90%',
								once: true
							}
						});
					});

					// Sequential cadence for the 5 Process stages (Understand -> Ship)
					gsap.from('.process-step', {
						y: 14,
						opacity: 0,
						duration: 0.44,
						stagger: 0.055,
						ease: 'power3.out',
						clearProps: 'transform,opacity',
						scrollTrigger: {
							trigger: '.process-grid',
							start: 'top 90%',
							once: true
						}
					});
				});

				ScrollTrigger.refresh();
			})();
		}

		return () => {
			alive = false;
			clearInterval(timeInterval);
			clearTimeout(copyTimer);
			revealObserver?.disconnect();
			if (checkVisible) {
				window.removeEventListener('scroll', checkVisible);
				window.removeEventListener('hashchange', checkVisible);
			}
			destroyLenis?.();
			ctx?.revert();
		};
	});
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}<\/script>`}
</svelte:head>

<Preloader onDone={handleIntroDone} />
<a class="skip-link" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>
<Header />

<main id="main">
	<Hero />

	<!-- ABOUT: Clean narrative + restrained inline highlights + crisp 2x2 facts ledger -->
	<section class="section about-section" id="about" aria-labelledby="about-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{t('About', 'Tentang')}</p>
				<h2 class="section-title" id="about-title">
					Built with
					<em>logic and care.</em>
				</h2>
			</div>

			<div class="about-grid reveal">
				<div class="about-narrative">
					<p class="about-lead">
						{t(
							'I’m Sabil Ahmad, an IT student who likes making useful things ',
							'Saya Sabil Ahmad, mahasiswa TI yang senang membangun produk yang '
						)}<span>{t('for real people.', 'benar-benar terpakai.')}</span>
					</p>
					<p class="about-copy">
						{t(
							'I build web and mobile applications that turn clear ideas into practical, accessible software. My projects range from offline-ready mobile apps to full-stack web tools — focusing on clean structure, usability, and dependable everyday interaction.',
							'Saya mengembangkan aplikasi web dan mobile untuk mengubah ide menjadi produk yang rapi dan mudah dipakai — mulai dari aplikasi mobile offline hingga web full-stack, dengan fokus pada struktur kode yang jelas dan pengalaman pengguna yang nyaman.'
						)}
					</p>

					<ul class="about-metrics" aria-label={t('Portfolio highlights', 'Ringkasan karya')}>
						<li>
							<strong>02</strong>
							<span>{t('Shipped mobile client apps', 'Aplikasi mobile untuk klien')}</span>
						</li>
						<li>
							<strong>01</strong>
							<span>{t('Active full-stack web app', 'Aplikasi web full-stack aktif')}</span>
						</li>
						<li>
							<strong>05</strong>
							<span>{t('Repeatable build stages', 'Tahap kerja yang terstruktur')}</span>
						</li>
					</ul>
				</div>

				<div class="facts-card">
					<dl class="about-facts">
						<div class="fact">
							<dt>{t('Based', 'Domisili')}</dt>
							<dd>Banjarbaru, ID</dd>
						</div>
						<div class="fact">
							<dt>{t('Study', 'Kuliah')}</dt>
							<dd>{t('IT · UIN Antasari', 'TI · UIN Antasari')}</dd>
						</div>
						<div class="fact">
							<dt>{t('Focus', 'Fokus')}</dt>
							<dd>Web &amp; Mobile Dev</dd>
						</div>
						<div class="fact">
							<dt>{t('Right now', 'Saat ini')}</dt>
							<dd>KontribusiQ</dd>
						</div>
					</dl>
					<div class="facts-foot">
						<span class="facts-foot-label">{t('Learning', 'Sedang didalami')}</span>
						<span class="facts-foot-val">{t('Software architecture & automated testing', 'Arsitektur software & pengujian otomatis')}</span>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- SELECTED WORKS: KontribusiQ Spotlight + MUSA & KOMPAK Paired Android Cards -->
	<ProjectRail />

	<!-- TOOLKIT: Balanced Mineral-Mist Bento Grid -->
	<section class="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
		<div class="wrap">
			<div class="toolkit-head reveal">
				<div class="section-heading">
					<p class="eyebrow">Toolkit</p>
					<h2 class="section-title" id="toolkit-title">
						A practical stack,
						<em>nothing invented.</em>
					</h2>
				</div>
				<p class="toolkit-lead">
					{t(
						'Tools and technologies I have used directly across shipped client apps and active projects.',
						'Teknologi dan alat yang benar-benar saya pakai di proyek klien maupun proyek yang sedang berjalan.'
					)}
				</p>
			</div>

			<div class="toolkit-bento reveal">
				{#each toolkit as group, idx}
					<article class="tool-card">
						<div class="tool-card-top">
							<span class="tool-index">{String(idx + 1).padStart(2, '0')}</span>
						</div>

						<div class="tool-head">
							<h3>{loc(group.label)}</h3>
							<p class="tool-note">{loc(group.note)}</p>
						</div>

						<ul class="tool-list" aria-label={loc(group.label)}>
							{#each group.items as item}
								<li>
									<button
										type="button"
										class="tool-logo"
										aria-label={item.name}
										title={item.name}
										data-tooltip={item.name}
									>
										<img
											src={asset(item.icon)}
											alt=""
											width="28"
											height="28"
											loading="lazy"
											decoding="async"
											class:invert-dark={item.invertDark}
											class:brighten-dark={item.brightenDark}
										/>
									</button>
								</li>
							{/each}
						</ul>

						{#if group.usedIn.length > 0}
							<div class="tool-used">
								<span class="tool-used-label">{t('Applied in', 'Dipakai di')}</span>
								<span class="tool-used-links">
									{#each group.usedIn as projName, pIdx}
										{@const target = projects.find((p) => p.name === projName)}
										{#if target}
											<a href={`#project-${target.index}`}>{projName}</a>{#if pIdx < group.usedIn.length - 1},&nbsp;{/if}
										{:else}
											{projName}
										{/if}
									{/each}
								</span>
							</div>
						{:else}
							<div class="tool-used">
								<span class="tool-used-label">{t('Scope', 'Cakupan')}</span>
								<span class="tool-used-links">{t('Across all projects', 'Di semua proyek')}</span>
							</div>
						{/if}
					</article>
				{/each}
			</div>
		</div>
	</section>

	<!-- UNIFIED ABYSSAL DEEP NAVY CLOSING CHAPTER (Process + Contact + Colophon Footer) -->
	<div class="closing-chapter" id="closing-chapter">
		<div class="closing-dissolve" aria-hidden="true"></div>
		<div class="closing-aura" aria-hidden="true"></div>
		<div class="closing-glow" aria-hidden="true"></div>

		<!-- Process -->
		<section class="section process-section" id="process" aria-labelledby="process-title">
			<div class="wrap">
				<div class="process-head reveal">
					<div class="section-heading">
						<p class="eyebrow eyebrow-light">{t('Process', 'Proses')}</p>
						<h2 class="section-title section-title-light" id="process-title">
							How work
							<em>moves forward.</em>
						</h2>
					</div>
					<p class="process-lead">
						{t(
							'A disciplined path from clarifying a real user blocker to shipping verifiable software.',
							'Alur kerja yang terstruktur, mulai dari memahami masalah pengguna sampai merilis aplikasi yang bisa diuji.'
						)}
					</p>
				</div>

				<ol class="process-grid reveal">
					{#each processSteps as step, index}
						{@const pair = ui.lang === 'id' ? step.id : step.en}
						<li class="process-step">
							<span class="process-number">{String(index + 1).padStart(2, '0')}</span>
							<h3>{pair[0]}</h3>
							<p>{pair[1]}</p>
						</li>
					{/each}
				</ol>
			</div>
		</section>

		<div class="horizon-rule" aria-hidden="true"></div>

		<!-- Contact Finale -->
		<section class="section contact-section" id="contact" aria-labelledby="contact-title">
			<div class="wrap contact-grid reveal">
				<div class="contact-main">
					<p class="contact-status">
						<span class="status-pulse" aria-hidden="true"></span>
						<span>{t('Available for projects', 'Tersedia untuk proyek')}</span>
						<span class="status-sep" aria-hidden="true">·</span>
						<span class="status-time">
							Banjarbaru {#if witaTime}{witaTime} WITA{:else}WITA (UTC+8){/if}
						</span>
					</p>

					<h2 id="contact-title" class="contact-title">
						Let’s make it
						<em>work.</em>
					</h2>

					<p class="contact-copy">
						{t(
							'Open to freelance mobile and web projects, internships, and technical collaborations. Send a brief or just say hello.',
							'Terbuka untuk proyek freelance web & mobile, kesempatan magang, maupun kolaborasi teknis. Kirim detail proyekmu atau sekadar menyapa lewat email.'
						)}
					</p>

					<div class="contact-actions">
						<a class="contact-btn contact-btn-primary" id="email-button" href={`mailto:${contact.email}`}>
							<span>{t('Send email', 'Kirim email')}</span>
							<ArrowUpRight size={16} aria-hidden="true" />
						</a>
						<button type="button" class="contact-btn contact-btn-secondary" class:is-copied={copied} onclick={copyEmail}>
							{#if copied}
								<span class="copy-check-pop" aria-hidden="true"><Check size={15} /></span>
								<span>{t('Email copied', 'Email disalin')}</span>
							{:else}
								<Copy size={15} aria-hidden="true" />
								<span>{t('Copy email', 'Salin email')}</span>
							{/if}
						</button>
					</div>
				</div>

				<div class="contact-dir">
					<a class="contact-row" href={`mailto:${contact.email}`} aria-label={t('Send email', 'Kirim email')}>
						<span class="contact-row-meta">
							<small>01</small>
							<span>{contact.email}</span>
						</span>
						<span class="contact-row-icon" aria-hidden="true"><BrandIcon name="mail" size={18} /></span>
					</a>
					<a class="contact-row" href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
						<span class="contact-row-meta">
							<small>02</small>
							<span>sabil-ahmad-9a8113451</span>
						</span>
						<span class="contact-row-icon" aria-hidden="true"><BrandIcon name="linkedin" size={18} /></span>
					</a>
					<a class="contact-row" href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
						<span class="contact-row-meta">
							<small>03</small>
							<span>github.com/Sabilangit</span>
						</span>
						<span class="contact-row-icon" aria-hidden="true"><BrandIcon name="github" size={18} /></span>
					</a>
				</div>
			</div>
		</section>

		<!-- Architectural Colophon Footer -->
		<footer class="site-footer">
			<div class="wrap footer-inner">
				<div class="footer-brand">
					<span class="footer-mark" aria-hidden="true">SA</span>
					<span>© 2026 Sabil Ahmad · Banjarbaru, Indonesia</span>
				</div>
				<nav class="footer-links" aria-label={t('Footer links', 'Tautan footer')}>
					<a
						class="footer-icon"
						href={contact.github}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="GitHub"
						title="GitHub"
					>
						<BrandIcon name="github" size={16} />
					</a>
					<a
						class="footer-icon"
						href={contact.linkedin}
						target="_blank"
						rel="noopener noreferrer"
						aria-label="LinkedIn"
						title="LinkedIn"
					>
						<BrandIcon name="linkedin" size={16} />
					</a>
					<a
						class="footer-icon"
						href={`mailto:${contact.email}`}
						aria-label={t('Send email', 'Kirim email')}
						title={contact.email}
					>
						<BrandIcon name="mail" size={16} />
					</a>
					<a class="footer-top" href="#top" aria-label={t('Back to top', 'Kembali ke atas')}>
						<span>Top</span>
						<ArrowUp size={14} aria-hidden="true" />
					</a>
				</nav>
			</div>
		</footer>
	</div>
</main>

<style>
	.section {
		padding-block: clamp(5rem, 8.5vw, 7.5rem);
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

	.eyebrow-light {
		color: rgba(220, 231, 255, 0.72);
	}

	.eyebrow-light::before {
		background: #60A5FA;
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

	.section-title-light {
		color: #F7F9FC;
	}

	.section-title-light em {
		color: #93C5FD;
	}

	/* ==========================================================
	   ABOUT (Ambient light continuation from Hero horizon)
	   ========================================================== */
	.about-section {
		position: relative;
		isolation: isolate;
		overflow: clip;
		padding-top: clamp(3rem, 5.5vw, 5rem);
		padding-bottom: clamp(4.5rem, 8vw, 7rem);
	}

	.about-section::before {
		content: "";
		position: absolute;
		z-index: -1;
		inset: 0 -10% auto -10%;
		height: 440px;
		background: radial-gradient(
			ellipse 74% 68% at 28% 42%,
			rgba(29, 78, 216, 0.065) 0%,
			rgba(220, 231, 255, 0.22) 45%,
			transparent 76%
		);
		-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 38%, #000 100%);
		mask-image: linear-gradient(180deg, transparent 0%, #000 38%, #000 100%);
		pointer-events: none;
	}

	:global([data-theme='dark']) .about-section::before {
		background: radial-gradient(
			ellipse 74% 68% at 28% 42%,
			rgba(37, 99, 235, 0.14) 0%,
			transparent 72%
		);
	}

	.about-section .section-heading {
		margin-bottom: clamp(2.25rem, 4vw, 3.25rem);
	}

	.about-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.12fr) minmax(320px, 0.88fr);
		gap: clamp(2.5rem, 6vw, 5rem);
		align-items: start;
	}

	.about-lead {
		max-width: 24ch;
		font: 600 clamp(1.5rem, 2.4vw, 2.25rem)/1.18 var(--font-display);
		letter-spacing: -0.042em;
		color: var(--color-text);
	}

	.about-lead span {
		color: var(--color-accent);
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.02em;
	}

	.about-copy {
		max-width: 52ch;
		margin-top: 1.15rem;
		color: var(--color-text-muted);
		font-size: 0.98rem;
		line-height: 1.72;
	}

	.about-metrics {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.25rem;
		margin-top: 2rem;
		padding-top: 1.5rem;
		border-top: 1px solid var(--color-border);
	}

	.about-metrics li {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.about-metrics strong {
		font: 600 clamp(1.45rem, 2.2vw, 1.85rem)/1 var(--font-display);
		letter-spacing: -0.045em;
		color: var(--color-text);
		font-variant-numeric: tabular-nums;
	}

	.about-metrics span {
		font-size: 0.78rem;
		line-height: 1.4;
		color: var(--color-text-muted);
	}

	/* Clean 2x2 Facts Ledger */
	.facts-card {
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		overflow: hidden;
		box-shadow: 0 18px 40px -34px rgba(15, 23, 42, 0.32);
	}

	.about-facts {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.fact {
		min-height: 112px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1.2rem 1.3rem;
	}

	.fact:nth-child(odd) {
		border-right: 1px solid var(--color-border);
	}

	.fact:nth-child(-n + 2) {
		border-bottom: 1px solid var(--color-border);
	}

	.fact dt {
		color: var(--color-text-muted);
		font: 500 0.65rem var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.fact dd {
		font: 600 1rem/1.3 var(--font-display);
		letter-spacing: -0.02em;
		color: var(--color-text);
	}

	.facts-foot {
		display: flex;
		flex-direction: column;
		gap: 0.28rem;
		padding: 1rem 1.3rem;
		border-top: 1px solid var(--color-border);
		background: var(--color-bg-secondary);
	}

	.facts-foot-label {
		color: var(--color-accent);
		font: 500 0.64rem var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.facts-foot-val {
		font-size: 0.86rem;
		font-weight: 500;
		color: var(--color-text);
	}

	/* ==========================================================
	   TOOLKIT (Gradual Mineral-Mist Blend — zero hard border cut)
	   ========================================================== */
	.toolkit-section {
		position: relative;
		isolation: isolate;
		overflow: clip;
		padding-top: clamp(6rem, 10vw, 8.5rem);
		padding-bottom: clamp(5.5rem, 9vw, 8rem);
		background: linear-gradient(
			180deg,
			var(--color-bg) 0%,
			color-mix(in srgb, var(--color-bg) 72%, var(--color-bg-secondary)) 64px,
			color-mix(in srgb, var(--color-bg) 28%, var(--color-bg-secondary)) 152px,
			var(--color-bg-secondary) 240px,
			var(--color-bg-secondary) 100%
		);
	}

	.toolkit-section::before {
		content: "";
		position: absolute;
		z-index: -1;
		inset: 0 -10% auto -10%;
		height: 400px;
		background: radial-gradient(
			ellipse 70% 66% at 20% 56%,
			rgba(29, 78, 216, 0.06) 0%,
			rgba(220, 231, 255, 0.18) 46%,
			transparent 74%
		);
		-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 44%, #000 100%);
		mask-image: linear-gradient(180deg, transparent 0%, #000 44%, #000 100%);
		pointer-events: none;
	}

	:global([data-theme='dark']) .toolkit-section::before {
		background: radial-gradient(
			ellipse 70% 66% at 20% 56%,
			rgba(29, 78, 216, 0.12) 0%,
			transparent 72%
		);
	}

	.toolkit-head {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		align-items: end;
		gap: clamp(1.5rem, 4vw, 3.5rem);
		margin-bottom: clamp(2.25rem, 4.5vw, 3.5rem);
	}

	.toolkit-lead {
		color: var(--color-text-muted);
		font-size: 0.96rem;
		line-height: 1.66;
		max-width: 40ch;
		justify-self: end;
	}

	.toolkit-bento {
		display: grid;
		grid-template-columns: repeat(12, minmax(0, 1fr));
		gap: 1.15rem;
	}

	.tool-card {
		grid-column: span 6;
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: clamp(1.35rem, 2.5vw, 1.75rem);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
		background: var(--color-surface);
		transition: border-color var(--duration), transform var(--duration) var(--ease-out), box-shadow var(--duration);
	}

	@media (hover: hover) {
		.tool-card:hover {
			border-color: var(--color-border-strong);
			transform: translateY(-2px);
			box-shadow: 0 18px 36px -28px rgba(15, 23, 42, 0.34);
		}
	}

	.tool-card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.tool-index {
		color: var(--color-text-muted);
		font: 500 0.68rem var(--font-mono);
		letter-spacing: 0.06em;
	}

	.tool-head h3 {
		font: 600 1.32rem/1.18 var(--font-display);
		letter-spacing: -0.03em;
		color: var(--color-text);
	}

	.tool-note {
		margin-top: 0.38rem;
		color: var(--color-text-muted);
		font-size: 0.88rem;
		line-height: 1.55;
		max-width: 44ch;
	}

	.tool-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		padding-top: 0.2rem;
	}

	.tool-logo {
		position: relative;
		width: 52px;
		height: 52px;
		display: grid;
		place-items: center;
		padding: 0;
		border: 1px solid var(--color-border);
		border-radius: 14px;
		background: var(--color-bg);
		cursor: default;
		transition:
			transform var(--duration) var(--ease-out),
			border-color var(--duration),
			background-color var(--duration),
			box-shadow var(--duration);
	}

	:global([data-theme='dark']) .tool-logo {
		background: rgba(255, 255, 255, 0.04);
	}

	.tool-logo img {
		width: 28px;
		height: 28px;
		object-fit: contain;
		pointer-events: none;
		transition: transform var(--duration) var(--ease-out);
	}

	:global([data-theme='dark']) .tool-logo img.invert-dark {
		filter: invert(1) brightness(1.08);
	}

	:global([data-theme='dark']) .tool-logo img.brighten-dark {
		filter: brightness(1.45) saturate(1.15);
	}

	.tool-logo::after {
		content: attr(data-tooltip);
		position: absolute;
		left: 50%;
		bottom: calc(100% + 8px);
		transform: translate(-50%, 4px);
		padding: 0.28rem 0.58rem;
		border-radius: 8px;
		background: var(--color-navy);
		color: #F7F9FC;
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.02em;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		box-shadow: 0 10px 22px -12px rgba(4, 9, 20, 0.55);
		transition: opacity 180ms var(--ease-out), transform 180ms var(--ease-out);
		z-index: 4;
	}

	:global([data-theme='dark']) .tool-logo::after {
		background: #F1F5FB;
		color: #0B1221;
	}

	.tool-logo:hover,
	.tool-logo:focus-visible {
		border-color: var(--color-border-strong);
		transform: translateY(-2px);
		box-shadow: 0 12px 24px -18px rgba(15, 23, 42, 0.38);
	}

	.tool-logo:hover img,
	.tool-logo:focus-visible img {
		transform: scale(1.06);
	}

	.tool-logo:hover::after,
	.tool-logo:focus-visible::after {
		opacity: 1;
		transform: translate(-50%, 0);
	}

	.tool-used {
		margin-top: auto;
		padding-top: 0.9rem;
		border-top: 1px solid var(--color-border);
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.75rem;
		font-size: 0.8rem;
	}

	.tool-used-label {
		color: var(--color-text-muted);
		font: 500 0.64rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.tool-used-links {
		color: var(--color-text);
		font-weight: 500;
	}

	.tool-used-links a {
		color: var(--color-accent);
		text-decoration: underline;
		text-underline-offset: 3px;
		text-decoration-color: transparent;
		transition: text-decoration-color var(--duration);
	}

	.tool-used-links a:hover {
		text-decoration-color: currentColor;
	}

	/* ==========================================================
	   UNIFIED ABYSSAL DEEP NAVY CLOSING CHAPTER
	   ========================================================== */
	.closing-chapter {
		--closing-dissolve-h: clamp(128px, 14vw, 210px);
		position: relative;
		overflow: hidden;
		isolation: isolate;
		background: var(--color-navy);
		color: #F7F9FC;
	}

	/* Twilight horizon dissolve from Mineral Mist down into Abyssal Navy */
	.closing-dissolve {
		position: absolute;
		z-index: 0;
		inset: 0 0 auto;
		height: var(--closing-dissolve-h);
		background: linear-gradient(
			180deg,
			var(--color-bg-secondary) 0%,
			color-mix(in srgb, var(--color-bg-secondary) 86%, var(--color-navy)) 18%,
			color-mix(in srgb, var(--color-bg-secondary) 60%, var(--color-navy)) 38%,
			color-mix(in srgb, var(--color-bg-secondary) 32%, var(--color-navy)) 58%,
			color-mix(in srgb, var(--color-bg-secondary) 12%, var(--color-navy)) 78%,
			color-mix(in srgb, var(--color-bg-secondary) 3%, var(--color-navy)) 91%,
			var(--color-navy) 100%
		);
		pointer-events: none;
	}

	/* Subtle coastal indigo ambient light rising beneath the twilight seam */
	.closing-aura {
		position: absolute;
		z-index: 0;
		inset: var(--closing-dissolve-h) -10% auto -10%;
		height: 460px;
		background: radial-gradient(
			ellipse 76% 68% at 74% 46%,
			rgba(29, 78, 216, 0.24) 0%,
			rgba(29, 78, 216, 0.08) 48%,
			transparent 74%
		);
		-webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 44%, #000 100%);
		mask-image: linear-gradient(180deg, transparent 0%, #000 44%, #000 100%);
		pointer-events: none;
	}

	.closing-glow {
		position: absolute;
		z-index: 0;
		inset: auto -10% -18% -10%;
		height: 54%;
		background: radial-gradient(ellipse 70% 68% at 24% 100%, rgba(29, 78, 216, 0.36) 0%, rgba(29, 78, 216, 0.11) 48%, transparent 74%);
		pointer-events: none;
	}

	.process-section,
	.contact-section,
	.site-footer,
	.horizon-rule {
		position: relative;
		z-index: 1;
	}

	.process-section {
		padding-top: calc(var(--closing-dissolve-h) + clamp(3rem, 5vw, 4.5rem));
	}

	.process-head {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.75fr);
		align-items: end;
		gap: clamp(1.5rem, 4vw, 3.5rem);
		margin-bottom: clamp(2.5rem, 4.5vw, 3.5rem);
	}

	.process-lead {
		color: rgba(247, 249, 252, 0.68);
		font-size: 0.95rem;
		line-height: 1.65;
		max-width: 40ch;
		justify-self: end;
	}

	.process-grid {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		border-top: 1px solid rgba(247, 249, 252, 0.16);
	}

	.process-step {
		min-height: 236px;
		display: flex;
		flex-direction: column;
		padding: 1.35rem 1.2rem 1.4rem 0;
		border-right: 1px solid rgba(247, 249, 252, 0.12);
	}

	.process-step + .process-step {
		padding-left: 1.2rem;
	}

	.process-step:last-child {
		border-right: 0;
		padding-right: 0;
	}

	.process-number {
		color: #93C5FD;
		font: 500 0.68rem var(--font-mono);
		letter-spacing: 0.06em;
	}

	.process-step h3 {
		margin-top: auto;
		padding-top: 3rem;
		font: 600 1.22rem/1.2 var(--font-display);
		letter-spacing: -0.025em;
		color: #FFFFFF;
	}

	.process-step p {
		margin-top: 0.55rem;
		color: rgba(247, 249, 252, 0.7);
		font-size: 0.86rem;
		line-height: 1.58;
	}

	.horizon-rule {
		width: min(var(--container), calc(100% - 3rem));
		height: 1px;
		margin-inline: auto;
		background: linear-gradient(90deg, transparent 0%, rgba(96, 165, 250, 0.28) 50%, transparent 100%);
	}

	/* Contact Finale */
	.contact-section {
		padding-block: clamp(4.5rem, 8vw, 6.75rem);
	}

	.contact-grid {
		display: grid;
		grid-template-columns: minmax(0, 1.12fr) minmax(300px, 0.88fr);
		gap: clamp(2.5rem, 6vw, 5rem);
		align-items: end;
	}

	.contact-status {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		padding: 0.36rem 0.78rem;
		border: 1px solid rgba(247, 249, 252, 0.18);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.05);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: rgba(247, 249, 252, 0.88);
	}

	.status-pulse {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #4ADE80;
		box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.22);
	}

	.status-sep {
		opacity: 0.45;
	}

	.status-time {
		color: #93C5FD;
		font-variant-numeric: tabular-nums;
	}

	.contact-title {
		margin-top: 1.5rem;
		font: 600 clamp(2.8rem, 6vw, 5rem)/0.98 var(--font-display);
		letter-spacing: -0.06em;
		color: #FFFFFF;
	}

	.contact-title em {
		display: block;
		margin-top: 0.04em;
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.025em;
		color: #93C5FD;
	}

	.contact-copy {
		margin-top: 1.15rem;
		max-width: 44ch;
		color: rgba(247, 249, 252, 0.74);
		font-size: 0.98rem;
		line-height: 1.66;
	}

	.contact-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
		margin-top: 1.75rem;
	}

	.contact-btn {
		min-height: 46px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.68rem 1.3rem;
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 600;
		cursor: pointer;
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration),
			color var(--duration);
	}

	.contact-btn:hover {
		transform: translateY(-2px);
	}

	.contact-btn-primary {
		border: 1px solid #FFFFFF;
		background: #FFFFFF;
		color: #0B1221;
	}

	.contact-btn-primary:hover {
		border-color: #DCE7FF;
		background: #DCE7FF;
	}

	.contact-btn-secondary {
		border: 1px solid rgba(247, 249, 252, 0.28);
		background: rgba(255, 255, 255, 0.06);
		color: #F7F9FC;
	}

	.contact-btn-secondary:hover {
		border-color: rgba(247, 249, 252, 0.54);
		background: rgba(255, 255, 255, 0.14);
	}

	.contact-btn-secondary.is-copied {
		border-color: rgba(74, 222, 128, 0.52);
		background: rgba(74, 222, 128, 0.14);
		color: #DCFCE7;
	}

	.copy-check-pop {
		display: inline-flex;
		color: #4ADE80;
		animation: checkPop 280ms var(--ease-out);
	}

	@keyframes checkPop {
		0% {
			opacity: 0;
			transform: scale(0.5);
		}
		65% {
			opacity: 1;
			transform: scale(1.16);
		}
		100% {
			opacity: 1;
			transform: scale(1);
		}
	}

	.contact-dir {
		border-top: 1px solid rgba(247, 249, 252, 0.18);
	}

	.contact-row {
		min-height: 76px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.85rem;
		border-bottom: 1px solid rgba(247, 249, 252, 0.14);
		color: #F7F9FC;
		transition: border-color var(--duration), color var(--duration), padding-inline var(--duration) var(--ease-out);
	}

	.contact-row:hover {
		border-bottom-color: #93C5FD;
		color: #93C5FD;
	}

	.contact-row-meta {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.contact-row-meta small {
		color: rgba(247, 249, 252, 0.56);
		font: 500 0.64rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.contact-row-meta span {
		font: 500 0.96rem/1.3 var(--font-display);
		overflow-wrap: anywhere;
	}

	.contact-row-icon {
		width: 40px;
		height: 40px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid rgba(247, 249, 252, 0.16);
		background: rgba(255, 255, 255, 0.04);
		color: rgba(247, 249, 252, 0.86);
		flex-shrink: 0;
		transition: background-color var(--duration), border-color var(--duration), color var(--duration), transform var(--duration) var(--ease-out);
	}

	.contact-row:hover .contact-row-icon {
		border-color: rgba(147, 197, 253, 0.55);
		background: rgba(147, 197, 253, 0.14);
		color: #FFFFFF;
		transform: translateY(-1px);
	}

	/* Architectural Colophon Footer */
	.site-footer {
		border-top: 1px solid rgba(247, 249, 252, 0.12);
	}

	.footer-inner {
		min-height: 78px;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 1rem;
		color: rgba(247, 249, 252, 0.66);
		font-size: 0.78rem;
	}

	.footer-brand {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
	}

	.footer-mark {
		width: 30px;
		height: 30px;
		display: grid;
		place-items: center;
		border: 1px solid rgba(147, 197, 253, 0.4);
		border-radius: 8px;
		color: #F7F9FC;
		font: 600 0.66rem var(--font-mono);
	}

	.footer-links {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}

	.footer-icon {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid rgba(247, 249, 252, 0.16);
		background: rgba(255, 255, 255, 0.04);
		color: rgba(247, 249, 252, 0.8);
		transition: color var(--duration), border-color var(--duration), background-color var(--duration), transform var(--duration) var(--ease-out);
	}

	.footer-icon:hover {
		color: #FFFFFF;
		border-color: rgba(147, 197, 253, 0.55);
		background: rgba(255, 255, 255, 0.12);
		transform: translateY(-1px);
	}

	.footer-icon:focus-visible,
	.footer-top:focus-visible {
		outline: 2px solid #93C5FD;
		outline-offset: 2px;
	}

	.footer-top {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
		margin-left: 0.35rem;
		padding: 0 0.95rem;
		border-radius: 999px;
		border: 1px solid rgba(247, 249, 252, 0.16);
		color: rgba(247, 249, 252, 0.82);
		transition: color var(--duration), border-color var(--duration), background-color var(--duration);
	}

	.footer-top:hover {
		color: #FFFFFF;
		border-color: rgba(147, 197, 253, 0.55);
		background: rgba(255, 255, 255, 0.1);
	}

	/* ==========================================================
	   RESPONSIVE
	   ========================================================== */
	@media (max-width: 1024px) {
		.toolkit-head,
		.process-head {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.toolkit-lead,
		.process-lead {
			justify-self: start;
		}

		.tool-card {
			grid-column: span 6;
		}

		.process-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.process-step:nth-child(3) {
			border-right: 0;
			padding-right: 0;
		}

		.process-step:nth-child(n + 4) {
			border-top: 1px solid rgba(247, 249, 252, 0.12);
		}

		.process-step:nth-child(4) {
			padding-left: 0;
		}
	}

	@media (max-width: 860px) {
		.horizon-rule {
			width: min(var(--container), calc(100% - 2rem));
		}

		.about-grid,
		.contact-grid {
			grid-template-columns: 1fr;
			gap: 2.25rem;
		}
	}

	@media (max-width: 720px) {
		.tool-card {
			grid-column: span 12;
		}
	}

	@media (max-width: 600px) {
		.section {
			padding-block: 4rem;
		}

		.about-section {
			padding-top: 2.75rem;
		}

		.toolkit-section {
			padding-top: 5rem;
			padding-bottom: 4.5rem;
		}

		.process-section {
			padding-top: calc(var(--closing-dissolve-h) + 3rem);
		}

		.about-metrics {
			grid-template-columns: 1fr;
			gap: 1rem;
		}

		.about-metrics li {
			flex-direction: row;
			align-items: baseline;
			gap: 0.75rem;
		}

		.fact {
			min-height: 96px;
			padding: 0.95rem 1rem;
		}

		.fact dd {
			font-size: 0.9rem;
		}

		.process-grid {
			grid-template-columns: 1fr;
		}

		.process-step,
		.process-step + .process-step,
		.process-step:nth-child(n + 4) {
			min-height: 0;
			padding: 1.15rem 0 1.25rem;
			border-right: 0;
			border-top: 1px solid rgba(247, 249, 252, 0.12);
		}

		.process-step:first-child {
			border-top: 0;
		}

		.process-step h3 {
			padding-top: 1rem;
		}

		.contact-actions {
			flex-direction: column;
		}

		.contact-btn {
			width: 100%;
		}

		.footer-inner {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>

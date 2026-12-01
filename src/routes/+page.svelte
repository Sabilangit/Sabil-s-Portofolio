<script lang="ts">
	import { onMount } from 'svelte';
	import { Mail, GitBranch, ExternalLink, Check, Copy } from '@lucide/svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import { projects, toolkit, processSteps, contact } from '#lib/data';
	import { ui, t } from '#lib/ui.svelte';

	let copied = $state(false);
	let copyTimer: ReturnType<typeof setTimeout> | undefined;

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
		url: 'https://sabilangit.github.io',
		sameAs: [contact.github, contact.linkedin],
		jobTitle: 'Mobile & Web Developer',
		address: {
			'@type': 'PostalAddress',
			addressLocality: 'Banjarmasin',
			addressRegion: 'South Kalimantan',
			addressCountry: 'ID'
		}
	});

	onMount(() => {
		let ctx: { revert: () => void } | undefined;
		let alive = true;
		let revealObserver: IntersectionObserver | undefined;
		let checkVisible: (() => void) | undefined;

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
				const { gsap } = await import('gsap');
				if (!alive) return;
				ctx = gsap.context(() => {
					gsap.from('.hero-reveal', {
						y: 16,
						opacity: 0,
						duration: 0.7,
						stagger: 0.075,
						ease: 'power3.out',
						clearProps: 'transform,opacity'
					});
				});
			})();
		}

		return () => {
			alive = false;
			clearTimeout(copyTimer);
			revealObserver?.disconnect();
			if (checkVisible) {
				window.removeEventListener('scroll', checkVisible);
				window.removeEventListener('hashchange', checkVisible);
			}
			ctx?.revert();
		};
	});
</script>

<svelte:head>
	{@html `<script type="application/ld+json">${jsonLd}<\/script>`}
</svelte:head>

<a class="skip-link" href="#main">{t('Skip to content', 'Lewati ke konten utama')}</a>
<Header />

<main id="main">
	<Hero />

	<section class="section about-section" id="about" aria-labelledby="about-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{t('About', 'Tentang')}</p>
				<h2 class="section-title" id="about-title">
					{t('Built with', 'Membangun dengan')}
					<em>{t('logic and care.', 'logika dan kepedulian.')}</em>
				</h2>
			</div>

			<div class="about-grid reveal">
				<div>
					<p class="about-lead">
						{t(
							'I’m Sabil Ahmad, an IT student who likes making useful things ',
							'Saya Sabil Ahmad, mahasiswa TI yang suka membuat hal berguna '
						)}<span>{t('for real people.', 'untuk orang nyata.')}</span>
					</p>
					<p class="about-copy">
						{t(
							'I build mobile and web applications that turn clear ideas into practical, accessible software. My work spans Flutter interfaces, offline-first features, and Node.js services; I care about readable code and clear interaction.',
							'Saya membangun aplikasi mobile dan web yang mengubah ide jelas menjadi perangkat lunak praktis dan aksesibel. Pekerjaan saya mencakup antarmuka Flutter, fitur offline, dan layanan web Node.js; saya peduli pada kode terbaca dan interaksi yang jelas.'
						)}
					</p>
					<div class="about-stats" aria-label={t('Portfolio overview', 'Ringkasan portofolio')}>
						<a class="about-stat stat-projects" href="#projects">
							<strong>{String(projects.length).padStart(2, '0')}</strong>
							<span>{t('Selected projects', 'Proyek pilihan')}</span>
						</a>
						<a class="about-stat stat-process" href="#process">
							<strong>{String(processSteps.length).padStart(2, '0')}</strong>
							<span>{t('Process steps', 'Tahap proses')}</span>
						</a>
					</div>
				</div>

				<dl class="about-facts">
					<div class="fact">
						<dt>{t('Based', 'Domisili')}</dt>
						<dd>Banjarmasin</dd>
					</div>
					<div class="fact">
						<dt>{t('Study', 'Studi')}</dt>
						<dd>{t('Information Technology', 'Teknologi Informasi')}</dd>
					</div>
					<div class="fact">
						<dt>{t('Primary stack', 'Stack utama')}</dt>
						<dd>Flutter + Node.js</dd>
					</div>
					<div class="fact">
						<dt>{t('Now', 'Saat ini')}</dt>
						<dd>KontribusiQ</dd>
					</div>
				</dl>
			</div>
		</div>
	</section>

	<section class="section toolkit-section" id="toolkit" aria-labelledby="toolkit-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{t('Toolkit', 'Alat')}</p>
				<h2 class="section-title" id="toolkit-title">
					{t('A practical stack,', 'Stack praktis,')}
					<em>{t('nothing invented.', 'tanpa dibuat-buat.')}</em>
				</h2>
			</div>

			<div class="toolkit reveal">
				{#each toolkit as group, groupIndex}
					<article class="tool-row">
						<div class="tool-head">
							<h3>{loc(group.label)}</h3>
							<p class="tool-note">{loc(group.note)}</p>
						</div>
						<div class="tool-list">
							{#each group.items as item}<span class="tool">{item}</span>{/each}
						</div>
						<span class="tool-index">{String(groupIndex + 1).padStart(2, '0')}</span>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<ProjectRail />

	<section class="section process-section" id="process" aria-labelledby="process-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{t('Process', 'Proses')}</p>
				<h2 class="section-title" id="process-title">
					{t('How work', 'Cara pekerjaan')}
					<em>{t('moves forward.', 'bergerak maju.')}</em>
				</h2>
			</div>

			<div class="process-grid reveal">
				{#each processSteps as step, index}
					{@const pair = ui.lang === 'id' ? step.id : step.en}
					<article class="process-step">
						<span class="process-number">{String(index + 1).padStart(2, '0')}</span>
						<h3>{pair[0]}</h3>
						<p>{pair[1]}</p>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section contact" id="contact" aria-labelledby="contact-title">
		<div class="wrap">
			<div class="contact-panel reveal">
				<p class="contact-status">
					<span aria-hidden="true"></span>
					{t('Available for projects', 'Terbuka untuk proyek')}
				</p>
				<div class="contact-sigil" aria-hidden="true">SA</div>
				<h2 id="contact-title">
					{t('Let’s make it', 'Mari membuatnya')}
					<em>{t('work.', 'berfungsi.')}</em>
				</h2>
				<p class="contact-copy">
					{t(
						'Open to freelance mobile and web projects, internships, and technical collaborations.',
						'Terbuka untuk proyek freelance mobile dan web, magang, serta kolaborasi teknis.'
					)}
				</p>
				<div class="contact-actions">
					<a class="button contact-primary" id="email-button" href={`mailto:${contact.email}`}>
						<span>{t('Send email', 'Kirim email')}</span>
						<Mail size={15} aria-hidden="true" />
					</a>
					<button type="button" class="button contact-secondary" onclick={copyEmail}>
						{#if copied}
							<span>{t('Email copied', 'Email disalin')}</span>
							<Check size={15} aria-hidden="true" />
						{:else}
							<span>{t('Copy email', 'Salin email')}</span>
							<Copy size={14} aria-hidden="true" />
						{/if}
					</button>
					<a class="button contact-secondary" href="#projects">
						<span>{t('Explore selected work', 'Jelajahi proyek')}</span>
						<ExternalLink size={14} aria-hidden="true" />
					</a>
				</div>
			</div>

			<div class="contact-links reveal">
				<a class="contact-link" href={`mailto:${contact.email}`}>
					<span><small>Email</small><span>{contact.email}</span></span>
					<Mail size={16} aria-hidden="true" />
				</a>
				<a class="contact-link" href={contact.linkedin} target="_blank" rel="noopener noreferrer">
					<span><small>LinkedIn</small><span>sabil-ahmad-9a8113451</span></span>
					<ExternalLink size={16} aria-hidden="true" />
				</a>
				<a class="contact-link" href={contact.github} target="_blank" rel="noopener noreferrer">
					<span><small>GitHub</small><span>github.com/Sabilangit</span></span>
					<GitBranch size={16} aria-hidden="true" />
				</a>
			</div>
		</div>
	</section>
</main>

<footer>
	<span class="footer-wordmark" aria-hidden="true">sabil</span>
	<div class="wrap footer-inner">
		<span>© 2026 Sabil Ahmad · Banjarmasin, Indonesia</span>
		<div class="footer-links">
			<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub</a>
			<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
			<a href="#top">{t('Back to top', 'Kembali ke atas')}</a>
		</div>
	</div>
</footer>

<style>
	.section {
		padding-block: clamp(5rem, 9vw, 7.5rem);
	}

	.section-heading {
		display: flex;
		align-items: center;
		gap: 1.5rem;
		margin-bottom: clamp(2rem, 4vw, 3.25rem);
	}

	.eyebrow {
		flex: 0 0 130px;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		color: var(--color-muted);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.eyebrow::before {
		content: "";
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--color-ocean-blue);
	}

	.section-title {
		max-width: 17ch;
		font: 600 clamp(2.35rem, 4.2vw, 3.85rem)/1.03 var(--font-display);
		letter-spacing: -0.065em;
		text-wrap: balance;
	}

	.section-title em {
		color: var(--color-ocean-blue);
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.03em;
	}

	/* About */
	.about-section .section-heading {
		display: block;
		margin-bottom: clamp(2.25rem, 4.5vw, 3.5rem);
		text-align: center;
	}

	.about-section .eyebrow {
		display: none;
	}

	.about-section .section-title {
		max-width: none;
		margin-inline: auto;
	}

	.about-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(320px, 0.84fr);
		gap: clamp(2.5rem, 6.5vw, 5.5rem);
		align-items: center;
	}

	.about-lead {
		max-width: 24ch;
		font: 600 clamp(1.45rem, 2.35vw, 2.2rem)/1.18 var(--font-display);
		letter-spacing: -0.045em;
	}

	.about-lead span {
		color: var(--color-ocean-blue);
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.02em;
	}

	.about-copy {
		max-width: 38rem;
		margin-top: 1.1rem;
		color: var(--color-muted);
		font-size: 0.97rem;
		line-height: 1.72;
	}

	.about-stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.65rem;
		margin-top: 1.4rem;
	}

	.about-stat {
		min-height: 76px;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		padding: 0.85rem 1.05rem;
		border-radius: 14px;
		color: #FFFFFF;
		transition: transform var(--duration) var(--ease-out), filter var(--duration);
	}

	.about-stat:hover {
		filter: brightness(1.06);
		transform: translateY(-2px);
	}

	.about-stat strong {
		font: 600 1.6rem/1 var(--font-display);
		letter-spacing: -0.055em;
	}

	.about-stat span {
		font-size: 0.78rem;
		font-weight: 500;
		line-height: 1.3;
		color: rgba(255, 255, 255, 0.9);
	}

	.stat-projects {
		background: #3E78E2;
	}

	.stat-process {
		background: #121823;
	}

	:global([data-theme='dark']) .stat-process {
		background: #1E2C42;
		border: 1px solid rgba(241, 245, 251, 0.12);
	}

	.about-facts {
		display: grid;
		grid-template-columns: 1fr 1fr;
		overflow: hidden;
		border: 1px solid var(--color-line);
		border-radius: 18px;
		padding: 0.65rem;
		background: linear-gradient(145deg, var(--color-surface), var(--color-ice-blue));
		box-shadow: 0 18px 38px -32px rgba(18, 24, 35, 0.5);
	}

	.fact {
		min-height: 114px;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.75rem;
		padding: 1.05rem;
	}

	.fact:nth-child(odd) {
		border-right: 1px solid var(--color-line);
	}

	.fact:nth-child(-n + 2) {
		border-bottom: 1px solid var(--color-line);
	}

	.fact dt {
		color: var(--color-muted);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.07em;
		text-transform: uppercase;
	}

	.fact dd {
		font: 600 0.98rem/1.3 var(--font-display);
		letter-spacing: -0.02em;
	}

	/* Toolkit */
	.toolkit-section {
		background: var(--color-cobalt-blue);
		color: #FFFFFF;
	}

	.toolkit-section .section-heading {
		justify-content: center;
		text-align: center;
	}

	.toolkit-section .eyebrow {
		flex: 0 0 auto;
		color: rgba(255, 255, 255, 0.82);
	}

	.toolkit-section .eyebrow::before {
		background: #FFFFFF;
	}

	.toolkit-section .section-title {
		max-width: none;
	}

	.toolkit-section .section-title em {
		color: #FFFFFF;
	}

	.toolkit {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.9rem;
	}

	.tool-row {
		min-height: 224px;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1rem;
		padding: 1.35rem;
		border: 1px solid rgba(255, 255, 255, 0.45);
		border-radius: 16px;
		background: #FFFFFF;
		color: #121823;
		box-shadow: 0 18px 34px -26px rgba(10, 28, 62, 0.45);
		transition: transform var(--duration) var(--ease-out), box-shadow var(--duration);
	}

	@media (hover: hover) {
		.tool-row:hover {
			transform: translateY(-2px);
			box-shadow: 0 22px 40px -26px rgba(10, 28, 62, 0.58);
		}
	}

	:global([data-theme='dark']) .tool-row {
		border-color: rgba(241, 245, 251, 0.14);
		background: #142033;
		color: #F1F5FB;
	}

	.tool-head h3 {
		font: 600 1.15rem/1.2 var(--font-display);
		letter-spacing: -0.03em;
	}

	.tool-note {
		margin-top: 0.35rem;
		color: #566273;
		font-size: 0.78rem;
		line-height: 1.48;
	}

	:global([data-theme='dark']) .tool-note {
		color: #A9B6CA;
	}

	.tool-list {
		display: flex;
		flex-wrap: wrap;
		gap: 0.38rem;
	}

	.tool {
		padding: 0.32rem 0.56rem;
		border: 1px solid rgba(18, 24, 35, 0.12);
		border-radius: 999px;
		background: #F7F9FD;
		color: #121823;
		font: 500 0.66rem var(--font-mono);
	}

	:global([data-theme='dark']) .tool {
		border-color: rgba(241, 245, 251, 0.16);
		background: rgba(255, 255, 255, 0.05);
		color: #E2EAF7;
	}

	.tool-index {
		margin-top: auto;
		padding-top: 0.5rem;
		color: #566273;
		font: 500 0.64rem var(--font-mono);
	}

	:global([data-theme='dark']) .tool-index {
		color: #8FB8FF;
	}

	/* Process */
	.process-section {
		background: #121823;
		color: #F7F9FC;
	}

	.process-section .eyebrow {
		color: rgba(247, 249, 252, 0.68);
	}

	.process-section .eyebrow::before {
		background: #3E86FF;
	}

	.process-section .section-title em {
		color: #8FB8FF;
	}

	.process-grid {
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		border-top: 1px solid rgba(255, 255, 255, 0.2);
	}

	.process-step {
		min-height: 248px;
		display: flex;
		flex-direction: column;
		padding: 1.25rem 1.15rem 1.35rem 0;
		border-right: 1px solid rgba(255, 255, 255, 0.14);
		transition: background-color var(--duration);
	}

	.process-step + .process-step {
		padding-left: 1.15rem;
	}

	.process-step:last-child {
		border-right: 0;
		padding-right: 0;
	}

	.process-number {
		color: #8FB8FF;
		font: 500 0.68rem var(--font-mono);
	}

	.process-step h3 {
		margin-top: auto;
		padding-top: 3.5rem;
		font: 600 1.22rem/1.2 var(--font-display);
		letter-spacing: -0.025em;
	}

	.process-step p {
		max-width: 20rem;
		margin-top: 0.55rem;
		color: rgba(247, 249, 252, 0.72);
		font-size: 0.86rem;
		line-height: 1.58;
	}

	/* Contact */
	.contact {
		padding-block: clamp(3.5rem, 7vw, 6rem);
	}

	.contact-panel {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		min-height: 520px;
		padding: clamp(2.5rem, 6vw, 4.5rem);
		border-radius: 24px;
		background:
			radial-gradient(ellipse at 18% 0%, rgba(255, 255, 255, 0.15), transparent 42%),
			linear-gradient(135deg, #2867D5, #2058BA 65%, #194A9D);
		color: #FFFFFF;
		text-align: center;
		isolation: isolate;
		box-shadow: 0 28px 56px -34px rgba(18, 46, 102, 0.58);
	}

	.contact-panel::before,
	.contact-panel::after {
		position: absolute;
		z-index: -1;
		width: 340px;
		aspect-ratio: 1;
		border: 1px solid rgba(255, 255, 255, 0.09);
		border-radius: 50%;
		content: "";
	}

	.contact-panel::before {
		top: -225px;
		left: -140px;
		box-shadow:
			0 0 0 34px rgba(255, 255, 255, 0.028),
			0 0 0 68px rgba(255, 255, 255, 0.02);
	}

	.contact-panel::after {
		right: -160px;
		bottom: -240px;
		box-shadow:
			0 0 0 34px rgba(255, 255, 255, 0.028),
			0 0 0 68px rgba(255, 255, 255, 0.02);
	}

	.contact-status {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		color: rgba(255, 255, 255, 0.88);
		font: 500 0.66rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.contact-status span {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: #FFFFFF;
	}

	.contact-sigil {
		width: 62px;
		height: 62px;
		display: grid;
		place-items: center;
		margin-top: 1.5rem;
		border: 1px solid rgba(255, 255, 255, 0.6);
		border-radius: 18px;
		background: rgba(255, 255, 255, 0.14);
		font: 600 1rem var(--font-mono);
		transform: rotate(-6deg);
	}

	.contact h2 {
		max-width: 15ch;
		margin-top: 1.6rem;
		font: 600 clamp(2.85rem, 6.2vw, 5.1rem)/0.98 var(--font-display);
		letter-spacing: -0.065em;
		text-wrap: balance;
	}

	.contact h2 em {
		display: block;
		color: #DCE9FF;
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.03em;
	}

	.contact-copy {
		max-width: 32rem;
		margin-top: 1.05rem;
		color: rgba(255, 255, 255, 0.86);
		font-size: 0.96rem;
		line-height: 1.62;
	}

	.contact-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.6rem;
		margin-top: 1.6rem;
	}

	.contact-actions .button {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.45rem;
		padding: 0.65rem 1.05rem;
		border: 1px solid rgba(255, 255, 255, 0.55);
		border-radius: 999px;
		font-size: 0.8rem;
		font-weight: 600;
		cursor: pointer;
		transition: transform var(--duration) var(--ease-out), background-color var(--duration);
	}

	.contact-actions .button:hover {
		transform: translateY(-2px);
	}

	.contact-primary {
		border-color: #FFFFFF;
		background: #FFFFFF;
		color: #121823;
	}

	.contact-secondary {
		border-color: rgba(255, 255, 255, 0.48);
		background: rgba(255, 255, 255, 0.1);
		color: #FFFFFF;
	}

	.contact-secondary:hover {
		background: rgba(255, 255, 255, 0.2);
	}

	.contact-links {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 1.5rem;
		margin-top: 1.75rem;
	}

	.contact-link {
		min-height: 76px;
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: 0.65rem;
		padding-block: 0.5rem;
		border-bottom: 1px solid var(--color-line);
		font-weight: 600;
		transition: color var(--duration), border-color var(--duration);
	}

	.contact-link:hover {
		color: var(--color-ocean-blue);
		border-bottom-color: var(--color-ocean-blue);
	}

	.contact-link small {
		display: block;
		margin-bottom: 0.2rem;
		color: var(--color-muted);
		font: 500 0.64rem var(--font-mono);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.contact-link > span > span {
		overflow-wrap: anywhere;
		font-size: 0.88rem;
	}

	/* Footer */
	footer {
		position: relative;
		overflow: hidden;
		background: var(--color-soft-white);
		color: var(--color-muted);
	}

	.footer-wordmark {
		display: block;
		width: max-content;
		margin: 0.16em auto -0.09em;
		color: var(--color-sky-blue);
		font: italic 400 clamp(9.5rem, 28vw, 24rem)/0.72 var(--font-editorial);
		letter-spacing: -0.06em;
		opacity: 0.44;
		user-select: none;
	}

	.footer-inner {
		min-height: 72px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		border-top: 1px solid var(--color-line);
		font-size: 0.76rem;
	}

	.footer-links {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem;
	}

	.footer-links a {
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		transition: color var(--duration);
	}

	.footer-links a:hover {
		color: var(--color-ocean-blue);
	}

	@media (max-width: 1024px) {
		.toolkit {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.process-grid {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.process-step:nth-child(3) {
			border-right: 0;
			padding-right: 0;
		}

		.process-step:nth-child(n + 4) {
			border-top: 1px solid rgba(255, 255, 255, 0.14);
		}

		.process-step:nth-child(4) {
			padding-left: 0;
		}
	}

	@media (max-width: 860px) {
		.about-grid {
			grid-template-columns: minmax(0, 1fr) minmax(280px, 0.9fr);
			gap: 2rem;
		}

		.section-heading {
			gap: 1rem;
		}

		.eyebrow {
			flex-basis: 100px;
		}

		.contact-links {
			grid-template-columns: 1fr;
			gap: 0;
		}
	}

	@media (max-width: 600px) {
		.section {
			padding-block: 4.5rem;
		}

		.section-heading {
			display: block;
			margin-bottom: 2rem;
		}

		.eyebrow {
			margin-bottom: 0.8rem;
		}

		.section-title {
			max-width: 15ch;
			font-size: clamp(2.05rem, 9vw, 2.6rem);
		}

		.about-grid {
			grid-template-columns: 1fr;
			gap: 1.5rem;
		}

		.about-lead {
			font-size: clamp(1.4rem, 6.2vw, 1.8rem);
		}

		.about-copy {
			font-size: 0.92rem;
		}

		.about-stat {
			min-height: 70px;
		}

		.about-facts {
			padding: 0.45rem;
		}

		.fact {
			min-height: 98px;
			padding: 0.85rem;
		}

		.fact dd {
			font-size: 0.88rem;
		}

		.toolkit-section .section-heading {
			text-align: left;
		}

		.toolkit-section .eyebrow {
			justify-content: flex-start;
		}

		.toolkit-section .section-title {
			margin-inline: 0;
		}

		.toolkit {
			grid-template-columns: 1fr;
			gap: 0.7rem;
		}

		.tool-row {
			min-height: 0;
			display: grid;
			grid-template-columns: 1fr auto;
			gap: 0.75rem;
			padding: 1.1rem;
		}

		.tool-head {
			grid-column: 1 / -1;
		}

		.tool-list {
			grid-column: 1;
		}

		.tool-index {
			grid-column: 2;
			align-self: end;
			padding-top: 0;
		}

		.process-grid {
			grid-template-columns: 1fr;
		}

		.process-step,
		.process-step + .process-step,
		.process-step:nth-child(n + 4) {
			min-height: 0;
			padding: 1.15rem 0 1.3rem;
			border-right: 0;
			border-top: 1px solid rgba(255, 255, 255, 0.14);
		}

		.process-step:first-child {
			border-top: 0;
		}

		.process-step h3 {
			padding-top: 1.15rem;
		}

		.process-step p {
			max-width: none;
		}

		.contact {
			padding-block: 2.75rem;
		}

		.contact-panel {
			min-height: 450px;
			padding: 2.25rem 1.25rem;
			border-radius: 18px;
		}

		.contact h2 {
			font-size: clamp(2.65rem, 12vw, 3.8rem);
		}

		.contact-copy {
			font-size: 0.9rem;
		}

		.contact-links {
			margin-top: 1.2rem;
		}

		.footer-wordmark {
			font-size: 34vw;
		}

		.footer-inner {
			min-height: 108px;
			align-items: flex-start;
			flex-direction: column;
			justify-content: center;
			gap: 0.25rem;
			padding-block: 1rem;
		}

		.footer-links {
			gap: 0.95rem;
		}
	}
</style>

<script lang="ts">
	import { onMount } from 'svelte';
	import { Mail, GitBranch, ExternalLink } from '@lucide/svelte';
	import Header from '#lib/components/Header.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import ProjectRail from '#lib/components/ProjectRail.svelte';
	import { toolkit, processSteps } from '#lib/data';

	let language = $state<'en' | 'id'>('en');

	onMount(() => {
		language = localStorage.getItem('lang') === 'id' ? 'id' : 'en';
		document.documentElement.lang = language;

		function handleLang(event: Event) {
			const custom = event as CustomEvent<'en' | 'id'>;
			language = custom.detail;
		}
		window.addEventListener('langchange', handleLang);

		let ctx: { revert: () => void } | undefined;
		(async () => {
			const gsapModule = await import('gsap');
			const scrollTriggerModule = await import('gsap/ScrollTrigger');
			const gsap = gsapModule.gsap;
			const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
			gsap.registerPlugin(ScrollTrigger);

			const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			ctx = gsap.context(() => {
				if (!reduced) {
					gsap.from('.hero .reveal', {
						y: 18,
						opacity: 0,
						duration: 0.7,
						stagger: 0.08,
						ease: 'power3.out'
					});
					gsap.utils.toArray<HTMLElement>('.reveal').filter((element) => !element.closest('.hero')).forEach((element) => {
						gsap.from(element, {
							y: 18,
							opacity: 0,
							duration: 0.65,
							ease: 'power3.out',
							scrollTrigger: {
								trigger: element,
								start: 'top 88%',
								once: true
							}
						});
					});
				}
			});
		})();

		return () => {
			window.removeEventListener('langchange', handleLang);
			ctx?.revert();
		};
	});
</script>

<svelte:head>
	<script type="application/ld+json">
		{JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'Person',
			name: 'Sabil Ahmad',
			url: 'https://sabilangit.github.io',
			sameAs: [
				'https://github.com/Sabilangit',
				'https://www.linkedin.com/in/sabil-ahmad-9a8113451'
			],
			jobTitle: 'Mobile & Web Developer',
			address: {
				'@type': 'PostalAddress',
				addressLocality: 'Banjarmasin',
				addressRegion: 'South Kalimantan',
				addressCountry: 'ID'
			}
		})}
	</script>
</svelte:head>

<a class="skip-link" href="#main">Skip to content</a>
<Header />

<main id="main">
	<Hero />

	<section class="section" id="about" aria-labelledby="about-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{language === 'id' ? 'Tentang' : 'About'}</p>
				<h2 class="section-title" id="about-title">
					{language === 'id' ? 'Membangun di antara' : 'Building at the intersection of'}
					<em>{language === 'id' ? 'logika dan kepedulian.' : 'logic and care.'}</em>
				</h2>
			</div>
			<div class="about-grid reveal">
				<div>
					<p class="about-lead">
						{language === 'id'
							? 'Saya Sabil Ahmad, mahasiswa TI yang suka membuat hal berguna '
							: 'I’m Sabil Ahmad, an IT student who likes making useful things '}
						<span>{language === 'id' ? 'untuk orang nyata.' : 'for real people.'}</span>
					</p>
					<p class="about-copy">
						{language === 'id'
							? 'Pekerjaan saya mencakup antarmuka mobile Flutter, fitur offline, dan layanan web Node.js. Saya peduli pada kode yang mudah dibaca, interaksi jelas, dan pembangunan untuk orang yang benar-benar memakai perangkat lunak.'
							: 'My work spans Flutter mobile interfaces, offline-first features, and Node.js web services. I care about readable code, clear interaction, and building around the people who will actually use the software.'}
					</p>
				</div>
				<dl class="about-facts">
					<div class="fact"><dt>{language === 'id' ? 'Domisili' : 'Based'}</dt><dd>Banjarmasin</dd></div>
					<div class="fact"><dt>{language === 'id' ? 'Studi' : 'Study'}</dt><dd>{language === 'id' ? 'Teknologi Informasi' : 'Information Technology'}</dd></div>
					<div class="fact"><dt>{language === 'id' ? 'Stack utama' : 'Primary stack'}</dt><dd>Flutter + Node.js</dd></div>
					<div class="fact"><dt>{language === 'id' ? 'Saat ini' : 'Now'}</dt><dd>KontribusiQ</dd></div>
				</dl>
			</div>
		</div>
	</section>

	<section class="section section-ice" id="toolkit" aria-labelledby="toolkit-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{language === 'id' ? 'Alat' : 'Toolkit'}</p>
				<h2 class="section-title" id="toolkit-title">
					{language === 'id' ? 'Stack praktis,' : 'A practical stack,'}
					<em>{language === 'id' ? 'tanpa dibuat-buat.' : 'nothing invented.'}</em>
				</h2>
			</div>
			<div class="toolkit reveal">
				{#each toolkit as group, groupIndex}
					<div class="tool-row">
						<h3>{group.label}</h3>
						<div class="tool-list">
							{#each group.items as item}<span class="tool">{item}</span>{/each}
						</div>
						<span class="tool-index">{String(groupIndex + 1).padStart(2, '0')}</span>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<ProjectRail />

	<section class="section section-ice" id="process" aria-labelledby="process-title">
		<div class="wrap">
			<div class="section-heading reveal">
				<p class="eyebrow">{language === 'id' ? 'Proses' : 'Process'}</p>
				<h2 class="section-title" id="process-title">
					{language === 'id' ? 'Cara pekerjaan' : 'How work'}
					<em>{language === 'id' ? 'bergerak maju.' : 'moves forward.'}</em>
				</h2>
			</div>
			<div class="process-grid reveal">
				{#each processSteps as [title, description], index}
					<article class="process-step">
						<span class="process-number">{String(index + 1).padStart(2, '0')}</span>
						<h3>{title}</h3>
						<p>{description}</p>
					</article>
				{/each}
			</div>
		</div>
	</section>

	<section class="section contact" id="contact" aria-labelledby="contact-title">
		<div class="wrap contact-grid">
			<div class="reveal">
				<h2 id="contact-title">{language === 'id' ? 'Mari membuatnya' : 'Let’s make it'} <em>{language === 'id' ? 'berfungsi.' : 'work.'}</em></h2>
				<p class="contact-copy">
					{language === 'id'
						? 'Terbuka untuk proyek freelance mobile dan web, magang, serta kolaborasi teknis.'
						: 'Open to freelance mobile and web projects, internships, and technical collaborations.'}
				</p>
				<a class="button" id="email-button" href="mailto:sabilahmadd@gmail.com">Send email</a>
			</div>
			<div class="contact-links reveal">
				<a class="contact-link" href="mailto:sabilahmadd@gmail.com">
					<span><small>Email</small><span>sabilahmadd@gmail.com</span></span>
					<Mail size={16} aria-hidden="true" />
				</a>
				<a class="contact-link" href="https://www.linkedin.com/in/sabil-ahmad-9a8113451" target="_blank" rel="noopener noreferrer">
					<span><small>LinkedIn</small><span>sabil-ahmad-9a8113451</span></span>
					<ExternalLink size={16} aria-hidden="true" />
				</a>
				<a class="contact-link" href="https://github.com/Sabilangit" target="_blank" rel="noopener noreferrer">
					<span><small>GitHub</small><span>github.com/Sabilangit</span></span>
					<GitBranch size={16} aria-hidden="true" />
				</a>
			</div>
		</div>
	</section>
</main>

<footer>
	<div class="wrap footer-inner">
		<span>© 2026 Sabil Ahmad · Banjarmasin, Indonesia</span>
		<div class="footer-links">
			<a href="https://github.com/Sabilangit" target="_blank" rel="noopener noreferrer">GitHub</a>
			<a href="https://www.linkedin.com/in/sabil-ahmad-9a8113451" target="_blank" rel="noopener noreferrer">LinkedIn</a>
			<a href="#top">Back to top</a>
		</div>
	</div>
</footer>

<style>
	.section { padding-block: clamp(4.5rem, 10vw, 8.5rem); border-bottom: 1px solid var(--color-line); }
	.section-ice { background: var(--color-ice-blue); }
	.section-heading { display: grid; grid-template-columns: 180px minmax(0,1fr); align-items: start; gap: 2rem; margin-bottom: clamp(2.5rem,5vw,4.5rem); }
	.eyebrow { display: flex; align-items: center; gap: .6rem; padding-top: .55rem; font: 500 .72rem var(--font-mono); text-transform: uppercase; letter-spacing: .06em; color: var(--color-ocean-blue); }
	.eyebrow::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--color-ocean-blue); }
	.section-title { max-width: 13ch; font: 800 clamp(2.7rem,6vw,6.2rem)/.92 var(--font-display); letter-spacing: -.065em; }
	.section-title em { font-family: var(--font-editorial); font-weight: 500; color: var(--color-ocean-blue); }

	.about-grid { display: grid; grid-template-columns: minmax(0,1.1fr) minmax(280px,.55fr); gap: clamp(3rem,9vw,9rem); align-items: start; }
	.about-lead { max-width: 16ch; font: 800 clamp(2.2rem,4.5vw,4.8rem)/1.02 var(--font-display); letter-spacing: -.06em; }
	.about-lead span { font-family: var(--font-editorial); font-weight: 500; color: var(--color-ocean-blue); }
	.about-copy { max-width: 42rem; margin-top: 1.8rem; color: var(--color-muted); font-size: clamp(1.05rem,1.4vw,1.18rem); }
	.about-facts { border-top: 1.5px solid var(--color-deep-navy); }
	.fact { display: grid; grid-template-columns: 110px 1fr; gap: .75rem; padding: 1.05rem 0; border-bottom: 1px solid var(--color-line); }
	.fact dt { color: var(--color-muted); font-size: .82rem; }
	.fact dd { text-align: right; font-weight: 700; }

	.toolkit { border-top: 1px solid var(--color-deep-navy); }
	.tool-row { display: grid; grid-template-columns: 180px minmax(0,1fr) auto; align-items: center; gap: 1.5rem; min-height: 118px; border-bottom: 1px solid var(--color-line); }
	.tool-row h3 { font: 800 clamp(1.4rem,2.4vw,2.2rem)/1 var(--font-display); letter-spacing: -.04em; }
	.tool-list { display: flex; flex-wrap: wrap; gap: .5rem; }
	.tool { padding: .38rem .65rem; border: 1px solid var(--color-line); border-radius: 999px; font: 500 .78rem var(--font-mono); background: var(--color-soft-white); }
	.tool-index { font: 500 .68rem var(--font-mono); color: var(--color-muted); }

	.process-grid { display: grid; grid-template-columns: repeat(5,1fr); border-top: 1px solid var(--color-deep-navy); }
	.process-step { min-height: 240px; padding: 1.25rem 1.25rem 1.25rem 0; border-right: 1px solid var(--color-line); }
	.process-step + .process-step { padding-left: 1.25rem; }
	.process-step:last-child { border-right: 0; }
	.process-number { font: 500 .72rem var(--font-mono); color: var(--color-ocean-blue); }
	.process-step h3 { margin-top: 4.5rem; font: 800 1.35rem var(--font-display); }
	.process-step p { margin-top: .7rem; color: var(--color-muted); font-size: .88rem; }

	.contact { background: var(--color-deep-navy); color: #FAFAFA; border: 0; }
	.contact-grid { display: grid; grid-template-columns: 1.25fr .75fr; gap: 3rem; align-items: end; }
	.contact h2 { max-width: 11ch; font: 800 clamp(3.4rem,8vw,7.8rem)/.86 var(--font-display); letter-spacing: -.075em; }
	.contact h2 em { font-family: var(--font-editorial); font-weight: 500; color: var(--color-ice-blue); }
	.contact-copy { max-width: 34rem; margin-top: 1.8rem; color: var(--color-ice-blue); font-size: 1.08rem; }
	.contact .button { margin-top: 1.8rem; border-color: #FAFAFA; background: #FAFAFA; color: var(--color-deep-navy); }
	.contact-links { border-top: 1px solid rgba(250,250,250,.45); }
	.contact-link { min-height: 72px; display: grid; grid-template-columns: 1fr auto; align-items: center; border-bottom: 1px solid rgba(250,250,250,.28); font-weight: 700; }
	.contact-link:hover { background: rgba(250,250,250,.08); }
	.contact-link small { display: block; font: 500 .66rem var(--font-mono); opacity: .72; }

	footer { background: var(--color-ocean-blue); color: #FAFAFA; }
	.footer-inner { min-height: 92px; display: flex; align-items: center; justify-content: space-between; gap: 1rem; font-size: .82rem; }
	.footer-links { display: flex; flex-wrap: wrap; gap: 1.2rem; }
	.footer-links a { min-height: 44px; display: inline-flex; align-items: center; }

	@media (max-width: 1024px) { .process-grid { grid-template-columns: repeat(3,1fr); } }
	@media (max-width: 860px) {
		.section-heading { grid-template-columns: 1fr; gap: 1.2rem; }
		.about-grid, .contact-grid { grid-template-columns: 1fr; }
	}
	@media (max-width: 600px) {
		.section { padding-block: 4rem; }
		.section-heading { margin-bottom: 2.5rem; }
		.section-title { font-size: clamp(2.7rem,14vw,4.5rem); }
		.about-lead { font-size: clamp(2.2rem,11vw,3.6rem); }
		.fact { grid-template-columns: 100px 1fr; }
		.tool-row { grid-template-columns: 1fr auto; gap: .8rem; padding-block: 1.15rem; }
		.tool-row h3 { grid-column: 1/-1; }
		.tool-list { grid-column: 1; }
		.tool-index { grid-column: 2; }
		.process-grid { grid-template-columns: 1fr; }
		.process-step, .process-step + .process-step { min-height: 0; padding: 1.25rem 0 2rem; border-right: 0; }
		.process-step h3 { margin-top: 2.25rem; }
		.contact h2 { font-size: clamp(3.2rem,16vw,5.2rem); }
		.footer-inner { min-height: 120px; align-items: flex-start; flex-direction: column; justify-content: center; }
	}
</style>

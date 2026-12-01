<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowUpRight } from '@lucide/svelte';
	import { t } from '#lib/ui.svelte';
	import { contact } from '#lib/data';

	let witaTime = $state('');

	onMount(() => {
		const fmt = new Intl.DateTimeFormat('en-GB', {
			timeZone: 'Asia/Makassar',
			hour: '2-digit',
			minute: '2-digit',
			hour12: false
		});
		const update = () => {
			witaTime = fmt.format(new Date());
		};
		update();
		const id = setInterval(update, 30_000);
		return () => clearInterval(id);
	});
</script>

<section class="hero" id="top" aria-labelledby="hero-title">
	<div class="hero-atmosphere" aria-hidden="true"></div>
	<div class="hero-horizon" aria-hidden="true"></div>

	<div class="wrap hero-inner">
		<!-- Top 3-Point Metadata Strip -->
		<div class="hero-meta hero-reveal">
			<span class="meta-pill">
				<span class="meta-dot" aria-hidden="true"></span>
				<span>{t('Available for projects', 'Terbuka untuk proyek')}</span>
			</span>
			<span class="meta-center">
				Banjarmasin, ID
				{#if witaTime}
					<span class="meta-sep" aria-hidden="true">·</span>
					<span class="meta-time">{witaTime} WITA</span>
				{:else}
					<span class="meta-sep" aria-hidden="true">·</span>
					<span>WITA (UTC+8)</span>
				{/if}
			</span>
			<span class="meta-right">Flutter · Node.js · Developer</span>
		</div>

		<!-- Bottom-Weighted Coastal Horizon Composition -->
		<div class="hero-bottom">
			<div class="hero-headline-col hero-reveal">
				<p class="hero-kicker">
					<span class="kicker-line" aria-hidden="true"></span>
					<span>Sabil Ahmad — {t('Mobile & Web Developer', 'Pengembang Mobile & Web')}</span>
				</p>
				<h1 id="hero-title">
					{t('Software made', 'Perangkat lunak')}
					<em>{t('for real life.', 'untuk kehidupan nyata.')}</em>
				</h1>
			</div>

			<div class="hero-aside-col hero-reveal">
				<p class="hero-summary">
					{t(
						'IT student at UIN Antasari Banjarmasin. Two Flutter Android apps shipped to a real client for children with special needs; one Node.js web app in active development.',
						'Mahasiswa TI di UIN Antasari Banjarmasin. Dua aplikasi Android Flutter diserahkan ke klien nyata untuk anak berkebutuhan khusus; satu aplikasi web Node.js sedang dikembangkan.'
					)}
				</p>

				<div class="hero-actions">
					<a class="hero-btn hero-btn-primary" href="#projects">
						<span>{t('Explore selected work', 'Lihat proyek pilihan')}</span>
						<ArrowUpRight size={16} aria-hidden="true" />
					</a>
					<a class="hero-btn hero-btn-ghost" href="#contact">
						<span>{t('Get in touch', 'Hubungi saya')}</span>
					</a>
				</div>

				<nav class="hero-socials" aria-label={t('Social profiles', 'Profil sosial')}>
					<a href={contact.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
					<a href={contact.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
					<a href={`mailto:${contact.email}`}>Email</a>
				</nav>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: clamp(640px, 88svh, 860px);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		isolation: isolate;
		color: #F7F9FC;
		background: #0F2352;
	}

	/* Luminous Coastal Indigo sky rising softly from the horizon */
	.hero-atmosphere {
		position: absolute;
		z-index: -2;
		inset: -6%;
		background:
			radial-gradient(ellipse 84% 62% at 22% 96%, rgba(96, 165, 250, 0.72) 0%, rgba(29, 78, 216, 0.45) 42%, transparent 74%),
			radial-gradient(ellipse 74% 58% at 84% 88%, rgba(125, 180, 255, 0.48) 0%, rgba(29, 78, 216, 0.28) 48%, transparent 76%),
			radial-gradient(ellipse 68% 48% at 50% 18%, rgba(37, 99, 235, 0.44) 0%, transparent 68%),
			linear-gradient(168deg, #0D1B3E 0%, #143275 44%, #1B48B8 78%, #2563EB 100%);
	}

	.hero-atmosphere::after {
		position: absolute;
		inset: 0;
		content: "";
		opacity: 0.11;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.34'/%3E%3C/svg%3E");
		mix-blend-mode: soft-light;
		pointer-events: none;
	}

	/* Subtle architectural horizon sheen at the base of the sky */
	.hero-horizon {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		height: 1px;
		background: linear-gradient(90deg, transparent 0%, rgba(220, 231, 255, 0.42) 50%, transparent 100%);
	}

	.hero-inner {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: clamp(3rem, 7vh, 5.5rem);
		padding-block: 6.25rem clamp(2.75rem, 5.5vh, 4.5rem);
	}

	/* Top 3-Point Metadata Strip */
	.hero-meta {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		padding-bottom: 1.1rem;
		border-bottom: 1px solid rgba(247, 249, 252, 0.14);
		font: 500 0.7rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: rgba(247, 249, 252, 0.76);
	}

	.meta-pill {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: #F7F9FC;
	}

	.meta-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #4ADE80;
		box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.22);
	}

	.meta-center {
		justify-self: center;
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		font-variant-numeric: tabular-nums;
	}

	.meta-sep {
		opacity: 0.45;
	}

	.meta-time {
		color: #DCE7FF;
	}

	.meta-right {
		justify-self: end;
	}

	/* Bottom-Weighted Asymmetric Grid */
	.hero-bottom {
		margin-top: auto;
		display: grid;
		grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.88fr);
		gap: clamp(2rem, 5vw, 4.5rem);
		align-items: end;
		padding-top: clamp(2rem, 6vh, 4rem);
	}

	.hero-kicker {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		margin-bottom: 1.15rem;
		font: 500 0.72rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #DCE7FF;
	}

	.kicker-line {
		width: 28px;
		height: 1px;
		background: rgba(220, 231, 255, 0.65);
	}

	h1 {
		font: 600 clamp(3rem, 6.2vw, 5.65rem)/1.07 var(--font-display);
		letter-spacing: -0.056em;
		color: #FFFFFF;
	}

	h1 em {
		display: block;
		margin-top: 0.05em;
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.025em;
		color: #DCE7FF;
	}

	.hero-aside-col {
		display: flex;
		flex-direction: column;
		gap: 1.35rem;
		padding-bottom: 0.35rem;
	}

	.hero-summary {
		font-size: clamp(0.95rem, 1.15vw, 1.05rem);
		line-height: 1.66;
		color: rgba(247, 249, 252, 0.84);
		max-width: 44ch;
	}

	.hero-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.65rem;
	}

	.hero-btn {
		min-height: 46px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.68rem 1.25rem;
		border-radius: 999px;
		font-size: 0.85rem;
		font-weight: 600;
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration),
			color var(--duration);
	}

	.hero-btn:hover {
		transform: translateY(-2px);
	}

	.hero-btn-primary {
		background: #FFFFFF;
		border: 1px solid #FFFFFF;
		color: #0B1221;
		box-shadow: 0 12px 26px -14px rgba(4, 9, 20, 0.65);
	}

	.hero-btn-primary:hover {
		background: #DCE7FF;
		border-color: #DCE7FF;
	}

	.hero-btn-ghost {
		background: rgba(255, 255, 255, 0.1);
		border: 1px solid rgba(255, 255, 255, 0.32);
		color: #FFFFFF;
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
	}

	.hero-btn-ghost:hover {
		background: rgba(255, 255, 255, 0.18);
		border-color: rgba(255, 255, 255, 0.56);
	}

	.hero-socials {
		display: flex;
		flex-wrap: wrap;
		gap: 1.25rem;
		padding-top: 0.5rem;
		border-top: 1px solid rgba(247, 249, 252, 0.14);
		font: 500 0.72rem var(--font-mono);
		letter-spacing: 0.04em;
		color: rgba(247, 249, 252, 0.74);
	}

	.hero-socials a {
		transition: color var(--duration);
	}

	.hero-socials a:hover {
		color: #FFFFFF;
	}

	@media (max-width: 960px) {
		.hero-meta {
			grid-template-columns: 1fr auto;
		}

		.meta-right {
			display: none;
		}

		.hero-bottom {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}
	}

	@media (max-width: 600px) {
		.hero-inner {
			padding-block: 5.5rem 2.5rem;
			gap: 2.25rem;
		}

		.hero-meta {
			grid-template-columns: 1fr;
			gap: 0.45rem;
			font-size: 0.64rem;
		}

		.meta-center {
			justify-self: start;
		}

		.hero-bottom {
			padding-top: 1rem;
		}

		h1 {
			font-size: clamp(2.55rem, 11.5vw, 3.6rem);
		}

		.hero-actions {
			flex-direction: column;
		}

		.hero-btn {
			width: 100%;
		}
	}
</style>

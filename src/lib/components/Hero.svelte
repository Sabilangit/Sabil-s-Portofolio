<script lang="ts">
	import { Mail } from '@lucide/svelte';
	import { t } from '#lib/ui.svelte';
	import { contact } from '#lib/data';
</script>

<section class="hero" id="top" aria-labelledby="hero-title">
	<div class="hero-atmosphere" aria-hidden="true"></div>
	<div class="hero-inner">
		<div class="hero-top hero-reveal">
			<div class="hero-location">
				<span class="location-dot" aria-hidden="true"></span>
				<span>Banjarmasin, Indonesia</span>
				<span class="location-rule" aria-hidden="true"></span>
				<span>{t('Available for projects', 'Terbuka untuk proyek')}</span>
			</div>
		</div>

		<div class="hero-copy hero-reveal">
			<p class="hero-kicker">Flutter <span>·</span> Node.js <span>·</span> Developer</p>
			<h1 id="hero-title">
				{t('Software made', 'Perangkat lunak')}
				<em>{t('for real life.', 'untuk kehidupan nyata.')}</em>
			</h1>
			<div class="hero-signature" aria-label="Sabil Ahmad, Mobile and Web Developer">
				<span class="signature-mark" aria-hidden="true">SA</span>
				<span>
					<strong>Sabil Ahmad</strong>
					<small>{t('Mobile & Web Developer', 'Pengembang Mobile & Web')}</small>
				</span>
			</div>
		</div>

		<nav class="hero-socials hero-reveal" aria-label={t('Social profiles', 'Profil sosial')}>
			<a href={contact.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub">GH</a>
			<a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">in</a>
			<a href={`mailto:${contact.email}`} aria-label="Email"><Mail size={15} aria-hidden="true" /></a>
		</nav>

		<div class="hero-bottom hero-reveal">
			<a class="hero-cta" href="#projects">
				<span>{t('Explore selected work', 'Lihat proyek pilihan')}</span>
				<span class="hero-cta-icon" aria-hidden="true">↗</span>
			</a>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: 100svh;
		display: grid;
		place-items: center;
		overflow: hidden;
		isolation: isolate;
		color: #FFFFFF;
		background: #235FC6;
	}

	.hero-atmosphere {
		position: absolute;
		z-index: -1;
		inset: -8%;
		background:
			radial-gradient(ellipse at 18% 8%, rgba(226, 240, 255, 0.72) 0, rgba(190, 219, 255, 0.45) 16%, transparent 40%),
			radial-gradient(ellipse at 20% 68%, rgba(75, 148, 255, 0.92) 0, transparent 44%),
			radial-gradient(ellipse at 78% 68%, rgba(44, 149, 216, 0.88) 0, transparent 39%),
			radial-gradient(ellipse at 82% 10%, rgba(12, 40, 83, 0.92) 0, transparent 38%),
			linear-gradient(135deg, #86BDFF 0%, #3476DC 40%, #16417E 76%, #1D6CA7 100%);
		transform: scale(1.04);
	}

	.hero-atmosphere::after {
		position: absolute;
		inset: 0;
		content: "";
		opacity: 0.13;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' seed='5' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.32'/%3E%3C/svg%3E");
		mix-blend-mode: soft-light;
		pointer-events: none;
	}

	.hero-inner {
		position: relative;
		width: min(var(--container), calc(100% - 3rem));
		min-height: 100svh;
		display: grid;
		grid-template-rows: auto 1fr auto;
		align-items: center;
		margin-inline: auto;
		padding-block: 5.5rem 2.75rem;
	}

	.hero-top {
		display: flex;
		justify-content: flex-start;
		padding-top: 0.4rem;
	}

	.hero-location {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		padding: 0.4rem 0.8rem;
		border: 1px solid rgba(255, 255, 255, 0.28);
		border-radius: 999px;
		background: rgba(12, 34, 74, 0.32);
		backdrop-filter: blur(14px);
		-webkit-backdrop-filter: blur(14px);
		color: rgba(255, 255, 255, 0.96);
		font: 500 0.68rem var(--font-mono);
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	.location-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #FFFFFF;
		box-shadow: 0 0 10px rgba(255, 255, 255, 0.95);
	}

	.location-rule {
		width: 1px;
		height: 12px;
		background: rgba(255, 255, 255, 0.42);
	}

	.hero-copy {
		justify-self: center;
		width: min(900px, 100%);
		text-align: center;
		padding-block: 2rem;
	}

	.hero-kicker {
		display: flex;
		justify-content: center;
		gap: 0.55rem;
		margin-bottom: 0.95rem;
		color: rgba(255, 255, 255, 0.88);
		font: 500 0.7rem var(--font-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	h1 {
		display: grid;
		justify-items: center;
		font: 600 clamp(3.2rem, 7vw, 6.15rem)/1.06 var(--font-display);
		letter-spacing: -0.065em;
		text-wrap: balance;
		text-shadow: 0 10px 34px rgba(10, 28, 62, 0.18);
	}

	h1 em {
		display: block;
		margin-top: 0.03em;
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.03em;
	}

	.hero-signature {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: 1.5rem;
		text-align: left;
	}

	.signature-mark {
		width: 38px;
		height: 38px;
		display: grid;
		place-items: center;
		border: 1px solid rgba(255, 255, 255, 0.58);
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.16);
		font: 500 0.68rem var(--font-mono);
	}

	.hero-signature strong,
	.hero-signature small {
		display: block;
	}

	.hero-signature strong {
		font: 600 0.72rem var(--font-display);
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.hero-signature small {
		margin-top: 0.15rem;
		color: rgba(255, 255, 255, 0.78);
		font: 500 0.6rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.hero-socials {
		position: absolute;
		right: 0;
		top: 50%;
		display: grid;
		gap: 0.4rem;
		transform: translateY(-50%);
	}

	.hero-socials a {
		width: 38px;
		height: 38px;
		display: grid;
		place-items: center;
		border: 1px solid rgba(255, 255, 255, 0.14);
		border-radius: 50%;
		background: rgba(12, 34, 74, 0.16);
		color: #FFFFFF;
		font: 600 0.78rem var(--font-display);
		transition: background-color var(--duration), border-color var(--duration), transform var(--duration) var(--ease-out);
	}

	.hero-socials a:hover {
		border-color: rgba(255, 255, 255, 0.48);
		background: rgba(255, 255, 255, 0.18);
		transform: translateY(-1px);
	}

	.hero-bottom {
		display: flex;
		justify-content: center;
	}

	.hero-cta {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 52px;
		padding: 0.42rem 0.46rem 0.42rem 1.15rem;
		border: 1px solid rgba(255, 255, 255, 0.42);
		border-radius: 16px;
		background: rgba(12, 34, 74, 0.22);
		box-shadow:
			0 12px 30px -16px rgba(5, 17, 35, 0.65),
			inset 0 1px rgba(255, 255, 255, 0.28);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
		font-size: 0.84rem;
		font-weight: 600;
		transition: background-color var(--duration), border-color var(--duration), transform var(--duration) var(--ease-out);
	}

	.hero-cta:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.65);
		transform: translateY(-2px);
	}

	.hero-cta-icon {
		width: 36px;
		height: 36px;
		display: grid;
		place-items: center;
		border-radius: 11px;
		background: #FFFFFF;
		color: #121823;
		font-size: 1rem;
		transition: transform var(--duration) var(--ease-out);
	}

	.hero-cta:hover .hero-cta-icon {
		transform: translate(1px, -1px);
	}

	@media (max-width: 860px) {
		.hero-inner {
			width: calc(100% - 2rem);
			padding-block: 5.25rem 2.25rem;
		}
	}

	@media (max-width: 600px) {
		.hero-inner {
			padding-block: 5rem 2rem;
		}

		.hero-top {
			justify-content: center;
		}

		.hero-location {
			gap: 0.45rem;
			padding: 0.36rem 0.65rem;
			font-size: 0.58rem;
		}

		h1 {
			font-size: clamp(2.55rem, 11vw, 4.2rem);
		}

		.hero-socials {
			right: 0;
			top: auto;
			bottom: 6.2rem;
			transform: none;
			gap: 0.25rem;
		}

		.hero-socials a {
			width: 34px;
			height: 34px;
			font-size: 0.72rem;
		}

		.hero-cta {
			min-height: 48px;
		}

		.hero-cta-icon {
			width: 34px;
			height: 34px;
		}
	}
</style>

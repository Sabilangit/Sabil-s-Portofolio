<script lang="ts">
	import { onMount } from 'svelte';
	import { ArrowUpRight } from '@lucide/svelte';
	import BrandIcon from '#lib/components/BrandIcon.svelte';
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
	<div class="hero-orb" aria-hidden="true"></div>
	<div class="hero-dissolve" aria-hidden="true"></div>

	<div class="wrap hero-inner">
		<!-- Minimal single-line top status anchor -->
		<div class="hero-status hero-reveal">
			<span class="status-dot" aria-hidden="true"></span>
			<span>{t('Available', 'Terbuka')}</span>
			<span class="status-sep" aria-hidden="true">·</span>
			<span>Banjarmasin</span>
			{#if witaTime}
				<span class="status-time">
					<span class="status-sep" aria-hidden="true">·</span>
					{witaTime} WITA
				</span>
			{/if}
		</div>

		<!-- Spacious Coastal Horizon centerpiece -->
		<div class="hero-main">
			<div class="hero-headline-col hero-reveal">
				<p class="hero-kicker">
					<span class="kicker-line" aria-hidden="true"></span>
					<span>Sabil Ahmad · Software Developer</span>
				</p>
				<h1 id="hero-title">
					{t('Software made', 'Perangkat lunak')}
					<em>{t('for real life.', 'untuk kehidupan nyata.')}</em>
				</h1>
			</div>

			<div class="hero-action-col hero-reveal">
				<p class="hero-summary">
					{t(
						'Building practical web and mobile applications for everyday use.',
						'Membangun aplikasi web dan mobile praktis untuk penggunaan sehari-hari.'
					)}
				</p>

				<div class="hero-controls">
					<a class="hero-cta" href="#projects">
						<span>{t('Explore work', 'Lihat karya')}</span>
						<ArrowUpRight size={16} aria-hidden="true" />
					</a>

					<nav class="hero-socials" aria-label={t('Social profiles', 'Profil sosial')}>
						<a
							class="social-icon"
							href={contact.github}
							target="_blank"
							rel="noopener noreferrer"
							aria-label="GitHub"
							title="GitHub"
						>
							<BrandIcon name="github" size={18} />
						</a>
						<a
							class="social-icon"
							href={contact.linkedin}
							target="_blank"
							rel="noopener noreferrer"
							aria-label="LinkedIn"
							title="LinkedIn"
						>
							<BrandIcon name="linkedin" size={18} />
						</a>
						<a
							class="social-icon"
							href={`mailto:${contact.email}`}
							aria-label={t('Send email', 'Kirim email')}
							title={contact.email}
						>
							<BrandIcon name="mail" size={18} />
						</a>
					</nav>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	.hero {
		position: relative;
		min-height: clamp(640px, 90svh, 880px);
		display: flex;
		flex-direction: column;
		overflow: hidden;
		isolation: isolate;
		color: #F7F9FC;
		background: #0F2352;
	}

	/* Deep Maritime Indigo sky opening into a soft Coastal Horizon luminance */
	.hero-atmosphere {
		position: absolute;
		z-index: -3;
		inset: -6%;
		background:
			radial-gradient(ellipse 84% 58% at 22% 84%, rgba(96, 165, 250, 0.68) 0%, rgba(29, 78, 216, 0.42) 44%, transparent 76%),
			radial-gradient(ellipse 74% 54% at 84% 78%, rgba(147, 197, 253, 0.44) 0%, rgba(29, 78, 216, 0.24) 48%, transparent 76%),
			radial-gradient(ellipse 68% 48% at 50% 14%, rgba(37, 99, 235, 0.4) 0%, transparent 68%),
			linear-gradient(170deg, #0B1838 0%, #132F70 42%, #1B48B8 74%, #2B62E6 100%);
	}

	.hero-atmosphere::after {
		position: absolute;
		inset: 0;
		content: "";
		opacity: 0.1;
		background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' seed='7' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.32'/%3E%3C/svg%3E");
		mix-blend-mode: soft-light;
		pointer-events: none;
	}

	/* Quiet organic ambient light form stretching softly toward the lower horizon */
	.hero-orb {
		position: absolute;
		z-index: -2;
		left: 50%;
		bottom: -22%;
		width: min(1360px, 145vw);
		height: 64%;
		transform: translateX(-50%);
		background: radial-gradient(
			closest-side at 50% 54%,
			rgba(220, 231, 255, 0.32) 0%,
			rgba(96, 165, 250, 0.15) 48%,
			transparent 100%
		);
		pointer-events: none;
	}

	/* Seamless atmospheric horizon dissolve into About's surface */
	.hero-dissolve {
		position: absolute;
		z-index: -1;
		inset: auto 0 0;
		height: clamp(136px, 19vh, 216px);
		background: linear-gradient(
			180deg,
			transparent 0%,
			color-mix(in srgb, var(--color-bg) 12%, transparent) 24%,
			color-mix(in srgb, var(--color-bg) 42%, transparent) 52%,
			color-mix(in srgb, var(--color-bg) 78%, transparent) 76%,
			color-mix(in srgb, var(--color-bg) 96%, transparent) 90%,
			var(--color-bg) 100%
		);
		pointer-events: none;
	}

	.hero-inner {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: clamp(3rem, 7vh, 5.5rem);
		padding-block: 6.25rem clamp(6.5rem, 13vh, 9.5rem);
	}

	/* Single-line minimalist status whisper */
	.hero-status {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		width: max-content;
		font: 500 0.7rem var(--font-mono);
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: rgba(247, 249, 252, 0.8);
	}

	.status-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #4ADE80;
		box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.22);
		flex-shrink: 0;
	}

	.status-sep {
		opacity: 0.45;
	}

	.status-time {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		color: #DCE7FF;
		font-variant-numeric: tabular-nums;
	}

	/* Bottom-weighted asymmetric desktop composition */
	.hero-main {
		margin-top: auto;
		display: grid;
		grid-template-columns: minmax(0, 1.32fr) minmax(0, 0.84fr);
		gap: clamp(2rem, 5vw, 4.5rem);
		align-items: end;
	}

	.hero-kicker {
		display: inline-flex;
		align-items: center;
		gap: 0.65rem;
		margin-bottom: 1.05rem;
		font: 500 0.72rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #DCE7FF;
	}

	.kicker-line {
		width: 24px;
		height: 1px;
		background: rgba(220, 231, 255, 0.62);
	}

	h1 {
		font: 600 clamp(3rem, 6.2vw, 5.65rem)/1.06 var(--font-display);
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

	.hero-action-col {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding-bottom: 0.4rem;
	}

	.hero-summary {
		font-size: clamp(1rem, 1.25vw, 1.12rem);
		line-height: 1.62;
		color: rgba(247, 249, 252, 0.88);
		max-width: 34ch;
	}

	.hero-controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.85rem;
	}

	.hero-cta {
		min-height: 46px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		padding: 0.68rem 1.35rem;
		border-radius: 999px;
		background: #FFFFFF;
		border: 1px solid #FFFFFF;
		color: #0B1221;
		font-size: 0.86rem;
		font-weight: 600;
		box-shadow: 0 14px 28px -16px rgba(4, 9, 20, 0.62);
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration);
	}

	.hero-cta:hover {
		background: #DCE7FF;
		border-color: #DCE7FF;
		transform: translateY(-2px);
	}

	.hero-cta:active {
		transform: translateY(0) scale(0.98);
	}

	/* Icon-only Social Cluster: 44x44 accessible circular glass targets */
	.hero-socials {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
	}

	.social-icon {
		width: 44px;
		height: 44px;
		display: grid;
		place-items: center;
		border-radius: 50%;
		border: 1px solid rgba(247, 249, 252, 0.28);
		background: rgba(11, 18, 33, 0.22);
		color: #F7F9FC;
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration),
			color var(--duration);
	}

	.social-icon:hover {
		background: rgba(255, 255, 255, 0.2);
		border-color: rgba(255, 255, 255, 0.62);
		color: #FFFFFF;
		transform: translateY(-2px);
	}

	.social-icon:active {
		transform: translateY(0) scale(0.94);
	}

	.social-icon:focus-visible {
		outline: 2.5px solid #FFFFFF;
		outline-offset: 3px;
	}

	@media (max-width: 960px) {
		.hero-main {
			grid-template-columns: 1fr;
			gap: 1.75rem;
		}
	}

	@media (max-width: 600px) {
		.hero {
			min-height: clamp(610px, 88svh, 760px);
		}

		.hero-inner {
			padding-block: 5.75rem 6.25rem;
			gap: 2rem;
		}

		.hero-status {
			font-size: 0.66rem;
		}

		.status-time {
			display: none;
		}

		.hero-main {
			margin-block: auto;
			gap: 1.55rem;
		}

		.hero-kicker {
			font-size: 0.68rem;
			margin-bottom: 0.9rem;
		}

		h1 {
			font-size: clamp(2.65rem, 11.4vw, 3.6rem);
		}

		.hero-summary {
			font-size: 0.98rem;
			max-width: 30ch;
		}

		.hero-action-col {
			gap: 1.5rem;
			padding-bottom: 0;
		}

		.hero-controls {
			flex-direction: column;
			align-items: flex-start;
			gap: 1rem;
		}

		.hero-cta {
			min-height: 48px;
			padding-inline: 1.5rem;
		}

		.hero-socials {
			gap: 0.65rem;
		}
	}
</style>

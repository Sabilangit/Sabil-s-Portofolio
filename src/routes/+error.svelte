<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { ArrowLeft } from '@lucide/svelte';
	import { t } from '#lib/ui.svelte';

	const isNotFound = $derived(page.status === 404);
</script>

<svelte:head>
	<title>{page.status} — Sabil Ahmad</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="error-page">
	<div class="error-aura" aria-hidden="true"></div>

	<div class="wrap error-inner">
		<p class="error-code">
			<span class="error-dot" aria-hidden="true"></span>
			<span>Error {page.status}</span>
		</p>

		<h1 class="error-title">
			{#if isNotFound}
				{t('This page drifted', 'Halaman ini tidak')}
				<em>{t('out to sea.', 'ditemukan.')}</em>
			{:else}
				{t('Something went', 'Terjadi kendala')}
				<em>{t('off course.', 'tak terduga.')}</em>
			{/if}
		</h1>

		<p class="error-copy">
			{#if isNotFound}
				{t(
					'The URL you followed does not exist or may have moved. Head back to the portfolio homepage to explore my projects.',
					'Alamat yang kamu buka tidak tersedia atau mungkin sudah dipindahkan. Kembali ke beranda portofolio untuk melihat proyek saya.'
				)}
			{:else}
				{page.error?.message ||
					t(
						'An unexpected error occurred while loading this page.',
						'Terjadi kesalahan saat memuat halaman ini.'
					)}
			{/if}
		</p>

		<div class="error-actions">
			<a class="error-btn" href={resolve('/')}>
				<ArrowLeft size={16} aria-hidden="true" />
				<span>{t('Back to portfolio', 'Kembali ke beranda')}</span>
			</a>
		</div>
	</div>
</main>

<style>
	.error-page {
		position: relative;
		min-height: 100svh;
		display: grid;
		place-items: center;
		overflow: hidden;
		isolation: isolate;
		background: var(--color-navy);
		color: #F7F9FC;
		padding-block: 4rem;
	}

	.error-aura {
		position: absolute;
		z-index: -1;
		inset: -10%;
		background:
			radial-gradient(ellipse 68% 52% at 24% 80%, rgba(59, 130, 246, 0.34) 0%, transparent 72%),
			radial-gradient(ellipse 60% 48% at 80% 24%, rgba(29, 78, 216, 0.28) 0%, transparent 70%),
			linear-gradient(165deg, #080E1A 0%, #0E1B3A 56%, #142B63 100%);
		pointer-events: none;
	}

	.error-inner {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.25rem;
		max-width: 40rem;
	}

	.error-code {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		padding: 0.36rem 0.78rem;
		border: 1px solid rgba(247, 249, 252, 0.18);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.05);
		font: 500 0.7rem var(--font-mono);
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: #DCE7FF;
	}

	.error-dot {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #60A5FA;
		box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.22);
	}

	.error-title {
		font: 600 clamp(2.5rem, 6vw, 4.5rem)/1.03 var(--font-display);
		letter-spacing: -0.055em;
		color: #FFFFFF;
	}

	.error-title em {
		display: block;
		margin-top: 0.06em;
		font-family: var(--font-editorial);
		font-weight: 400;
		font-style: italic;
		letter-spacing: -0.025em;
		color: #93C5FD;
	}

	.error-copy {
		max-width: 44ch;
		color: rgba(247, 249, 252, 0.76);
		font-size: 0.98rem;
		line-height: 1.68;
	}

	.error-actions {
		margin-top: 0.5rem;
	}

	.error-btn {
		min-height: 46px;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		padding: 0.68rem 1.35rem;
		border-radius: 999px;
		border: 1px solid #FFFFFF;
		background: #FFFFFF;
		color: #0B1221;
		font-size: 0.86rem;
		font-weight: 600;
		transition:
			transform var(--duration) var(--ease-out),
			background-color var(--duration),
			border-color var(--duration);
	}

	.error-btn:hover {
		background: #DCE7FF;
		border-color: #DCE7FF;
		transform: translateY(-2px);
	}

	.error-btn:active {
		transform: translateY(0) scale(0.98);
	}
</style>
